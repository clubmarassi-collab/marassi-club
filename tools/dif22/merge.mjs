// One-off (owner's answer in the project thread, 2026-12-23): one wedding was saved twice (a late weak-internet save).
// Fills the booking that holds the slot with the contact details of the late copy, and moves the late copy, whole, to costs/bkvoid.
// Nothing is lost; prints flags only. Usage: node merge.mjs <backup-out.json> (backup only), then node merge.mjs
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), LATE = 'b1797887242340', KEEP = 'b1797897544308';
const rL = db.doc('bookings/' + LATE), rK = db.doc('bookings/' + KEEP), rV = db.doc('costs/bkvoid'), rS = db.doc('slots/m_2027-04-22_e');
const F = ['gp', 'bn', 'bp', 'gi', 'guests', 'dep50'];
if (process.argv[2]) { // backup only
  const [L, K, V, S] = await Promise.all([rL, rK, rV, rS].map((r) => r.get()));
  writeFileSync(process.argv[2], JSON.stringify({ L: L.data() || null, K: K.data() || null, V: V.data() || null, S: S.data() || null }));
  process.exit(0);
}
let res;
await db.runTransaction(async (tx) => {
  res = {};
  const [sL, sK, sV, sS] = await Promise.all([rL, rK, rV, rS].map((r) => tx.get(r)));
  const L = sL.data(), K = sK.data(), V = JSON.parse(sV.data()?.j || '[]');
  if (!L && V.some((x) => x.id === LATE)) { res.already = true; return; }
  if (!L || !K) throw new Error('booking missing - stop');
  // both must still be exactly what the owner was asked about
  const one = (b, a, no) => (b.pays || []).length === 1 && +b.pays[0].a === a && b.pays[0].no === no;
  if (!one(L, 5000, 'R-00001') || !one(K, 10000, 'R-00199')) throw new Error('payments changed - stop');
  for (const b of [L, K]) if (b.date !== '2027-04-22' || b.hall !== 'm' || b.per !== 'e' || b.st === 'ملغي' || (b.amd || []).length || (b.wal || []).length) throw new Error('booking changed - stop');
  if (sS.data()?.bid !== KEEP) throw new Error('slot holder changed - stop');
  if (F.some((f) => K[f])) throw new Error('details already typed - stop');
  const TS = new Date().toISOString();
  V.push({ id: LATE, vt: TS, why: 'المالك أكّد (23/12): نفس العريس ودفع 10,000 بس — نسخة مكررة وصلت متأخرة، بياناتها اتنقلت للحجز ' + KEEP, b: L });
  tx.set(rV, { j: JSON.stringify(V) }, { merge: true });
  tx.update(rK, Object.fromEntries(F.map((f) => [f, L[f]])));
  tx.delete(rL);
  tx.set(db.doc('log/merge23dec0056'), { t: TS, a: '🔗 دمج حجزين مكررين لنفس العريس — MC-0056 (مراسي 22/4/2027): فضلت دفعة 10,000 ج (R-00199)، والـ 5,000 المكررة اتشالت', ref: 'MC-0056', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res.merged = 1;
});
const [a, b] = await Promise.all([rL.get(), rK.get()]);
console.log(JSON.stringify({ ...res, lateGone: !a.exists, details: F.every((f) => !!b.data()[f]) }));
