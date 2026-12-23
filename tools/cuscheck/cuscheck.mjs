// READ-ONLY, encrypted output: one booking's full story (booking doc, its log and audit lines, device notes). Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const NO = process.env.NO || 'LM-0043';
const bs = (await db.collection('bookings').get()).docs.map((d) => ({ id: d.id, ...d.data(), _ct: d.createTime?.toDate().toISOString(), _ut: d.updateTime?.toDate().toISOString() }));
const b = bs.filter((x) => x.no === NO || String(x.notes || '').includes(NO));
const strip = (x) => { const o = { ...x }; for (const k of ['gi', 'gp', 'bp', 'wano', 'scan', 'img']) if (o[k]) o[k] = '#' + String(o[k]).slice(-2); return o };
const ids = new Set(b.map((x) => x.id));
const logs = (await db.collection('log').where('t', '>=', '2026-12-15').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((l) => JSON.stringify(l).includes(NO) || [...ids].some((i) => JSON.stringify(l).includes(i)));
let aud = []; try { aud = (await db.collection('audit').where('t', '>=', '2026-12-15').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((l) => JSON.stringify(l).includes(NO) || [...ids].some((i) => JSON.stringify(l).includes(i))) } catch (e) { aud = [String(e)] }
const late = (await db.collection('log').where('t', '>=', '2026-12-23').get()).docs.map((d) => d.data()).filter((l) => /حفظ متأخر|⏰/.test(JSON.stringify(l))).slice(-10);
const out = { at: new Date().toISOString(), bookings: b.map(strip), logs: logs.slice(-40), audit: aud.slice(-20), late };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
