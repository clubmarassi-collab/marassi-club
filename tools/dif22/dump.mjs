// READ-ONLY: money channels snapshot (bookings' payments + cost lists). Nothing is written.
// Public repo: output is encrypted (RSA-OAEP + AES-256-GCM) with pub.pem.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const out = { at: new Date().toISOString(), b: [], c: {} };
for (const d of (await db.collection('bookings').get()).docs) {
  const x = d.data();
  out.b.push({ id: d.id, no: x.no, st: x.st, date: x.date, hall: x.hall, typ: x.typ, k: x.k, loc: x.loc, gn: x.gn, pays: x.pays, cx: x.cx, cd: x.cd });
}
for (const k of ['cfg', 'sup', 'emp', 'exg', 'elc', 'fix', 'oth', 'trf', 'home', 'cus', 'cls', 'loc', 'exgvoid', 'supvoid', 'cusvoid']) {
  const d = await db.collection('costs').doc(k).get();
  if (d.exists) out.c[k] = d.data().j;
}
for (const k of ['log', 'audit']) out[k] = (await db.collection(k).where('t', '>=', '2026-12-21T12:00:00').get()).docs.map((d) => d.data());
const ids = ['b1797887242340', 'b1797897544308'];
const strip = (v) => JSON.parse(JSON.stringify(v, (k, x) => (typeof x === 'string' && x.length > 1500 ? '[long ' + x.length + ']' : x)));
out.full = {};
for (const i of ids) out.full[i] = strip((await db.collection('bookings').doc(i).get()).data() || null);
out.slot = {};
for (const p of ['e', 'd']) out.slot[p] = strip((await db.collection('slots').doc('m_2027-04-22_' + p).get()).data() || null);
const sc = (await db.collection('scans').where('d', '>=', '2026-12-21').get()).docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.r === 'MC-0056' || /22\/4|MC-0056/.test((x.wc || '') + (x.t || '')));
out.scans = sc;
const ntf = await db.collection('costs').doc('ntf').get();
out.ntf = Object.entries(JSON.parse(ntf.data()?.j || '{}')).filter(([k]) => ids.some((i) => k.includes(i)));
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
