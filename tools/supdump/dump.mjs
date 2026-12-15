// READ-ONLY: reads bookings/* and costs/* and writes them to a local JSON file (encrypted by the workflow before upload).
// No write, update or delete call. Prints counts only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const out = { at: new Date().toISOString(), bookings: {}, costs: {} };
for (const c of ['bookings', 'costs']) { const s = await db.collection(c).get(); s.forEach((d) => { out[c][d.id] = d.data(); }); }
writeFileSync(process.argv[2], JSON.stringify(out));
console.log(JSON.stringify({ bookings: Object.keys(out.bookings).length, costs: Object.keys(out.costs).length }));
