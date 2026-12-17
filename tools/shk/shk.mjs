// READ-ONLY lookup: one supplier (matched by name pattern) + its payment V-number state. Never writes.
// PUBLIC repo: output encrypted with tools/shk/pub.pem; printed as a check annotation.
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), C = {};
(await db.collection('costs').get()).docs.forEach((d) => { try { const v = d.data(); C[d.id] = v && v.j != null ? JSON.parse(v.j) : v; } catch { C[d.id] = null; } });
const re = /شكري|شكرى/;
const sups = (C.sup || []).filter((x) => re.test(String(x.n || '') + ' ' + String(x.cn || '')));
const out = { sups: sups.map((s) => ({ ...s, l: (s.l || []).slice(-12) })) };
const NTF = C.ntf || {};
const ids = sups.map((s) => String(s.id));
out.ntf = Object.fromEntries(Object.entries(NTF).filter(([k, v]) => ids.some((i) => k.includes('|' + i + '|') || k.endsWith('|' + i)) || /V-001(7|9)/.test(k + JSON.stringify(v))));
out.exgV = (C.exg || []).filter((e) => /V-0017/.test(String(e.no)));
const lg = await db.collection('log').orderBy('ts', 'desc').limit(1500).get().catch(() => null);
out.log = lg ? lg.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => /V-001(70|95)|شكري|شكرى/.test(JSON.stringify(x))).slice(0, 40) : 'nolog';
const dg = await db.collection('diag').get().catch(() => null);
out.diag = dg ? dg.docs.map((d) => [d.id, JSON.stringify(d.data()).match(/[^"]{0,80}(V-001(70|95)|i179607408207481ls|شكري)[^"]{0,160}/g)]).filter((x) => x[1]) : 'nodiag';
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, key);
const s = [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.');
for (let i = 0; i < s.length; i += 3800) console.log(`::notice title=enc${String(i / 3800).padStart(3, '0')}::` + s.slice(i, i + 3800));
// run 1797541980
// 1797542305
