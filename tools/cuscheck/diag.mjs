// READ-ONLY: start-up timing and connection notes the devices leave in diag/ (no client data). Encrypted output.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const q = await db.collection('diag').get();
const out = { at: new Date().toISOString(), docs: [] };
for (const d of q.docs) { const x = d.data() || {}; let j = null; try { j = x.j ? JSON.parse(x.j) : null } catch {}
  const ut = d.updateTime ? d.updateTime.toDate().toISOString() : '';
  if (!/^(boot_|busy_|obxstuck|ph_|fs|net|live|kick|stuck|rb|down|apv|aw$|wa$|sm)/i.test(d.id) && ut < '2026-12-23') { out.docs.push({ id: d.id, ut }); continue }
  out.docs.push({ id: d.id, ut, j: j ? JSON.stringify(j).slice(0, 12000) : JSON.stringify(x).slice(0, 1500) }) }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// 2026-12-23T23:46:58
