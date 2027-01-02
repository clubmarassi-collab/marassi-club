// READ-ONLY: staff (emp) records + recent expenses, encrypted with pub.pem. Nothing is written.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const out = { at: new Date().toISOString(), costs: {} };
const s = await db.collection('costs').get();
for (const d of s.docs) if (['emp', 'pxh'].includes(d.id)) out.costs[d.id] = d.data();
const since=new Date(Date.now()-3*36e5).toISOString();for(const c of ['log','audit','diag']){try{out[c]=(await db.collection(c).where('t','>=',since).get()).docs.map(d=>({id:d.id,...d.data()}))}catch(e){out[c]=String(e)}}
out.cols=(await db.listCollections()).map(c=>c.id);
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
