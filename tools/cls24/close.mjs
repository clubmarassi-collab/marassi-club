// One-off (owner asked in the project thread 2026-12-25): the owner counted all of the 24/12/2026 cash himself.
// Confirms the accountant's pending handover, adds the rest of her cash as a handover of the same day, and saves the closing with his count. Never deletes. Re-running does nothing. Figures are encrypted for the service account (public repo). Prints flags only.
// Usage: node close.mjs <backup-out.json> [backup]
import { readFileSync, writeFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const pk = JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)).private_key;
const E = JSON.parse(readFileSync(new URL('./item.enc', import.meta.url))), b64 = (s) => Buffer.from(s, 'base64');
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
const db = getFirestore(), ref = db.doc('costs/cls'), rcus = db.doc('costs/cus'), TS = new Date().toISOString();
let res;
await db.runTransaction(async (tx) => {
  const raw = (await tx.get(ref)).data();
  const rc = (await tx.get(rcus)).data();
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, cls: raw, cus: rc }));
  if (process.argv[3] === 'backup') { res = { backup: true }; return; }
  const CLS = JSON.parse(raw.j);
  if (CLS.some((x) => x && x.d === J.d)) { res = { already: true }; return; }
  if (crypto.createHash('sha256').update(rc.j).digest('hex') !== J.cusSha) throw new Error('handovers changed since the review: stop');
  const CUS = JSON.parse(rc.j), p = CUS.find((x) => x.id === J.pend && x.pend && x.k === 'out' && x.d === J.d);
  if (!p) throw new Error('pending handover not found: stop');
  delete p.pend; p.cu = 'المالك'; p.cts = TS;
  CUS.push({ id: 'i25dec2026hand24', d: J.d, ts: TS, k: 'out', a: J.rest, i: 'توريد للخزنة', u: 'المالك', cu: 'المالك', cts: TS });
  CLS.push({ id: 'i25dec2026cls24', d: J.d, v: 2, c: { cash: J.c }, sys: { cash: J.sys }, df: { cash: J.c - J.sys }, note: J.note, u: 'المالك', ts: TS,
    h: [{ ts: TS, by: 'السيستم (بطلب المالك)', why: 'حفظ الإقفال', ch: { cash: [null, J.c] } }] });
  tx.set(rcus, { j: JSON.stringify(CUS) }, { merge: true });
  tx.set(ref, { j: JSON.stringify(CLS) }, { merge: true });
  tx.set(db.doc('log/cls24dec'), { t: TS, a: 'إقفال يوم ' + J.d + ' (بعدّ المالك) + تأكيد استلام نقدية المحاسبة لنفس اليوم', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  res = { added: 1 };
});
console.log(JSON.stringify(res));
