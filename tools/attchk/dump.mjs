// READ-ONLY: attendance records + activity log since 1 Dec, encrypted with pub.pem. Nothing is written.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const out = { at: new Date().toISOString(), costs: {} };
for (const d of (await db.collection('costs').get()).docs) if (['emp','att','exg','cls'].includes(d.id)) out.costs[d.id] = d.data();
const g = async (c) => (await db.collection(c).where('t','>=','2026-11-30T22:00:00.000Z').get()).docs.map((d) => d.data());
out.log = await g('log'); out.audit = (await g('audit')).map((d) => Object.fromEntries(Object.entries(d).filter(([, v]) => JSON.stringify(v ?? null).length < 1500)));
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
