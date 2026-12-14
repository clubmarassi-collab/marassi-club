// One-off (owner asked 2026-12-14 23:20 Cairo: «انا غلط امسح اخر حاجه انا دخلت الفلوس غلط»): the owner entered the
// office-safe count (same amount as the safe) as a cash handover accountant → safe on 14/12 by mistake, which made the
// accountant negative by that amount and doubled the safe. Moves ONLY that one CUS entry to costs/cusvoid (app ignores it).
// Aborts unless exactly one such entry exists. Never touches anything else. Prints flags only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const R = { cus: db.doc('costs/cus'), cv: db.doc('costs/cusvoid'), cls: db.doc('costs/cls') };
const D = '2026-12-14', AFTER = '2026-12-14T21:10', A = 228360, TS = new Date().toISOString();
const res = {};
await db.runTransaction(async (tx) => {
  const [c, v, k] = await Promise.all([tx.get(R.cus), tx.get(R.cv), tx.get(R.cls)]);
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, cus: c.data(), cusvoid: v.data() || null, cls: k.data() }));
  const CUS = JSON.parse(c.data().j), V = v.exists && typeof v.data().j === 'string' ? JSON.parse(v.data().j) : [];
  const CLS = JSON.parse(k.data().j || '[]');
  const late = CUS.filter((z) => z && String(z.ts || '') > AFTER);
  res.lateCount = late.length; res.lateKinds = late.map((z) => z.k + (z.pend ? 'P' : '') + (+z.a === A ? '=' : '≠'));
  res.cls14 = CLS.some((x) => x && x.d === D);
  const m = late.filter((z) => z.k === 'out' && !z.pend && +z.a === A && z.d === D);
  if (V.some((z) => z && +z.a === A && z.d === D)) { res.already = true; return; }
  if (m.length !== 1) throw new Error('expected exactly 1 wrong entry, found ' + m.length + ' ' + JSON.stringify(res));
  const e = m[0];
  V.push({ ...e, voidAt: TS, voidWhy: 'المالك دخّله بالغلط (عدد الخزنة اتسجّل كتوريد) — اتلغى بطلب المالك' });
  tx.set(R.cus, { j: JSON.stringify(CUS.filter((z) => z !== e)) }, { merge: true });
  tx.set(R.cv, { j: JSON.stringify(V) }, { merge: true });
  res.voided = true;
});
const C = JSON.parse((await R.cus.get()).data().j);
res.goneNow = !C.some((z) => z && z.d === D && z.k === 'out' && +z.a === A && String(z.ts || '') > AFTER);
if (res.voided) await db.collection('log').doc('undo14_' + Date.now()).set({ t: TS, a: 'إلغاء توريد للخزنة اتسجّل بالغلط يوم 14/12 (بطلب المالك)', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
