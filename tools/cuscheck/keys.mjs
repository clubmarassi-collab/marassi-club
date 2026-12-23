// READ-ONLY: field names used in bookings and in staff / supplier lines (names only, no values). Encrypted.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => d.data());
const cnt = {}; B.forEach((b) => Object.keys(b).forEach((k) => { cnt[k] = (cnt[k] || 0) + 1 }));
const L = {}; (await db.collection('costs').get()).docs.forEach((d) => { try { L[d.id] = JSON.parse((d.data() || {}).j) } catch {} });
const ek2 = (a) => { const c = {}; (a || []).forEach((x) => Object.keys(x || {}).forEach((k) => { c[k] = (c[k] || 0) + 1 })); return c };
const out = { bk: cnt, emp: ek2(L.emp), empL: ek2((L.emp || []).flatMap((e) => e.l || [])), sup: ek2(L.sup), supL: ek2((L.sup || []).flatMap((e) => e.l || [])), home: ek2(L.home), cfgKeys: Object.keys(L.cfg || {}).slice(0, 200) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
