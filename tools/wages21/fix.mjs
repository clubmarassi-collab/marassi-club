// One-off (owner asked in the project thread 2026-12-22): correct day wages already entered and add missing ones (costs/emp).
// The list is encrypted for the service account (public repo): items.enc. Prints flags only.
// Every entry must look exactly as expected, else nothing is written. Re-running does nothing twice.
// Usage: node fix.mjs <backup-out.json>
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
const K = ['emp', 'seq', 'cls', 'exg', 'fix', 'sup', 'elc', 'home', 'cus', 'exgvoid'];
const R = Object.fromEntries(K.map((k) => [k, db.doc('costs/' + k)])), logRef = db.doc('log/' + J.logId);
const TS = new Date().toISOString();
let res;
await db.runTransaction(async (tx) => {
  res = {};
  const [done, ...snaps] = await Promise.all([tx.get(logRef), ...K.map((k) => tx.get(R[k]))]);
  const raw = Object.fromEntries(K.map((k, i) => [k, snaps[i].data() || {}]));
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, ...raw }));
  if (done.exists) { res.already = true; return; }
  const EMP = JSON.parse(raw.emp.j), SEQ = JSON.parse(raw.seq.j), CLS = JSON.parse(raw.cls.j);
  if (CLS.some((c) => c && c.d === J.D)) throw new Error('day already closed — stop');
  for (const x of J.edit) {
    const p = (EMP.find((e) => e.id === x.emp)?.l || []).filter((l) => l.no === x.no && l.d === J.D);
    if (p.length !== 1 || +p[0].a !== x.from) throw new Error('entry to correct is not as expected — stop');
    p[0].a = x.to;
  }
  const all = K.filter((k) => k !== 'seq').map((k) => raw[k].j || '').join('|');
  let n = +SEQ.o || 0;
  const no = () => { do n++; while (all.includes('"V-' + String(n).padStart(5, '0') + '"')); return 'V-' + String(n).padStart(5, '0'); };
  const nos = J.add.map((x) => {
    const e = EMP.find((z) => z.id === x.emp);
    if (!e || (e.l || []).some((l) => l.d === J.D || l.bid === J.bid)) throw new Error('wage to add is already there — stop');
    const v = no(); (e.l = e.l || []).push({ d: J.D, a: x.a, m: J.D.slice(0, 7), k: 'day', no: v, ts: TS, u: 'المالك', mt: 'cash', bid: J.bid }); return v;
  });
  SEQ.o = n;
  tx.set(R.emp, { j: JSON.stringify(EMP) }, { merge: true });
  tx.set(R.seq, { j: JSON.stringify(SEQ) }, { merge: true });
  tx.set(logRef, { t: TS, a: J.log + nos.join('، '), ref: J.ref, u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res = { added: nos.length, edited: J.edit.length };
});
console.log(JSON.stringify(res));
