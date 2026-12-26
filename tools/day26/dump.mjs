// READ-ONLY: payments, cost lists, bookings touched since 25/12 and the activity log, encrypted with pub.pem (public repo).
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
const SINCE = '2026-12-25T00:00:00Z';
const out = { at: new Date().toISOString(), b: [], c: {}, touched: [], log: [], audit: [] };
for (const d of (await db.collection('bookings').get()).docs) {
  const x = d.data(), u = d.updateTime?.toDate().toISOString(), ct = d.createTime?.toDate().toISOString();
  out.b.push({ id: d.id, no: x.no, st: x.st, date: x.date, hall: x.hall, typ: x.typ, k: x.k, loc: x.loc, gn: x.gn, pays: x.pays, cx: x.cx, cd: x.cd });
  if (u >= SINCE) out.touched.push({ id: d.id, ct, u, d: enc(x) });
}
for (const k of ['cfg', 'sup', 'emp', 'exg', 'elc', 'fix', 'oth', 'trf', 'home', 'cus', 'cls', 'loc']) {
  const d = await db.collection('costs').doc(k).get();
  if (d.exists) out.c[k] = d.data().j;
}
for (const n of ['log', 'audit']) for (const d of (await db.collection(n).where('t', '>=', SINCE).get()).docs) out[n].push({ id: d.id, d: enc(d.data()) });
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
