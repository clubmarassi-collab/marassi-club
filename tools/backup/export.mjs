// Read-only full copy of the Firestore database (every collection, every
// document, every subcollection) into one JSON file.
// It only reads: there is no write, update or delete call in this file.
//
// Usage: node export.mjs <out.json>
// Needs GOOGLE_APPLICATION_CREDENTIALS (service account) and a project id in
// GOOGLE_CLOUD_PROJECT / GCLOUD_PROJECT, or FIRESTORE_EMULATOR_HOST for tests.
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp, GeoPoint, DocumentReference } from 'firebase-admin/firestore';

// Firestore types that JSON can't hold are written as tagged objects so a
// later restore can rebuild them exactly.
export function enc(v) {
  if (v === null || typeof v !== 'object') return v;
  if (v instanceof Timestamp) return { __type: 'timestamp', seconds: v.seconds, nanoseconds: v.nanoseconds };
  if (v instanceof GeoPoint) return { __type: 'geopoint', latitude: v.latitude, longitude: v.longitude };
  if (v instanceof DocumentReference) return { __type: 'ref', path: v.path };
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) return { __type: 'bytes', base64: Buffer.from(v).toString('base64') };
  if (Array.isArray(v)) return v.map(enc);
  const o = {};
  for (const [k, x] of Object.entries(v)) o[k] = enc(x);
  return o;
}

async function walk(colRef, docs, counts) {
  const snap = await colRef.get();
  const top = colRef.path.split('/')[0];
  for (const d of snap.docs) {
    docs[d.ref.path] = enc(d.data());
    counts[top] = (counts[top] || 0) + 1;
  }
  // Documents can have subcollections even when the parent document itself
  // is missing, so list them from every document reference.
  const refs = await colRef.listDocuments();
  for (const r of refs) {
    for (const sub of await r.listCollections()) await walk(sub, docs, counts);
  }
}

export async function exportAll(db) {
  const docs = {};
  const counts = {};
  const cols = await db.listCollections();
  for (const c of cols) await walk(c, docs, counts);
  return {
    v: 1,
    format: 'marassi-server-backup-1',
    at: new Date().toISOString(),
    counts: { docs: Object.keys(docs).length, collections: counts },
    docs,
  };
}

async function main() {
  const out = process.argv[2];
  if (!out) { console.error('usage: node export.mjs <out.json>'); process.exit(2); }
  const projectId = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCLOUD_PROJECT;
  initializeApp(process.env.FIRESTORE_EMULATOR_HOST ? { projectId } : { credential: applicationDefault(), projectId });
  const db = getFirestore();
  let res;
  try {
    res = await exportAll(db);
  } catch (e) {
    const msg = String(e && e.message || e);
    if (/PERMISSION_DENIED|permission/i.test(msg)) {
      console.error('::error::The service account in FIREBASE_SERVICE_ACCOUNT is not allowed to read Firestore data. Give it the "Cloud Datastore Viewer" role in Google Cloud IAM, then run this again.');
    }
    throw e;
  }
  if (!res.counts.collections.bookings) {
    console.error('::error::Backup has no bookings: refusing to call this a good backup.');
    process.exit(1);
  }
  writeFileSync(out, JSON.stringify(res));
  console.log(JSON.stringify(res.counts));
}

if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  main().catch(e => { console.error(e); process.exit(1); });
}
