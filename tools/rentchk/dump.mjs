// READ-ONLY: monthly items + their price history + recent change log. Output is encrypted with pub.pem.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), out = {};
for (const k of ['fix', 'pxh', 'exg', 'emp', 'cls']) { const d = await db.doc('costs/' + k).get(); out[k] = [d.data(), d.updateTime?.toDate().toISOString()]; }
const t0 = new Date(Date.now() - 3 * 86400e3).toISOString();
for (const n of ['log', 'audit']) out[n] = (await db.collection(n).where('t', '>=', t0).get()).docs.map((d) => d.data());
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
