import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp, GeoPoint } from 'firebase-admin/firestore';
import { exportAll } from '../export.mjs';

process.env.FIRESTORE_EMULATOR_HOST ||= '127.0.0.1:8080';
const projectId = 'demo-marassi';
initializeApp({ projectId });
const db = getFirestore();

async function clear() {
  await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${projectId}/databases/(default)/documents`, { method: 'DELETE' });
}

test('copies every collection, subcollection and type', async () => {
  await clear();
  await db.doc('bookings/MC-0001').set({ n: 'أحمد', v: 'marassi', d: '2026-12-12', pays: [{ a: 1000, r: 'R-00001' }], nest: { _na_: [1, 2] } });
  await db.doc('bookings/LM-0002').set({ n: 'سارة', v: 'lamour', at: Timestamp.fromMillis(1765400000000), loc: new GeoPoint(31.2, 29.9) });
  await db.doc('costs/ntf').set({ on: true });
  await db.doc('allow/staff@example.com').set({ role: 'book' });
  await db.doc('hb/_walease').set({ dev: 'd1' });
  await db.doc('bookings/MC-0001/notes/n1').set({ t: 'sub' });
  await db.doc('ghost/missing/kids/k1').set({ t: 'parent has no document' });

  const r = await exportAll(db);
  assert.equal(r.format, 'marassi-server-backup-1');
  assert.deepEqual(Object.keys(r.docs).sort(), [
    'allow/staff@example.com', 'bookings/LM-0002', 'bookings/MC-0001', 'bookings/MC-0001/notes/n1',
    'costs/ntf', 'ghost/missing/kids/k1', 'hb/_walease',
  ]);
  assert.equal(r.counts.docs, 7);
  assert.equal(r.counts.collections.bookings, 3);
  assert.deepEqual(r.docs['bookings/MC-0001'].pays, [{ a: 1000, r: 'R-00001' }]);
  assert.equal(r.docs['bookings/MC-0001'].n, 'أحمد');
  assert.deepEqual(r.docs['bookings/LM-0002'].at, { __type: 'timestamp', seconds: 1765400000, nanoseconds: 0 });
  assert.deepEqual(r.docs['bookings/LM-0002'].loc, { __type: 'geopoint', latitude: 31.2, longitude: 29.9 });
});

test('leaves the database exactly as it was', async () => {
  await clear();
  await db.doc('bookings/MC-0001').set({ n: 'x', paid: 500 });
  const before = (await db.doc('bookings/MC-0001').get()).updateTime;
  await exportAll(db);
  const after = await db.doc('bookings/MC-0001').get();
  assert.deepEqual(after.data(), { n: 'x', paid: 500 });
  assert.ok(after.updateTime.isEqual(before));
  assert.equal((await db.listCollections()).length, 1);
});

test('export.mjs has no write calls in it', () => {
  const src = readFileSync(new URL('../export.mjs', import.meta.url), 'utf8');
  for (const w of ['.set(', '.update(', '.delete(', '.add(', 'batch(', 'runTransaction', 'recursiveDelete', 'bulkWriter', '.create(']) {
    assert.ok(!src.includes(w), 'found ' + w);
  }
});
