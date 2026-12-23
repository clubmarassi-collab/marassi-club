// READ-ONLY: bookings + costs docs (images stripped) in the app's backup shape, encrypted with pub.pem. Writes nothing.
import { readFileSync } from 'node:fs'; import crypto from 'node:crypto'; import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const dec = v => Array.isArray(v) ? v.map(x => (x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 1 && Array.isArray(x._na_)) ? dec(x._na_) : dec(x)) : (typeof v === 'string' && v.length > 3000 && /^data:/.test(v)) ? '' : (v && typeof v === 'object' && v.constructor === Object) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])) : v;
const out = { at: new Date().toISOString(), b: [], costs: {} };
for (const d of (await db.collection('bookings').get()).docs) out.b.push({ ...dec(d.data()), id: d.id });
for (const d of (await db.collection('costs').get()).docs) { const j = (d.data() || {}).j; try { out.costs[d.id] = dec(JSON.parse(typeof j === 'string' && j[0] === 'j' ? j.slice(1) : j)); } catch (_) { out.costs[d.id] = null; } }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, dump: true }));
// re-read after the merge
// follow-up read
