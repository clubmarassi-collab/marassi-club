// 2nd run (owner asked 19/12 20:13 Cairo): same 200 mic due for LM-0025 (Lamour 1/1/2027, daytime katb el-ketab).
// 1st run (owner asked 19/12 18:55 Cairo): Lamour DJ (حماده) is owed 200 EGP for a wireless mic used at the katb el-ketab of LM-0033 (Lamour 19/12/2026).
// Same shape as the owner's 4/12 mic entry: k:'b' («إضافة مستحق»), linked to the booking (bid). Booking price untouched. Only ADDS one ledger entry.
// Safe to re-run: skips if the src marker or a 200 k:'b' for this booking already exists. Backup of costs/sup to argv[2] first. Output encrypted.
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const SID = 'i179607819180912ro', BID = 'b1796302225205', NO = 'LM-0025', AMT = 200, D = '2027-01-01', SRC = 'owner-mic-0101';
const MODE = process.env.MODE || 'peek';
const rS = db.doc('costs/sup');
const out = { at: new Date().toISOString(), mode: MODE };
const bk = (await db.doc('bookings/' + BID).get()).data() || {};
if (bk.no !== NO || bk.date !== D || bk.hall !== 'l') throw new Error('booking not as expected');
await db.runTransaction(async (tx) => {
  const dS = await tx.get(rS);
  const jS = (dS.data() || {}).j;
  if (typeof jS !== 'string') throw new Error('costs/sup missing');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), sup: dS.data() }));
  const SUP = JSON.parse(jS);
  const s = SUP.find((z) => String(z.id) === SID);
  if (!s || !/حماده/.test(s.n || '') || s.hall !== 'l') throw new Error('supplier not found');
  const dup = (s.l || []).filter((e) => e.src === SRC || (e.k === 'b' && e.bid === BID && +e.a === AMT));
  if (dup.length) { out.skip = 'exists'; out.dup = dup; return; }
  if (MODE !== 'add') { out.skip = 'peek'; return; }
  const e = { d: D, k: 'b', a: AMT, i: 'مايك ويرلس كتب كتاب — 1 يناير (LM-0025)', bid: BID, ts: new Date().toISOString(), u: 'المالك', src: SRC };
  s.l = s.l || []; s.l.push(e);
  tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true });
  out.added = e;
});
if (out.added) {
  const t = new Date().toISOString();
  await db.collection('log').doc('djmic_' + Date.now()).set({ t, a: 'مستحق لـ دي جي – Lamour – حماده 200 ج — مايك ويرلس كتب كتاب (LM-0025 لامور 1/1/2027)', ref: 'LM-0025', u: 'المالك', un: 'السيستم (بطلب المالك)', dv: 'server' });
}
const S2 = JSON.parse((await rS.get()).data().j), s2 = S2.find((z) => String(z.id) === SID);
out.after = { lLen: (s2.l || []).length, tail: (s2.l || []).slice(-3) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, added: !!out.added, skip: out.skip || '' }));
