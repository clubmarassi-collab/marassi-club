// One-off (owner approved on a card 2026-12-23): on ONE past booking the crane was counted for the video supplier from the
// price list, while another supplier did it and was paid (voucher V-00201). Only that booking changes: the item's own cost
// becomes 0 and a cost-only line with the paid amount goes to the supplier who was paid. The client's total, contract rows,
// payments and every safe stay as they are. Nothing is deleted.
// usage: node cranefix.mjs backup <file> | node cranefix.mjs apply      — prints flags only (public repo)
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const NO = 'MC-0016', DATE = '2026-12-18', V = 'V-00201', IT = 'c_krn', CR = 'i1797630078354a80o';
const q = await db.collection('bookings').where('no', '==', NO).get();
if (q.size !== 1) throw new Error('expected one booking');
const ref = q.docs[0].ref;
if (process.argv[2] === 'backup') {
  writeFileSync(process.argv[3], JSON.stringify({ at: new Date().toISOString(), id: ref.id, booking: q.docs[0].data() }));
  console.log('backup ok'); process.exit(0);
}
const sup = JSON.parse((await db.doc('costs/sup').get()).data().j);
const cr = sup.find((s) => s.id === CR), pay = cr && (cr.l || []).filter((e) => e.no === V && e.k === 'p');
if (!pay || pay.length !== 1 || !(+pay[0].a > 0)) throw new Error('voucher not found');
const amt = +pay[0].a;
const res = await db.runTransaction(async (tx) => {
  const b = (await tx.get(ref)).data(), a = (b.adds || {})[IT], ex = b.extras || [];
  if (b.no !== NO || b.date !== DATE || !a || +a.q !== 1 || !Array.isArray(ex)) throw new Error('unexpected booking');
  if (ex.some((x) => x && x.sp === CR)) return { already: 1 };
  if (a.c != null && a.c !== '') throw new Error('item already has its own cost');
  const next = ex.concat([{ t: '', p: 0, c: amt, sp: CR }]);
  tx.update(ref, { ['adds.' + IT + '.c']: 0, extras: next });
  const t = new Date().toISOString(), un = 'السيستم (بطلب المالك)';
  tx.set(db.doc('log/cranefix_' + NO), { t, a: '🔁 تصحيح تكلفة: كرين حجز ' + NO + ' (مراسي 18/12/2026) اتشال من حساب مصور الفيديو واتحسب لـ«' + cr.n + '» بنفس مبلغ الإيصال ' + V, ref: NO, u: '', un, dv: 'server' });
  tx.set(db.doc('audit/cranefix_' + NO), { t, c: 'bookings', d: ref.id, ref: NO, un, role: 'owner', dv: 'server', ch: [{ p: 'adds.' + IT + '.c', o: null, n: '0' }, { p: 'extras', o: JSON.stringify(ex), n: JSON.stringify(next) }] });
  return { changed: 1 };
});
const b2 = (await ref.get()).data();
const ok = +b2.adds[IT].c === 0 && +b2.adds[IT].q === 1 && b2.extras.filter((x) => x.sp === CR && +x.c === amt).length === 1;
console.log(JSON.stringify({ ok, ...res })); if (!ok) process.exit(1);
