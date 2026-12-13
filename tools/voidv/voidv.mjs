// One-off (owner asked 2026-12-13 «اعمل ازاله للوصل v121 لانه غلط», confirmed «تمام صلحه»):
// voucher V-00121 (cleaning supplies, 13/12) was entered by mistake. It is NOT deleted:
// it moves from costs/exg (counted) to costs/exgvoid (kept, not counted; the app ignores that doc).
// Aborts unless the entry matches exactly. Prints flags only — no names or amounts (public repo).
// Usage: node voidv.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/exg'), vref = db.doc('costs/exgvoid');
const NO = 'V-00121', D = '2026-12-13', A = 530;
const res = {};
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref), v = await tx.get(vref);
  const raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/exg has no j');
  writeFileSync(process.argv[2], JSON.stringify({ path: 'costs/exg', data: d.data(), void: v.exists ? v.data() : null, at: new Date().toISOString() }));
  const L = JSON.parse(raw);
  const VL = v.exists && typeof v.data().j === 'string' ? JSON.parse(v.data().j) : [];
  if (VL.some((x) => x.no === NO) && !L.some((x) => x.no === NO)) { res.status = 'already'; return; }
  const m = L.map((x, i) => [x, i]).filter(([x]) => x.no === NO);
  if (m.length !== 1) throw new Error('expected 1 entry, found ' + m.length);
  const [x, i] = m[0];
  if (x.d !== D || +x.a !== A || !/منظف/.test(String(x.cat || ''))) throw new Error('values differ, not changed');
  L.splice(i, 1);
  VL.push({ ...x, void: { at: new Date().toISOString(), by: 'owner', why: 'اتسجل بالغلط — الصح V-00120 و V-00122 و V-00123' } });
  tx.set(ref, { j: JSON.stringify(L) }, { merge: true });
  tx.set(vref, { j: JSON.stringify(VL) });
  res.status = 'voided';
});
const L2 = JSON.parse((await ref.get()).data().j), V2 = JSON.parse((await vref.get()).data().j);
res.gone_from_exg = !L2.some((x) => x.no === NO);
res.kept_in_void = V2.some((x) => x.no === NO);
const day = L2.filter((x) => ['V-00120', 'V-00122', 'V-00123'].includes(x.no));
res.other3_found = day.length === 3;
res.other3_total_is_590 = day.reduce((t, x) => t + (+x.a || 0), 0) === 590;
if (res.status === 'voided') await db.collection('log').doc('voidv_' + Date.now()).set({ t: new Date().toISOString(), a: '🚫 إلغاء وصل صرف V-00121 (اتسجل بالغلط) — محفوظ في الملغي ومش محسوب', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
