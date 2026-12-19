// One-time 19/12: two photos waited in «محتاجة ربط» from the payments group.
// Photo A is a supplier wallet payment (voucher V-00210), not a booking payment → filed under that voucher.
// Photo B is a staff photo of the scanner screen noting that payment is already entered → filed as a note on the same voucher.
// Names/amounts are read from the database at run time (public repo). Nothing deleted; backup (minus image) in diag/bk_fix19. Logs flags only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const VNO = 'V-00210';
await db.runTransaction(async (t) => {
  const sup = await t.get(db.doc('costs/sup'));
  const scs = await t.get(db.collection('scans').where('d', '==', '2026-12-19'));
  let v = null, nm = '';
  for (const x of JSON.parse((sup.data() || {}).j || '[]')) for (const e of x.l || []) if (e.no == VNO) { v = e; nm = x.n || ''; }
  if (!v) { console.log('voucher not found — nothing done'); return; }
  const a = scs.docs.find((d) => d.id.endsWith('3A1936F6B178E116974A_77227890880703@lid'));
  const b = scs.docs.find((d) => d.id.endsWith('E607AE64F2A23A46C219_155495147024637@lid'));
  const meta = (d) => { if (!d) return null; const x = { ...d.data() }; delete x.data; return { id: d.id, ...x }; };
  t.set(db.doc('diag/bk_fix19'), { j: JSON.stringify([meta(a), meta(b)]), at: new Date().toISOString() });
  const amt = Number(v.a || 0).toLocaleString('en-US');
  if (a && a.data().k == 'wain') t.update(a.ref, { k: 'sup', r: VNO, t: `إيصال تحويل محفظة لـ${nm} — ${amt} ج (${VNO})`, why: '', wk: '' });
  if (b && b.data().k == 'wain') t.update(b.ref, { k: 'oth', r: VNO, t: `ملاحظة من المحاسبة: تحويل ${amt} محفظة متسجل (${VNO}) — صورة شاشة مش تحويل`, why: '', wk: '' });
  console.log('done', !!a, !!b);
});
