// One-off (owner asked 19/12 20:15 Cairo): LM-0033 (Lamour 19/12/2026) gets the winter gift «فوتوسيشن هدية – عرض الشتاء» (list item c_gph, supplier خالد بويكا وكريم, cost 700 from the list).
// Same as the app's own edit: adds.c_gph = {p:0,q:1,g:1} (gift, PR 52) + amendment n+1 exactly as wizSubmit builds it (add row, total unchanged 14,000) + wakQ.
// Total for the groom is unchanged. Backup of the booking doc to argv[2] first. Output encrypted.
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const BID = 'b1796669941247', MODE = process.env.MODE || 'peek';
const ROW = ['فوتوسيشن هدية – عرض الشتاء', 1, 0, 0];
const rB = db.doc('bookings/' + BID);
const out = { at: new Date().toISOString(), mode: MODE };
await db.runTransaction(async (tx) => {
  const d = await tx.get(rB); const b = d.data();
  if (!b || b.no !== 'LM-0033' || b.date !== '2026-12-19' || b.hall !== 'l') throw new Error('booking not as expected');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), id: BID, doc: b }));
  out.before = { adds: b.adds, amd: b.amd };
  if (b.adds && b.adds.c_gph && +b.adds.c_gph.q > 0) { out.skip = 'exists'; return; }
  const amd = Array.isArray(b.amd) ? b.amd : [];
  const ex = amd.find((a) => Array.isArray(a.add) && a.add.length);
  const enc = ex && ex.add[0] && typeof ex.add[0] === 'object' && !Array.isArray(ex.add[0]) && Array.isArray(ex.add[0]._na_);
  out.encoded = enc;
  if (!enc) throw new Error('amd encoding not as expected');
  const last = amd[amd.length - 1] || {};
  if (+last.newT !== 14000) throw new Error('total not as expected: ' + last.newT);
  if (MODE !== 'add') { out.skip = 'peek'; return; }
  const A = { n: amd.length + 1, d: '2026-12-19', ts: new Date().toISOString(), by: 'المالك', oldT: 14000, newT: 14000, add: [{ _na_: ROW }], rem: [], chg: [], meta: [] };
  tx.update(rB, { 'adds.c_gph': { p: 0, q: 1, g: 1 }, amd: [...amd, A], wakQ: new Date().toISOString() });
  out.added = A;
});
if (out.added) {
  const t = new Date().toISOString();
  await db.collection('log').doc('gift_' + Date.now()).set({ t, a: 'تعديل حجز – #LM-0033 — هدية «فوتوسيشن هدية – عرض الشتاء» (مصور الفيديو – خالد بويكا وكريم)', ref: 'LM-0033', u: 'المالك', un: 'السيستم (بطلب المالك)', dv: 'server' });
}
const a2 = (await rB.get()).data(); out.after = { adds: a2.adds, amd: a2.amd, wakQ: a2.wakQ };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, added: !!out.added, skip: out.skip || '' }));
