// One-off (owner thread 2026-12-14): reopen MC-0015's change request that was closed by «تم» without the edit.
// Touches only bookings/<MC-0015>.rq[i] where ts == 2026-12-14T15:54:55.323Z: removes ok/no. Prints codes only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const TS = '2026-12-14T15:54:55.323Z';
const snap = (await db.collection('bookings').where('no', '==', 'MC-0015').get()).docs;
if (snap.length !== 1) { console.log('found', snap.length); process.exit(1); }
const ref = snap[0].ref;
await db.runTransaction(async (tx) => {
  const d = (await tx.get(ref)).data(); const rq = (d.rq || []).map((q) => ({ ...q })); const i = rq.findIndex((q) => q && q.ts === TS);
  if (i < 0) { console.log('request not found'); return; }
  if (!rq[i].ok) { console.log('already open'); return; }
  delete rq[i].ok; delete rq[i].no; tx.update(ref, { rq }); console.log('reopened MC-0015 rq', i, 'of', rq.length);
});
const after = (await ref.get()).data(); console.log('now', (after.rq || []).map((q) => (q.ts === TS ? 'target:' : '') + (q.ok ? 'closed' : 'open')).join(','));
