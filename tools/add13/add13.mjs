// One-off (owner asked in the project thread 2026-12-13): record two cash expenses the OWNER paid himself on 13/12
// (flag fs=1 = paid from the office safe) and Ghada's full cash handover for 13/12 (accountant → office safe).
// Adds entries only; never edits or deletes existing ones. Fixed ids → re-running does nothing twice.
// Aborts unless the voucher counter and the day's data are exactly as checked beforehand. Prints flags only (public repo).
// Usage: node add13.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const R = { exg: db.doc('costs/exg'), seq: db.doc('costs/seq'), cus: db.doc('costs/cus') };
const D = '2026-12-13', TS = new Date().toISOString(), U = 'المالك';
const E1 = { id: 'i13dec2026bufhsn', d: D, cat: 'أخرى', h: 'm', i: 'إيجار بوفيه يوم 13/12 لحسن (الزبون أخد البوفيه) — دفعها المالك من خزنة المكتب', a: 1000, no: 'V-00138', ts: TS, u: U, mt: 'cash', fs: 1, bid: 'b1796289458964', ref: 'MC-0011' };
const E2 = { id: 'i13dec2026shukri', d: D, cat: 'مشتريات للقاعة', h: '', i: 'طلبات للقاعة — اتدفعت لشكري، دفعها المالك من خزنة المكتب', a: 1035, no: 'V-00139', ts: TS, u: U, mt: 'cash', fs: 1 };
const H = { id: 'i13dec2026handov', d: D, ts: TS, k: 'out', a: 10650, i: 'توريد للخزنة — غادة سلّمت كل كاش يوم 13/12 للمالك (اتسجّل بطلب المالك)', u: U };
const res = {};
await db.runTransaction(async (tx) => {
  const [x, s, c] = await Promise.all([tx.get(R.exg), tx.get(R.seq), tx.get(R.cus)]);
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, exg: x.data(), seq: s.data(), cus: c.data() }));
  const EXG = JSON.parse(x.data().j), SEQ = JSON.parse(s.data().j), CUS = JSON.parse(c.data().j);
  const has = (L, id) => L.some((z) => z && z.id === id);
  if (has(EXG, E1.id) && has(EXG, E2.id) && has(CUS, H.id)) { res.already = true; return; }
  if (has(EXG, E1.id) || has(EXG, E2.id) || has(CUS, H.id)) throw new Error('partly there — stop');
  if (+SEQ.o !== 137) throw new Error('voucher counter moved, not changed');
  if (EXG.some((z) => z && (z.no === 'V-00138' || z.no === 'V-00139'))) throw new Error('voucher no used');
  if (CUS.some((z) => z && z.d === D)) throw new Error('a 13/12 handover exists already');
  EXG.push(E1, E2); CUS.push(H); SEQ.o = 139;
  tx.set(R.exg, { j: JSON.stringify(EXG) }, { merge: true });
  tx.set(R.cus, { j: JSON.stringify(CUS) }, { merge: true });
  tx.set(R.seq, { j: JSON.stringify(SEQ) }, { merge: true });
  res.added = true;
});
const [x2, c2, s2] = await Promise.all([R.exg.get(), R.cus.get(), R.seq.get()]);
const X = JSON.parse(x2.data().j), C = JSON.parse(c2.data().j);
res.e1 = X.some((z) => z.id === E1.id); res.e2 = X.some((z) => z.id === E2.id); res.h = C.some((z) => z.id === H.id); res.seq139 = JSON.parse(s2.data().j).o === 139;
if (res.added) for (const [k, a] of [['1', 'مصروف V-00138 إيجار بوفيه 13/12 لحسن (MC-0011) 1,000 — من خزنة المكتب'], ['2', 'مصروف V-00139 طلبات للقاعة لشكري 13/12 1,035 — من خزنة المكتب'], ['3', 'توريد كاش المحاسبة للخزنة يوم 13/12: 10,650']])
  await db.collection('log').doc('add13_' + k + '_' + Date.now()).set({ t: TS, a, ref: k == '1' ? 'MC-0011' : '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
