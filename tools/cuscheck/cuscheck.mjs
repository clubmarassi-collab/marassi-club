// READ-ONLY (v2: Shokry hold state after the MC-0018 cost fix), encrypted: show-fire lines (item, per-booking cost, supplier) for December, and the supplier records that supply it. Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const L = {}; (await db.collection('costs').get()).docs.forEach((d) => { try { const x = d.data() || {}; if (x.j != null) L[d.id] = JSON.parse(x.j) } catch {} });
const ADS = L.ads || [], SUP = L.sup || [];
const fireAds = ADS.filter((a) => /فاير|fire/i.test(a.n || ''));
const sids = new Set(fireAds.flatMap((a) => [a.sp, a.spm, a.spl]).filter(Boolean));
const bs = (await db.collection('bookings').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((b) => String(b.date || '').startsWith('2026-12'));
const rows = []; for (const b of bs) for (const a of fireAds) { const x = (b.adds || {})[a.id]; if (x && +x.q > 0) rows.push({ no: b.no, hall: b.hall, date: b.date, st: b.st, ad: a.id, q: x.q, p: x.p, c: x.c, g: x.g, sup: (b.hall || 'm') == 'l' ? a.spl : a.spm, supAny: a.sp }) }
const sups = SUP.filter((s) => sids.has(s.id) || /شكري|شكرى/.test(s.n || '')).map((s) => ({ id: s.id, n: s.n, mode: s.mode, nmode: s.nmode, mprice: s.mprice, l: (s.l || []).filter((e) => String(e.d || '').startsWith('2026-12')).map((e) => ({ k: e.k, d: e.d, a: e.a, no: e.no, i: e.i })) }));
const SID='i179607408207481ls'; const ntfS = Object.fromEntries(Object.entries(L.ntf || {}).filter(([k]) => k.includes(SID)));
const out = { ntfS, at: new Date().toISOString(), fireAds, rows, sups, logs: (await db.collection('log').orderBy('ts','desc').limit(40).get().catch(()=>({docs:[]}))).docs.map(d=>d.data()).filter(x=>/شكري|طلبية/.test(JSON.stringify(x))).slice(0,10) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
