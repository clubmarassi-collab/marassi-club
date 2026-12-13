// Read-only: bookings (code/hall/date/names/payments) + scans metadata (no image data).
// Output is encrypted with the thread's public key (public repo: nothing readable in logs).
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const [bs, ss] = await Promise.all([db.collection('bookings').get(), db.collection('scans').select('t', 'r', 'g', 'p', 'd', 'ts', 'u', 'k', 'bid', 'pno').get()]);
const B = bs.docs.map((d) => { const x = d.data(); return { id: d.id, no: x.no, hall: x.hall, date: x.date, gn: x.gn, bn: x.bn, gi: x.gi ? String(x.gi).length : 0, st: x.status || x.st, pays: (x.pays || []).map((p) => ({ a: p.a, no: p.no, d: p.d, mt: p.mt, ts: p.ts, k: p.no || p.ts })) }; });
const S = ss.docs.map((d) => ({ id: d.id, ...d.data() }));
const out = Buffer.from(JSON.stringify({ B, S, keys: Object.keys(bs.docs[0]?.data() || {}) }));
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([c.update(out), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync('pub.pem'), padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
console.log('EK=' + ek.toString('base64'));
console.log('IV=' + iv.toString('base64') + ' TAG=' + c.getAuthTag().toString('base64'));
const b64 = enc.toString('base64');
for (let i = 0; i < b64.length; i += 4000) console.log('D=' + b64.slice(i, i + 4000));
console.log('counts', B.length, S.length);
