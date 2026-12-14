// One-off (owner asked in the project thread 2026-12-14): the owner took 10,000 cash from the office safe today
// as a personal withdrawal under his own name. Recorded with the app's existing mechanisms only:
//  1) a payment on a «مسحوبات شخصية» (k=draw) fixed item for the owner (created if missing) — draws are NOT hall expenses;
//  2) a handover owner → accountant (CUS k=in) of the same amount, so the cash leaves the OFFICE SAFE, not the accountant
//     (same pattern used before PR 79's fs flag; fs only exists for general expenses).
// Adds entries only; never edits or deletes existing ones. Fixed ids → re-running does nothing twice.
// Prints flags + voucher number only (public repo). Usage: node draw14.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const K = ['fix', 'cus', 'seq', 'exg', 'emp', 'sup', 'elc', 'cls'];
const R = Object.fromEntries(K.map((k) => [k, db.doc('costs/' + k)]));
const D = '2026-12-14', TS = new Date().toISOString(), U = 'المالك', A = 10000, OWNER = 'إبراهيم فرج';
const FIXID = 'i14dec2026ownerdraw', PID = 'p14dec2026ownerdraw', HID = 'i14dec2026drawsafe';
const res = {};
await db.runTransaction(async (tx) => {
  const snaps = await Promise.all(K.map((k) => tx.get(R[k])));
  const raw = Object.fromEntries(K.map((k, i) => [k, snaps[i].data() || {}]));
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, ...raw }));
  const J = (k) => (typeof raw[k].j === 'string' ? JSON.parse(raw[k].j) : k == 'seq' ? {} : []);
  const FIX = J('fix'), CUS = J('cus'), SEQ = J('seq'), CLS = J('cls');
  const hasP = FIX.some((x) => (x.l || []).some((z) => z && z.id === PID)), hasH = CUS.some((z) => z && z.id === HID);
  if (hasP && hasH) { res.already = true; return; }
  if (hasP || hasH) throw new Error('partly there — stop');
  if (CUS.some((z) => z && z.d === D && z.k === 'in' && +z.a === A)) throw new Error('same handover already on 14/12');
  if (FIX.some((x) => x.k === 'draw' && (x.l || []).some((z) => z && z.d === D && +z.a === A))) throw new Error('same draw already on 14/12');
  res.closed14 = CLS.some((c) => c && c.d === D);
  let n = (+SEQ.o || 0) + 1;
  const all = K.filter((k) => k != 'seq').map((k) => raw[k].j || '').join('|');
  while (all.includes('"V-' + String(n).padStart(5, '0') + '"')) n++;
  const no = 'V-' + String(n).padStart(5, '0');
  let it = FIX.find((x) => x.id === FIXID);
  if (!it) { it = { id: FIXID, n: 'مسحوبات المالك – ' + OWNER, a: 0, k: 'draw', l: [] }; FIX.push(it); res.newItem = true; }
  it.l = it.l || [];
  it.l.push({ id: PID, d: D, a: A, no, ts: TS, u: U, mt: 'cash', w: OWNER, m: '2026-12' });
  CUS.push({ id: HID, d: D, ts: TS, k: 'in', a: A, i: 'سحب المالك (' + OWNER + ') من خزنة المكتب — إيصال ' + no + ' (مش تسليم فعلي للمحاسبة)', u: U });
  SEQ.o = n;
  tx.set(R.fix, { j: JSON.stringify(FIX) }, { merge: true });
  tx.set(R.cus, { j: JSON.stringify(CUS) }, { merge: true });
  tx.set(R.seq, { j: JSON.stringify(SEQ) }, { merge: true });
  res.added = true; res.no = no;
});
const [f2, c2, s2] = await Promise.all([R.fix.get(), R.cus.get(), R.seq.get()]);
const F = JSON.parse(f2.data().j), C = JSON.parse(c2.data().j);
const p = F.flatMap((x) => x.l || []).find((z) => z.id === PID);
res.p = !!p; res.h = C.some((z) => z.id === HID); res.no = res.no || (p && p.no); res.seqOk = !!p && JSON.parse(s2.data().j).o === +p.no.slice(2);
if (res.added) await db.collection('log').doc('draw14_' + Date.now()).set({ t: TS, a: 'مسحوبات شخصية: ' + OWNER + ' ' + A.toLocaleString('en-US') + ' ج من خزنة المكتب — إيصال ' + res.no, ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
