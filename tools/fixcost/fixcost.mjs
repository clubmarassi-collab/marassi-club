// Step 2, owner 2026-12-23 «اعمل الحساب ان الفاير في السيستم للحجز ده 1000» + «اتعمل خصم اجمالي 4200» + «الحساب خلص»: fire p 300→250, disc 4200→4000 (same total).
// Step 1, owner 2026-12-23 «المفروض 500»: on MC-0018 (wedding 23 Dec) the supplier's show-fire cost is 500 for the 4 pieces, not 600.
// Sets ONLY bookings/<id>.adds.a_sf.c = 125 (the owner-only per-booking unit cost the app already has). The client side (price, discount, payments) is not touched,
// no amendment is added, so nothing goes to the client. Backup of the doc is written first. Output is encrypted (public repo).
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const [out] = process.argv.slice(2);
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const q = await db.collection('bookings').where('no', '==', 'MC-0018').get();
if (q.size !== 1) throw new Error('booking not found once: ' + q.size);
const ref = q.docs[0].ref;
let before = null;
await db.runTransaction(async (tx) => {
  const s = await tx.get(ref); const b = s.data() || {};
  writeFileSync(out, JSON.stringify({ path: ref.path, data: b, at: new Date().toISOString() }));
  const a = (b.adds || {}).a_sf;
  if (b.st === 'ملغي' || b.date !== '2026-12-23') throw new Error('wrong booking');
  if (!a || +a.q !== 4 || +a.p !== 300 || +a.c !== 125 || +b.disc !== 4200) throw new Error('fire line not as expected');
  before = { q: a.q, p: a.p, c: a.c ?? null, disc: b.disc ?? null, paid: (b.pays || []).reduce((t, x) => t + (+x.a || 0), 0), amdN: (b.amd || []).length };
  /* owner 2026-12-23 (final): the fire reads 1,000 in the system, the total discount given was 4,200 (the 200 on the fire included), the account is settled.
     So fire 250 x 4 = 1,000 and the discount field 4,000: the total stays the same and the balance stays zero. No amendment → nothing to the client. */
  tx.update(ref, { 'adds.a_sf.p': 250, disc: 4000 });
});
const b = (await ref.get()).data();
const a = b.adds.a_sf;
const res = { at: new Date().toISOString(), no: b.no, date: b.date, before, after: { q: a.q, p: a.p, c: a.c, disc: b.disc ?? null, paid: (b.pays || []).reduce((t, x) => t + (+x.a || 0), 0), amdN: (b.amd || []).length } };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(res))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
