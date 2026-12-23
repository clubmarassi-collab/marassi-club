// READ-ONLY, encrypted (v4): staff list, today's money entries (to avoid doubles), counters. Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const L = {}; (await db.collection('costs').get()).docs.forEach((d) => { try { const x = d.data() || {}; if (x.j != null) L[d.id] = JSON.parse(x.j) } catch {} });
const D = '2026-12-23', T0 = '2026-12-23T18:00:00Z';
const recent = (e) => e && (e.d === D || String(e.ts || '') >= T0);
const emp = (L.emp || []).map((e) => ({ id: e.id, n: e.n, t: e.t, r: e.r, c: e.c, h: e.h, hid: e.hid, last: (e.l || []).slice(-4).map((x) => ({ d: x.d, a: x.a, k: x.k, m: x.m, mt: x.mt, loan: x.loan, no: x.no, bid: x.bid ? 1 : 0 })), today: (e.l || []).filter(recent) }));
const bs = (await db.collection('bookings').where('date', '==', D).get()).docs.map((d) => ({ id: d.id, no: d.data().no, hall: d.data().hall, st: d.data().st }));
const out = { at: new Date().toISOString(), emp, exgToday: (L.exg || []).filter(recent), exgLast: (L.exg || []).slice(-6), elcToday: (L.elc || []).filter(recent), elcLast: (L.elc || []).slice(-3), othToday: (L.oth || []).filter(recent), othLast: (L.oth || []).slice(-4), seq: L.seq, bufN: { m: (L.stf || {}).bufNm, l: (L.stf || {}).bufNl }, cusLast: (L.cus || []).slice(-3), clsLast: (L.cls || []).slice(-2).map((c) => ({ d: c.d })), bs, keys: Object.keys(L) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
