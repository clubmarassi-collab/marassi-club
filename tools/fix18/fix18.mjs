// One-time (owner 18/12): the Lamour recharge V-00209 (1,000, already in الكهرباء) was paid by the owner from the OFFICE SAFE,
// but an electricity recharge always counts as accountant cash → office safe +1,000 / Ghada −1,000.
// Same pattern as before (cash-safe notes): add a handover 1,000 safe → accountant on 18/12, so the money leaves the safe.
// Also attaches the OPay receipt photo to V-00209. Backup first (diag/bk_fix18_*). Idempotent. Logs flags only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = (k) => db.doc('costs/' + k);
await db.runTransaction(async (t) => {
  const [e, c] = await Promise.all([t.get(ref('elc')), t.get(ref('cus'))]);
  const scs = await t.get(db.collection('scans').where('d', '==', '2026-12-18'));
  const ej = (e.data() || {}).j, cj = (c.data() || {}).j, ELC = JSON.parse(ej || '[]'), CUS = JSON.parse(cj || '[]');
  const v = ELC.find((x) => x.no == 'V-00209' && x.mtr == 'l' && +x.a == 1000 && x.d == '2026-12-18');
  if (!v) { console.log('V-00209 not found as expected — nothing done'); return; }
  if (CUS.some((x) => x.id == 'fix18lamcus')) { console.log('already done'); return; }
  const sc = scs.docs.find((d) => d.id.endsWith('5D068829E61FA5FC12EA_155495147024637@lid'));
  t.set(db.doc('diag/bk_fix18_elc'), { j: ej || '', at: new Date().toISOString() });
  t.set(db.doc('diag/bk_fix18_cus'), { j: cj || '', at: new Date().toISOString() });
  CUS.push({ id: 'fix18lamcus', d: '2026-12-18', ts: new Date().toISOString(), k: 'in', a: 1000, i: 'الألف بتاعة شحن عداد لامور (V-00209) اتدفعت من خزنة المكتب', u: 'المالك' });
  t.set(ref('cus'), { j: JSON.stringify(CUS) }, { merge: true });
  if (sc && !v.sc) { v.sc = sc.id; t.set(ref('elc'), { j: JSON.stringify(ELC) }, { merge: true });
    const x = sc.data(); delete x.why; delete x.wk; t.set(sc.ref, { ...x, k: 'elc', t: 'إيصال شحن عداد Lamour — 1,000 ج (V-00209)', r: 'كهرباء' }); }
  console.log('done photo', !!sc, 'hadsc', !!v.sc);
});
