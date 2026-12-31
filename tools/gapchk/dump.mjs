// READ-ONLY: encrypted snapshot + every place a receipt number (R-/V-) appears in the backups. Writes nothing to the database.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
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
const out = { at: new Date().toISOString(), docs: {}, files: [], seen: {}, seq: {} };
const live = Promise.all(['bookings', 'costs', 'diag', 'log', 'audit'].map(async (n) => { const s = await db.collection(n).get(); for (const d of s.docs) out.docs[d.ref.path] = enc(d.data()); }));
await live;
const D = process.env.BK, names = readdirSync(D, { recursive: true }).filter((f) => /\.json(\.gz)?$/.test(f)).sort((a, b) => a.split('/').pop().localeCompare(b.split('/').pop()));
for (const f of names) {
  let b; try { const raw = readFileSync(D + '/' + f); b = JSON.parse(raw[0] === 0x1f ? zlib.gunzipSync(raw) : raw); } catch (e) { out.files.push([f, 'ERR ' + String(e).slice(0, 80)]); continue; }
  const docs = b.docs || b; out.files.push([f, b.at, Object.keys(docs).length]);
  const hit = (no, p, r) => { const k = no + '|' + p.split('/')[0] + (p.startsWith('costs') ? '/' + p.split('/')[1] : ''); const o = out.seen[k]; if (o) { o.l = f; } else out.seen[k] = { f, l: f, p, r: JSON.stringify(r).slice(0, 700) }; };
  const walk = (v, p, host) => {
    if (typeof v === 'string') { if (/^[[{]/.test(v)) { try { return walk(JSON.parse(v), p, null); } catch { } } for (const m of v.slice(0, 5000).matchAll(/\b[RV]-\d{5}\b/g)) hit(m[0], p, host || v); return; }
    if (Array.isArray(v)) return v.forEach((x) => walk(x, p, x && typeof x === 'object' ? x : host));
    if (v && typeof v === 'object') for (const x of Object.values(v)) walk(x, p, v);
  };
  for (const [p, d] of Object.entries(docs)) { if (/seq|count/i.test(p)) out.seq[f + '|' + p] = enc(d); walk(enc(d), p, null); }
}
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
writeFileSync('res.txt', [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// run 3: the log is read again to check the fix
