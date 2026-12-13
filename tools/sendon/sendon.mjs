// Owner's switch «📲 الإرسال الأوتوماتيك» → «شغّل», done from the server (owner asked 2026-12-13 «شغّل على طول الإرسال»).
// Same change the Settings button makes: costs/ntf {j: JSON} → sendOff=false, plus the same log line.
// Writes ONLY that one field, in a transaction (no PC's change is lost). Prints counts and flags only — never names, phones or amounts (public repo).
// Usage: node sendon.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/ntf');
const out = process.argv[2];
let before = null, after = null;
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref);
  const raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/ntf has no j');
  writeFileSync(out, JSON.stringify({ path: 'costs/ntf', data: d.data(), at: new Date().toISOString() }));
  const N = JSON.parse(raw);
  before = !!N.sendOff;
  N.sendOff = false;
  after = !!N.sendOff;
  tx.set(ref, { j: JSON.stringify(N) }, { merge: true });
});
const N = JSON.parse((await ref.get()).data().j);
const cnt = (p) => Object.keys(N).filter((k) => k.startsWith(p)).length;
if (before) await db.collection('log').doc('sendon_' + Date.now()).set({ t: new Date().toISOString(), a: '▶️ المالك شغّل الإرسال الأوتوماتيك', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server', n: { k: 'wa', ti: '▶️ الإرسال الأوتوماتيك اشتغل', bd: 'بطلب المالك' } });
console.log(JSON.stringify({ sendOff_before: before, sendOff_now: !!N.sendOff, official_switch_on: !!(N.waApi && N.waApi.on), groom_no_number_flags: cnt('awno|'), groom_unverified_flags: cnt('awuv|'), supplier_unverified_flags: cnt('supuv|'), api_gave_up: cnt('apif|') }));
