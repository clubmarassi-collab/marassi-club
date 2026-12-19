// READ-ONLY: bookings with a discount (or touched since 18/12) + log/audit since 18/12, encrypted with pub.pem (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const enc = (v) => {
  if (v === null || v === undefined) return v;
  if (typeof v === 'string') return v.length > 4000 ? '#blob' + v.length : v;
  if (typeof v !== 'object') return v;
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(enc);
  const o = {}; for (const [k, x] of Object.entries(v)) o[k] = enc(x); return o;
};
const SINCE = '2026-12-18T00:00:00Z';
const out = { at: new Date().toISOString(), bookings: [], log: [], audit: [] };
const bs = await db.collection('bookings').get();
for (const d of bs.docs) {
  const u = d.updateTime?.toDate().toISOString(), c = d.createTime?.toDate().toISOString(), x = d.data();
  if (+x.disc > 0 || x.discReq || u >= SINCE) out.bookings.push({ id: d.id, c, u, d: enc(x) });
}
for (const n of ['log', 'audit']) { const s = await db.collection(n).where('t', '>=', SINCE).get(); for (const d of s.docs) out[n].push({ id: d.id, d: enc(d.data()) }); }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
