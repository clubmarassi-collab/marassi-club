// READ-ONLY: bookings created/changed on one Cairo day + that day's audit/log entries.
// Public repo: output is encrypted (AES-256 key wrapped with the RSA public key in pub.pem); only ciphertext is printed.
import { readFileSync } from 'node:fs';
import { publicEncrypt, randomBytes, createCipheriv, constants } from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const day = process.argv[2];
const from = new Date(day + 'T00:00:00+02:00').toISOString(), to = new Date(Date.parse(from) + 86400e3).toISOString();
const inDay = (o) => JSON.stringify(o).match(/20\d\d-\d\d-\d\dT\d\d:\d\d:\d\d[.\dZ]*/g)?.some((t) => t >= from && t < to);
const [bs, au, lg, cs] = await Promise.all(['bookings', 'audit', 'log', 'costs'].map((c) => db.collection(c).get()));
const out = {
  day, from, to, nBookings: bs.size,
  bookings: bs.docs.map((d) => ({ id: d.id, ...d.data() })).filter(inDay),
  audit: au.docs.map((d) => ({ id: d.id, ...d.data() })).filter(inDay),
  log: lg.docs.map((d) => ({ id: d.id, ...d.data() })).filter((x) => x.t >= from && x.t < to),
  costs: Object.fromEntries(cs.docs.filter((d) => /cfg|set|price/i.test(d.id) || d.id.length < 6).map((d) => [d.id, d.data()])),
  costIds: cs.docs.map((d) => d.id),
};
const key = randomBytes(32), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const wk = publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
const blob = Buffer.concat([wk, iv, c.getAuthTag(), enc]).toString('base64');
console.log('ENC-BEGIN');
for (let i = 0; i < blob.length; i += 2000) console.log(blob.slice(i, i + 2000));
console.log('ENC-END');
