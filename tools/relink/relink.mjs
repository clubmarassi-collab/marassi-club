// One-off (owner approved 2026-12-13 on the card «أنقل دفعتين شوري لأيامهم الصح؟» → «اعمله»):
// purchases worker's daily-wage vouchers V-00100 / V-00117 were linked to the wrong weddings.
// Changes ONLY the bid (wedding link) of those two entries in costs/emp, in a transaction. No amount/date changes.
// Aborts unless every expected value matches exactly. Prints flags only — no names, phones or amounts (public repo).
// Usage: node relink.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/emp');
const EMP = 'i1796078145365yx8s';
const FIX = [
  { no: 'V-00100', d: '2026-12-11', from: 'b1796285055763', to: 'b1796288270860' },
  { no: 'V-00117', d: '2026-12-12', from: 'b1796288270860', to: 'b1796289203596' },
];
const res = {};
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref);
  const raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/emp has no j');
  writeFileSync(process.argv[2], JSON.stringify({ path: 'costs/emp', data: d.data(), at: new Date().toISOString() }));
  const L = JSON.parse(raw);
  const e = L.find((x) => x.id === EMP);
  if (!e) throw new Error('employee not found');
  for (const f of FIX) {
    const m = (e.l || []).filter((x) => x.no === f.no);
    if (m.length !== 1) throw new Error(f.no + ': expected 1 entry, found ' + m.length);
    const x = m[0];
    if (x.bid === f.to) { res[f.no] = 'already'; continue; }
    if (x.d !== f.d || x.bid !== f.from || +x.a !== 200 || (x.k || 'day') !== 'day') throw new Error(f.no + ': values differ, not changed');
    x.bid = f.to;
    res[f.no] = 'relinked';
  }
  tx.set(ref, { j: JSON.stringify(L) }, { merge: true });
});
const L2 = JSON.parse((await ref.get()).data().j), e2 = L2.find((x) => x.id === EMP);
for (const f of FIX) res[f.no + '_ok'] = e2.l.find((x) => x.no === f.no).bid === f.to;
await db.collection('log').doc('relink_' + Date.now()).set({ t: new Date().toISOString(), a: '🔗 تصحيح ربط يومية عامل المشتريات: V-00100 ← فرح 11/12، V-00117 ← فرح 12/12 (المبالغ زي ما هي)', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
