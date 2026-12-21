// One-off (owner asked in the project thread 2026-12-22): record home expenses he already paid, as normal expenses (costs/exg, category «البيت»).
// Adds entries only; never edits or deletes. Fixed ids → re-running does nothing twice.
// The list is encrypted for the service account (public repo): items.enc. Prints flags + voucher range only.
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
if (!J) throw new Error('cannot open the list');
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const K = ['exg', 'seq', 'cls', 'fix', 'emp', 'sup', 'elc', 'home', 'cus', 'exgvoid'];
const R = Object.fromEntries(K.map((k) => [k, db.doc('costs/' + k)]));
const TS = new Date().toISOString(), ID = (x) => 'i22dec2026home' + x;
let res;
await db.runTransaction(async (tx) => {
  res = { n: J.items.length };
  const snaps = await Promise.all(K.map((k) => tx.get(R[k])));
  const raw = Object.fromEntries(K.map((k, i) => [k, snaps[i].data() || {}]));
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, ...raw }));
  const EXG = JSON.parse(raw.exg.j), SEQ = JSON.parse(raw.seq.j), CLS = JSON.parse(raw.cls.j);
  const there = J.items.filter((x) => EXG.some((e) => e.id === ID(x[0]))).length;
  if (there === J.items.length) { res.already = true; return; }
  if (there) throw new Error('partly there — stop');
  // never touch a closed day
  if (CLS.some((c) => c && c.d === J.D)) throw new Error('day already closed — stop');
  const all = K.filter((k) => k !== 'seq').map((k) => raw[k].j || '').join('|');
  let n = +SEQ.o || 0;
  const no = () => { do n++; while (all.includes('"V-' + String(n).padStart(5, '0') + '"')); return 'V-' + String(n).padStart(5, '0'); };
  const add = J.items.map(([id, a, mt, i]) => ({ id: ID(id), d: J.D, cat: 'البيت', h: '', i, a, no: no(), ts: TS, u: 'المالك', mt }));
  EXG.push(...add); SEQ.o = n;
  tx.set(R.exg, { j: JSON.stringify(EXG) }, { merge: true });
  tx.set(R.seq, { j: JSON.stringify(SEQ) }, { merge: true });
  tx.set(db.doc('log/homeexp22dec'), { t: TS, a: '🏠 مصاريف البيت: ' + add.length + ' إيصال من المحفظة وإنستاباي، إجمالي ' + add.reduce((t, e) => t + e.a, 0).toLocaleString('en-US') + ' ج — من ' + add[0].no + ' لـ ' + add[add.length - 1].no, ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res.added = add.length; res.from = add[0].no; res.to = add[add.length - 1].no;
});
console.log(JSON.stringify(res));
