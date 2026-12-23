// READ-ONLY system audit snapshot: every Firestore document (images/long blobs replaced by their length)
// + WhatsApp Worker health/outbox/devices. Nothing is written anywhere.
// Public repo: output is encrypted (RSA-OAEP + AES-256-GCM) with pub.pem; only the holder of the private key can read it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync, readdirSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const enc = (v) => {
  if (v === null || v === undefined) return v;
  if (typeof v === 'string') return v.length > 4000 && /^data:|^[A-Za-z0-9+/=]{4000}/.test(v.slice(0, 4100)) ? '#blob' + v.length : v;
  if (typeof v !== 'object') return v;
  if (v instanceof Timestamp) return v.toDate().toISOString();
  if (Array.isArray(v)) return v.map(enc);
  if (typeof v.path === 'string' && v.firestore) return '#ref:' + v.path;
  const o = {}; for (const [k, x] of Object.entries(v)) o[k] = enc(x); return o;
};
const out = { at: new Date().toISOString(), docs: {}, meta: {} };
async function walk(col) {
  const s = await col.get();
  for (const d of s.docs) { out.docs[d.ref.path] = enc(d.data()); out.meta[d.ref.path] = [d.createTime?.toDate().toISOString(), d.updateTime?.toDate().toISOString()]; }
  for (const r of await col.listDocuments()) for (const sub of await r.listCollections()) await walk(sub);
}
// Fast path: start from the newest nightly/push backup file (full copy) and refresh the busy collections live.
const SRC = process.env.SNAP_SRC;
if (SRC) { const raw = readFileSync(SRC); const b = JSON.parse(raw[0] === 0x1f ? zlib.gunzipSync(raw) : raw); out.backupAt = b.at; for (const [p, d] of Object.entries(b.docs)) out.docs[p] = enc(d); }
for (const n of ['bookings', 'costs', 'diag', 'hb', 'presence', 'prn', 'otr', 'mkt', 'wkq']) { const s = await db.collection(n).get(); for (const d of s.docs) { out.docs[d.ref.path] = enc(d.data()); out.meta[d.ref.path] = [d.createTime?.toDate().toISOString(), d.updateTime?.toDate().toISOString()]; } }
for (const n of ['log', 'audit']) { const s = await db.collection(n).where('t', '>=', new Date(Date.now() - 10 * 86400e3).toISOString()).get(); for (const d of s.docs) { out.docs[d.ref.path] = enc(d.data()); out.meta[d.ref.path] = [d.createTime?.toDate().toISOString(), d.updateTime?.toDate().toISOString()]; } }
try {
  const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
  const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
  const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) });
  const tk = (await sr.json()).idToken; const H = { headers: { authorization: 'Bearer ' + tk } };
  const g = async (p) => { try { const r = await fetch(W + p, H); return { st: r.status, j: await r.json() }; } catch (e) { return String(e); } };
  out.worker = { health: await g('/health'), outbox: await g('/outbox'), dev: await g('/dev/state'), messages: await g('/messages?limit=500'), templates: await g('/templates') };
} catch (e) { out.worker = String(e); }
// Older backups: only the money lists and each booking's payments, to see what changed after a day was closed.
if (process.env.SNAP_OLD) { out.old = {}; for (const f of readdirSync(process.env.SNAP_OLD).sort()) { const raw = readFileSync(process.env.SNAP_OLD + '/' + f); const b = JSON.parse(raw[0] === 0x1f ? zlib.gunzipSync(raw) : raw); const o = { at: b.at, c: {}, b: {} }; for (const [p, d] of Object.entries(b.docs)) { if (p.startsWith('costs/')) { const e = enc(d); if (JSON.stringify(e).length < 600000) o.c[p] = e; } else if (/^bookings\/[^/]+$/.test(p)) o.b[p] = enc({ no: d.no, st: d.st, date: d.date, pays: d.pays, disc: d.disc, items: d.items, hp: d.hp }); } out.old[f] = o; } }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
