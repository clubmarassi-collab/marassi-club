// One-off (owner asked in the project thread 2026-12-22): record the accountant's handover to the office safe, then the office → home safe transfer.
// Adds two entries only; never edits or deletes. Fixed ids → re-running does nothing twice.
// The figures are encrypted for the service account (public repo): items.enc. Prints flags only.
// Usage: node add.mjs <backup-out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const pk = JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)).private_key;
const E = JSON.parse(readFileSync(new URL('./items.enc', import.meta.url))), b64 = (s) => Buffer.from(s, 'base64');
let J = null;
for (const e of E.ek) {
  try {
    const k = crypto.privateDecrypt({ key: pk, oaepHash: 'sha256' }, b64(e));
    const d = crypto.createDecipheriv('aes-256-gcm', k, b64(E.iv)); d.setAuthTag(b64(E.tag));
    J = JSON.parse(Buffer.concat([d.update(b64(E.ct)), d.final()])); break;
  } catch { /* encrypted for another key of the same account */ }
}
if (!J) throw new Error('cannot open the figures');
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const K = ['cus', 'home', 'cls', 'seq', 'exg', 'fix', 'emp', 'sup', 'elc', 'oth', 'exgvoid'];
const R = Object.fromEntries(K.map((k) => [k, db.doc('costs/' + k)]));
const TS = new Date().toISOString(), IDC = 'i22dec2026hand21', IDH = 'i22dec2026home21';
let res;
await db.runTransaction(async (tx) => {
  res = {};
  const snaps = await Promise.all(K.map((k) => tx.get(R[k])));
  const raw = Object.fromEntries(K.map((k, i) => [k, snaps[i].data() || {}]));
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, ...raw }));
  const CUS = JSON.parse(raw.cus.j), HOME = JSON.parse(raw.home.j), CLS = JSON.parse(raw.cls.j), SEQ = JSON.parse(raw.seq.j);
  const c = CUS.some((x) => x.id === IDC), h = HOME.some((x) => x.id === IDH);
  if (c && h) { res.already = true; return; }
  if (c || h) throw new Error('partly there — stop');
  if (CLS.some((x) => x && x.d === J.D)) throw new Error('day already closed — stop');
  // the money lists must be exactly what was reviewed
  for (const k of Object.keys(J.sha)) if (crypto.createHash('sha256').update(raw[k].j || '').digest('hex') !== J.sha[k]) throw new Error('changed since the review: ' + k);
  const all = K.filter((k) => k !== 'seq').map((k) => raw[k].j || '').join('|');
  let n = +SEQ.o || 0;
  do n++; while (all.includes('"V-' + String(n).padStart(5, '0') + '"'));
  const no = 'V-' + String(n).padStart(5, '0');
  CUS.push({ id: IDC, d: J.D, ts: TS, k: 'out', a: J.hand, i: 'توريد للخزنة', u: 'المالك', cu: 'المالك', cts: TS });
  HOME.push({ id: IDH, d: J.D, k: 'in', a: J.home, mt: 'cash', i: 'تحويل من خزنة المكتب لخزنة البيت - المالك', ts: TS, u: 'المالك', no });
  SEQ.o = n;
  tx.set(R.cus, { j: JSON.stringify(CUS) }, { merge: true });
  tx.set(R.home, { j: JSON.stringify(HOME) }, { merge: true });
  tx.set(R.seq, { j: JSON.stringify(SEQ) }, { merge: true });
  tx.set(db.doc('log/home21dec'), { t: TS, a: '🏠 استلام ' + J.hand.toLocaleString('en-US') + ' ج من المحاسبة للخزنة، وتحويل ' + J.home.toLocaleString('en-US') + ' ج لخزنة البيت (' + no + ') — بتاريخ ' + J.D, ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res.added = 2; res.no = no;
});
console.log(JSON.stringify(res));
