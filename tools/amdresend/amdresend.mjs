// Owner 2026-12-14 «ابعت»: resend one booking's contract + amendment(s) once to the groom, drawn with today's code.
// Sets ONLY bookings/<id>.awQ3 = {k, am, w, ts} in a transaction (backup of that doc first, by the workflow).
// The app (new code only) sends it from the official number to the same verified groom number, once (NTF awq|id|k).
// Prints flags/codes only (public repo). Usage: node amdresend.mjs <backup-out.json> <booking no> <amendment numbers, comma>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const [out, no, ams] = process.argv.slice(2);
const am = String(ams || '').split(',').map(Number).filter((n) => n > 0);
if (!/^(MC|LM)-\d{4}$/.test(no || '') || !am.length) throw new Error('usage: <out> <MC-0000> <1,2>');
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const q = await db.collection('bookings').where('no', '==', no).get();
if (q.size !== 1) throw new Error('booking not found once: ' + q.size);
const ref = q.docs[0].ref;
const k = 'amr' + Date.now().toString(36);
await db.runTransaction(async (tx) => {
  const s = await tx.get(ref); const b = s.data() || {};
  writeFileSync(out, JSON.stringify({ path: ref.path, data: b, at: new Date().toISOString() }));
  if (b.st === 'ملغي') throw new Error('cancelled booking');
  const have = (b.amd || []).map((a) => a && a.n);
  if (!am.every((n) => have.includes(n))) throw new Error('amendment not found');
  tx.update(ref, { awQ3: { k, am, w: 'تصحيح الملحق', ts: new Date().toISOString() } });
});
const b = (await ref.get()).data();
console.log(JSON.stringify({ no: b.no, hall: b.hall, date: b.date, awQ3_k: b.awQ3 && b.awQ3.k, awQ3_am: b.awQ3 && b.awQ3.am, amd_count: (b.amd || []).length }));
