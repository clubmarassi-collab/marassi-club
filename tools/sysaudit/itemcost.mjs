// One-off (owner's answer on a card, 25/12/2026): the supplier's share of one rented item is its rental plus half the profit, so its cost goes 400 → 575.
// No price-history entry is written on purpose: the old cost was wrong for the weddings already booked too. Client price, bookings, payments and safes are not touched.
// usage: node itemcost.mjs backup <file> | node itemcost.mjs apply      — prints flags only (public repo)
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), ref = db.doc('costs/ads'), IT = 'i1796307477194fnoh', SP = 'i179607408207481ls', OLD = 400, NEW = 575, PRICE = 750;
if (process.argv[2] === 'backup') { writeFileSync(process.argv[3], JSON.stringify({ at: new Date().toISOString(), ads: (await ref.get()).data(), pxh: (await db.doc('costs/pxh').get()).data() || null })); console.log('backup ok'); process.exit(0) }
let before;
const res = await db.runTransaction(async (tx) => {
  const d = (await tx.get(ref)).data(), h = (await tx.get(db.doc('costs/pxh'))).data(), L = JSON.parse(d.j), x = L.filter((a) => a.id === IT); before = L;
  if (x.length !== 1 || x[0].sp !== SP || +x[0].p !== PRICE || +x[0].sh) throw new Error('unexpected item');
  if (h && h.j && JSON.parse(h.j).some((e) => String(e.k).startsWith('a.' + IT + '.'))) throw new Error('item has price history');
  if (+x[0].c === NEW) return { already: 1 };
  if (+x[0].c !== OLD) throw new Error('unexpected cost');
  const t = new Date().toISOString(), un = 'السيستم (بطلب المالك)';
  tx.update(ref, { j: JSON.stringify(L.map((a) => a.id === IT ? { ...a, c: NEW } : a)) });
  tx.set(db.doc('log/itemcost_' + IT), { t, a: '✏️ نصيب شكري في «مسدس بايرو» بقى ' + NEW + ' بدل ' + OLD + ' (الإيجار + نص المكسب)', ref: '', u: '', un, dv: 'server' });
  tx.set(db.doc('audit/itemcost_' + IT), { t, c: 'costs', d: 'ads', ref: '', un, role: 'owner', dv: 'server', ch: [{ p: IT + '.c', o: String(OLD), n: String(NEW) }] });
  return { changed: 1 };
});
const after = JSON.parse((await ref.get()).data().j), strip = (L) => JSON.stringify(L.map((a) => a.id === IT ? { ...a, c: 0 } : a));
const ok = +after.find((a) => a.id === IT).c === NEW && strip(after) === strip(before);
console.log(JSON.stringify({ ok, ...res })); if (!ok) process.exit(1);
