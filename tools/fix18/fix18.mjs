// One-time (owner 18/12, decision card): Ghada took 1,000 from the office safe and paid the Lamour meter recharge.
// Records: handover 1,000 safe → accountant (costs/cus) + recharge 1,000 Lamour (costs/elc, next V number), OPay receipt photo attached.
// Backup of every touched doc first (diag/bk_fix18_*). Idempotent (ids fix18lamcus / fix18lamelc). Logs flags only (PUBLIC repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = (k) => db.doc('costs/' + k);
await db.runTransaction(async (t) => {
  const [e, c, s] = await Promise.all([t.get(ref('elc')), t.get(ref('cus')), t.get(ref('seq'))]);
  const ej = (e.data() || {}).j, cj = (c.data() || {}).j, sj = (s.data() || {}).j;
  const ELC = JSON.parse(ej || '[]'), CUS = JSON.parse(cj || '[]'), SEQ = JSON.parse(sj || '{}');
  if (ELC.some((x) => x.id == 'fix18lamelc') || CUS.some((x) => x.id == 'fix18lamcus')) { console.log('already done'); return; }
  let n = (+SEQ.o || 0) + 1; const used = new Set();
  for (const k of ['exg', 'sup', 'emp', 'fix']) { const d = await t.get(ref(k)); const L = JSON.parse((d.data() || {}).j || '[]'); (Array.isArray(L) ? L : []).forEach((x) => { (Array.isArray(x.l) ? x.l : [x]).forEach((y) => y && y.no && used.add(y.no)); }); }
  ELC.forEach((x) => x.no && used.add(x.no));
  const V = (m) => 'V-' + String(m).padStart(5, '0'); while (used.has(V(n))) n++; SEQ.o = n;
  const sc = (await t.get(db.collection('scans').where('d', '==', '2026-12-18'))).docs.find((d) => d.id.endsWith('5D068829E61FA5FC12EA_155495147024637@lid'));
  t.set(db.doc('diag/bk_fix18_elc'), { j: ej || '', at: new Date().toISOString() });
  t.set(db.doc('diag/bk_fix18_cus'), { j: cj || '', at: new Date().toISOString() });
  t.set(db.doc('diag/bk_fix18_seq'), { j: sj || '', at: new Date().toISOString() });
  CUS.push({ id: 'fix18lamcus', d: '2026-12-18', ts: '2026-12-18T15:20:00.000Z', k: 'in', a: 1000, i: 'تسليم نقدية من خزنة المكتب للمحاسبة — لشحن عداد لامور (اتسجل بعدين بطلب المالك)', u: 'المالك' });
  ELC.push({ id: 'fix18lamelc', d: '2026-12-18', mtr: 'l', a: 1000, r: 0, i: 'شحن كارت عداد لامور — إيصال OPay: صافي 965 + 14 خدمة (اتسجل بعدين بطلب المالك)', ts: '2026-12-18T15:22:10.000Z', u: 'الاستاذه غاده', mt: 'cash', no: V(n), ...(sc ? { sc: sc.id } : {}) });
  t.set(ref('elc'), { j: JSON.stringify(ELC) }, { merge: true });
  t.set(ref('cus'), { j: JSON.stringify(CUS) }, { merge: true });
  t.set(ref('seq'), { j: JSON.stringify(SEQ) }, { merge: true });
  if (sc) { const x = sc.data(); t.set(sc.ref, { ...x, k: 'elc', t: 'إيصال شحن عداد Lamour — 1,000 ج (' + V(n) + ')', r: 'كهرباء', why: null, wk: null }, { merge: false }); }
  console.log('done', V(n), 'photo', !!sc);
});
