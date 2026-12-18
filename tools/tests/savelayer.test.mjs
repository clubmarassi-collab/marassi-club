// 2026-12-18: every save failed with ReferenceError. The database layer called enc(), but enc was only added by a text
// replacement during the build; the line it looked for had changed, so the build skipped it and published a page without enc.
// enc/dec now live in index.html itself. These tests run the real layer, so a missing name fails here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, line } from './lib.mjs';

const SRC = line('const wrapDoc = d =>') + '\n' + between('const docApi = ref => ({', '\n  });');
const { docApi } = new Function(SRC + '\nreturn { docApi };')();

function fakeRef() {
  const r = { calls: [], stored: undefined };
  r.set = async (...a) => { r.calls.push(['set', ...a]); r.stored = a[0] };
  r.update = async (...a) => { r.calls.push(['update', ...a]) };
  r.get = async () => ({ id: 'x', exists: r.stored !== undefined, data: () => r.stored, metadata: { hasPendingWrites: false, fromCache: false } });
  return r;
}

test('set and update reach the database', async () => {
  const r = fakeRef(), d = docApi(r);
  await d.set({ a: 1, t: 'x' });
  await d.update({ a: 2 });
  assert.deepEqual(r.calls, [['set', { a: 1, t: 'x' }], ['update', { a: 2 }]]);
});

test('set keeps its options (merge)', async () => {
  const r = fakeRef();
  await docApi(r).set({ a: 1 }, { merge: true });
  assert.deepEqual(r.calls, [['set', { a: 1 }, { merge: true }]]);
});

test('lists inside lists are stored in a form the database accepts and read back the same', async () => {
  const r = fakeRef(), d = docApi(r);
  const v = { rows: [[1, 2], [3, [4]]], n: null, o: { k: ['z', { q: [[5]] }] } };
  await d.set(v);
  const nested = x => Array.isArray(x) ? x.some(y => Array.isArray(y) || nested(y)) : !!x && typeof x === 'object' && Object.values(x).some(nested);
  assert.equal(nested(r.stored), false);
  const g = await d.get();
  assert.deepEqual(g.data(), v);
  assert.equal(g.metadata.hasPendingWrites, false);
});

test('empty values are dropped, and a missing document still reads as undefined', async () => {
  const r = fakeRef(), d = docApi(r);
  assert.equal((await d.get()).data(), undefined);
  await d.set({ a: 1, b: undefined });
  assert.deepEqual(Object.keys(r.stored), ['a']);
});
