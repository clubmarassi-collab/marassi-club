// Owner 2026-12-14 «اه»: resend one day's report to Mahmoud once, in the current (detailed) format.
// Sets ONLY costs/ntf → mrep.rs = {d, id} in a transaction (backup first, by the workflow). The owner PC app sends it with idem mrep|d|id.
// Prints flags only (public repo). Usage: node mrepresend.mjs <backup-out.json> <YYYY-MM-DD>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const [out, d] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) throw new Error('day YYYY-MM-DD needed');
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/ntf');
const id = 'r' + Date.now().toString(36);
await db.runTransaction(async (tx) => {
  const s = await tx.get(ref);
  const raw = (s.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/ntf has no j');
  writeFileSync(out, JSON.stringify({ path: 'costs/ntf', data: s.data(), at: new Date().toISOString() }));
  const N = JSON.parse(raw);
  if (!N.mrep || !(N.mrep.on || N.mrep.on2)) throw new Error('report is off');
  const old = N.mrep.rs; N.mrep = Object.assign({}, N.mrep, { rs2: { d, id, ts: new Date().toISOString() } }); if (old) delete N.mrep.rs; // rs = older code's field; drop it so an un-updated PC can't resend the old picture
  tx.set(ref, { j: JSON.stringify(N) }, { merge: true });
});
const N = JSON.parse((await ref.get()).data().j);
console.log(JSON.stringify({ resend_day: N.mrep.rs2.d, resend_id: N.mrep.rs2.id, old_rs_left: !!N.mrep.rs, report_on: !!(N.mrep.on || N.mrep.on2), already_resent: !!N['mrepr|' + id] }));
