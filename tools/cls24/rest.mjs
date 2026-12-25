// One-off (owner asked in the project thread 2026-12-25: look up the 24/12 balances and close the whole day): add the other channels to the saved 24/12 closing, at the system's figures.
// The cash count stays as it is. Never deletes. Re-running does nothing. Figures are encrypted for the service account (public repo). Prints flags only.
// Usage: node rest.mjs <backup-out.json> [backup]
import { readFileSync, writeFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const pk = JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)).private_key;
const E = JSON.parse(readFileSync(new URL('./rest.enc', import.meta.url))), b64 = (s) => Buffer.from(s, 'base64');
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
const db = getFirestore(), ref = db.doc('costs/cls'), TS = new Date().toISOString();
let res;
await db.runTransaction(async (tx) => {
  const raw = (await tx.get(ref)).data();
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, cls: raw }));
  if (process.argv[3] === 'backup') { res = { backup: true }; return; }
  const CLS = JSON.parse(raw.j), r = CLS.find((x) => x && x.d === J.d);
  if (!r || r.v !== 2 || !r.c || r.c.cash !== J.cash) throw new Error('closing is not as reviewed: stop');
  const add = Object.keys(J.rest).filter((k) => r.c[k] === undefined), ch = {};
  if (!add.length) { res = { already: true }; return; }
  add.forEach((k) => { r.c[k] = r.sys[k] = J.rest[k]; r.df[k] = 0; ch[k] = [null, J.rest[k]]; });
  r.note = J.note; r.ts = TS;
  r.h = (r.h || []).concat([{ ts: TS, by: 'السيستم (بطلب المالك)', why: 'تكملة الإقفال', ch }]).slice(-40);
  tx.set(ref, { j: JSON.stringify(CLS) }, { merge: true });
  tx.set(db.doc('log/cls24rest'), { t: TS, a: 'تكملة إقفال يوم ' + J.d + ' (المحفظة والإنستاباي والبنك بحساب السيستم)', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res = { added: add.length };
});
console.log(JSON.stringify(res));
