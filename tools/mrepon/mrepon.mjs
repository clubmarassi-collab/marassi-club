// Owner's «📊 تقرير اليوم لمحمود» → «شغّل», done from the server (owner asked 2026-12-13 «شغله» after Meta approved marassi_daily_report).
// Same change the Settings button makes: costs/ntf {j: JSON} → mrep.on=1, mrep.from=today (Cairo), so the first report is today's closing.
// Writes ONLY the mrep field, in a transaction. No log line (the report is private to the owner; staff can read the log).
// Prints flags only — never names, phones or amounts (public repo).
// Usage: node mrepon.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/ntf');
const out = process.argv[2];
const mode = process.argv[3] || 'on'; // on | off | on2 (on2 = the guarded switch only the fixed code reads; on/off = old switch)
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
let before = null;
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref);
  const raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/ntf has no j');
  writeFileSync(out, JSON.stringify({ path: 'costs/ntf', data: d.data(), at: new Date().toISOString() }));
  const N = JSON.parse(raw);
  before = !!(N.mrep && N.mrep.on);
  if (mode === 'pdf1' || mode === 'pdf0') N.mrep = Object.assign({}, N.mrep || {}, { pdf: mode === 'pdf1' ? 1 : 0, ts: new Date().toISOString() }); // PDF instead of picture (only after Meta approved marassi_daily_report_pdf)
  else if (mode === 'off') N.mrep = Object.assign({}, N.mrep || {}, { on: 0, on2: 0, ts: new Date().toISOString() });
  else if (mode === 'on2') N.mrep = Object.assign({}, N.mrep || {}, { on: 0, on2: 1, ts: new Date().toISOString(), from: today });
  else N.mrep = Object.assign({}, N.mrep || {}, { on: 1, ts: new Date().toISOString() }, before ? {} : { from: today });
  tx.set(ref, { j: JSON.stringify(N) }, { merge: true });
});
const N = JSON.parse((await ref.get()).data().j);
console.log(JSON.stringify({ report_on_before: before, report_on_now: !!(N.mrep && N.mrep.on), guarded_on_now: !!(N.mrep && N.mrep.on2), mode, pdf_on: !!(N.mrep && N.mrep.pdf), from: N.mrep && N.mrep.from, custom_number_set: !!(N.mrep && N.mrep.to), official_switch_on: !!(N.waApi && N.waApi.on), reports_sent: Object.keys(N).filter((k) => k.startsWith('mrep|')).length }));
