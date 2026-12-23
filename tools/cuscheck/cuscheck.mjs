// READ-ONLY, encrypted output: bookings changed tonight + tonight's log lines about extras/additions + stuck-save notes. Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const FROM = '2026-12-23T17:00:00Z';
const bs = (await db.collection('bookings').get()).docs.map((d) => ({ id: d.id, d: d.data(), ut: d.updateTime?.toDate().toISOString() })).filter((x) => x.ut >= FROM);
const pick = (b) => ({ id: b.id, ut: b.ut, no: b.d.no, hall: b.d.hall, date: b.d.date, st: b.d.st, adds: b.d.adds, extras: b.d.extras, addReq: b.d.addReq, rq: b.d.rq, amd: (b.d.amd || []).slice(-3), pays: (b.d.pays || []).map((p) => ({ no: p.no, d: p.d, a: p.a, ts: p.ts, u: p.u })), wakQ: b.d.wakQ, gn: b.d.gn });
const logs = (await db.collection('log').where('t', '>=', FROM).get()).docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.t).localeCompare(String(b.t)));
let aud = []; try { aud = (await db.collection('audit').where('t', '>=', FROM).get()).docs.map((d) => d.data()).filter((a) => a.c === 'bookings') } catch (e) { aud = [String(e)] }
const dg = (await db.collection('diag').get()).docs.filter((d) => /^(obxstuck_|appv_|aw$|obx)/.test(d.id)).map((d) => ({ id: d.id, ut: d.updateTime?.toDate().toISOString(), x: JSON.stringify(d.data()).slice(0, 1500) })).filter((x) => x.ut >= '2026-12-23T12:00:00Z');
const hb = (await db.collection('hb').get()).docs.map((d) => ({ id: d.id, ...d.data() }));
const out = { at: new Date().toISOString(), bookings: bs.map(pick), logs: logs.map((l) => ({ t: l.t, a: l.a, un: l.un, dv: l.dv, n: l.n && { k: l.n.k, ti: l.n.ti, bd: String(l.n.bd || '').slice(0, 300) } })), audit: aud, diag: dg, hb };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
