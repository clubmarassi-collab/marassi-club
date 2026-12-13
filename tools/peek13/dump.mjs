// READ-ONLY full snapshot (costs/* + bookings) for a local what-if of the 13/12 closing. Writes nothing to Firestore.
// Public repo: the snapshot is written ENCRYPTED with pub.pem only; plain output = counts only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync, writeFileSync } from 'node:fs'; import cr from 'node:crypto'; import zl from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const KEEP = ['oth', 'home', 'sup', 'emp', 'exg', 'elc', 'fix', 'trf', 'cus', 'cls', 'loc', 'seq'];
const costs = {}; (await fs.collection('costs').get()).docs.forEach((d) => { if (KEEP.includes(d.id)) costs[d.id] = d.data(); else if (d.id == 'cfg') { try { const c = JSON.parse(d.data().j); costs.cfg = { j: JSON.stringify({ open: c.open, bufM: c.bufM, bufL: c.bufL }) }; } catch {} } });
const B = (await fs.collection('bookings').get()).docs.map((d) => d.data()).map((b) => ({ id: b.id, no: b.no, hall: b.hall, date: b.date, st: b.st, gn: b.gn, pays: b.pays, rem: b.rem, dep: b.dep, cx: b.cx, xbuf: b.xbuf }));
const det = JSON.stringify({ costs, B, at: new Date().toISOString() });
const ak = cr.randomBytes(32), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', ak, iv); const ct2 = Buffer.concat([c.update(zl.gzipSync(det, { level: 9 })), c.final()]);
writeFileSync('snap.enc', [cr.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, ak), iv, c.getAuthTag(), ct2].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ n_costs: Object.keys(costs).length, n_b: B.length }));
