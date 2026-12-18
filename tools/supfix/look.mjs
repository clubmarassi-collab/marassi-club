// READ-ONLY lookup (owner asked 2026-12-18): find today's 1,800 payment recorded under «أحمد عفيفي» and the crane supplier «أحمد سليمان».
// Nothing is written. Output encrypted with pub.pem (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const J = async (k) => { const d = (await db.doc('costs/' + k).get()).data() || {}; try { return JSON.parse(d.j); } catch { return d.j; } };
const out = { at: new Date().toISOString() };
const SUP = await J('sup');
out.supCount = SUP.length;
out.sups = SUP.filter((s) => /عفيفي|سليمان|سليمن|كرين|كرين|ونش|crane/i.test((s.n || '') + ' ' + (s.d || ''))).map((s) => ({ ...s, l: (s.l || []).filter((e) => (e.d || '') >= '2026-12-01' || (e.ts || '') >= '2026-12-01') , lAll: (s.l || []).length }));
out.supToday = SUP.flatMap((s) => (s.l || []).filter((e) => (e.d || '') >= '2026-12-17' || (e.ts || '') >= '2026-12-17').map((e) => ({ sid: s.id, sn: s.n, e })));
out.supNames = SUP.map((s) => [s.id, s.n, s.p, s.kind]);
for (const k of ['exg', 'emp', 'fix', 'oth', 'trf', 'cls']) {
  const L = await J(k);
  if (!Array.isArray(L)) { out[k] = typeof L; continue; }
  out[k] = k === 'emp' || k === 'fix' ? L.flatMap((s) => (s.l || []).filter((e) => (e.d || '') >= '2026-12-17').map((e) => ({ n: s.n, e }))) : L.filter((e) => (e.d || '') >= '2026-12-17' || +e.a === 1800);
}
const ntf = await J('ntf');
const ids = out.sups.map((s) => s.id);
out.ntf = Object.fromEntries(Object.entries(ntf || {}).filter(([k]) => ids.some((i) => k.includes(i))));
out.seq = await J('seq');
const since = '2026-12-17T20:00:00.000Z';
for (const c of ['log', 'audit']) { const s = await db.collection(c).where('t', '>=', since).get(); out[c] = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => JSON.stringify(x).match(/1,?800|عفيفي|سليمان|كرين|V-0/)); }
const s = await db.collection('wkq').get(); out.wkq = s.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => JSON.stringify(x).match(/عفيفي|سليمان|1,?800/)).map((x) => JSON.parse(JSON.stringify(x, (k, v) => (typeof v === 'string' && v.length > 3000 ? '#' + v.length : v))));
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
