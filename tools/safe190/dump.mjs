// READ-ONLY: money lists now, the same lists in recent backups, and the recent change history. Nothing is written.
// Public repo: output is encrypted with pub.pem; only the holder of the private key can read it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync, readdirSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const enc = (v) => {
  if (v === null || v === undefined) return v;
  if (typeof v === 'string') return v.length > 3000 && /^data:|^[A-Za-z0-9+/=]{3000}/.test(v.slice(0, 3100)) ? '#blob' + v.length : v;
  if (typeof v !== 'object') return v;
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(enc);
  if (typeof v.path === 'string' && v.firestore) return '#ref:' + v.path;
  const o = {}; for (const [k, x] of Object.entries(v)) o[k] = enc(x); return o;
};
const out = { at: new Date().toISOString(), docs: {}, meta: {}, bk: {} };
for (const n of ['bookings', 'costs', 'diag', 'hb', 'presence']) for (const d of (await db.collection(n).get()).docs) { out.docs[d.ref.path] = enc(d.data()); out.meta[d.ref.path] = d.updateTime?.toDate().toISOString(); }
const since = new Date(Date.now() - 0.5 * 864e5).toISOString();
for (const n of ['log', 'audit']) for (const d of (await db.collection(n).where('t', '>=', since).get()).docs) out.docs[d.ref.path] = enc(d.data());
for (const f of readdirSync('/tmp/bk')) { const raw = readFileSync('/tmp/bk/' + f); const b = JSON.parse(raw[0] === 0x1f ? zlib.gunzipSync(raw) : raw); const o = {}; for (const [p, d] of Object.entries(b.docs)) if (p.startsWith('costs/')) o[p] = enc(d); out.bk[f] = { at: b.at, docs: o }; }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out), { level: 9 })), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// run 3
