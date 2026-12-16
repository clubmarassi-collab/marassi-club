// READ-ONLY: every money-out entry dated DAY. Never writes.
// PUBLIC repo: output is encrypted with tools/dayexp/pub.pem (only the thread holds the private key).
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const DAY = process.env.DAY || '2026-12-16';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), C = {};
(await db.collection('costs').get()).docs.forEach((d) => { try { const v = d.data(); C[d.id] = v && v.j != null ? JSON.parse(v.j) : v; } catch { C[d.id] = null; } });
const A = (k) => (Array.isArray(C[k]) ? C[k] : []);
const out = { day: DAY, exg: [], sup: [], emp: [], fix: [], elc: [], home: [], cus: [], trf: [], oth_in: [] };
A('exg').forEach((e) => { if (e.d === DAY) out.exg.push(e); });
A('sup').forEach((x) => (x.l || []).forEach((e) => { if (e.d === DAY) out.sup.push({ sup: x.n || x.name, ...e }); }));
A('emp').forEach((x) => (x.l || []).forEach((e) => { if (e.d === DAY) out.emp.push({ emp: x.n || x.name, ...e }); }));
A('fix').forEach((x) => (x.l || []).forEach((e) => { if (e.d === DAY) out.fix.push({ item: x.n || x.name, k: x.k, ...e }); }));
A('elc').forEach((e) => { if (e.d === DAY) out.elc.push(e); });
A('home').forEach((e) => { if (e.d === DAY) out.home.push(e); });
A('cus').forEach((e) => { if (e.d === DAY) out.cus.push(e); });
A('trf').forEach((e) => { if (e.d === DAY) out.trf.push(e); });
A('oth').forEach((e) => { if (e.d === DAY) out.oth_in.push(e); });
out.cls = A('cls').filter((x) => x.d === DAY);
out.exg_count_all = A('exg').length;
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, key);
console.log('ENC:' + [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
