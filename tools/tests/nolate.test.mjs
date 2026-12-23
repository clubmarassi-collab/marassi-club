// Owner 2026-12-23: a booking is saved only once the server took it. Exact block from index.html with stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const blk = between('const BKC={};', 'function wizWait(w)').replace(/function wizWait\(w\)$/, '');
const mk = (o = {}) => new Function('db', 'window', 'navigator', 'SRV', 'B', 'clean', 'total', 'paid', 'obxMerge', 'meName', blk + '\nreturn {bkCommit,wizNums};')(
  o.db, { __mcNoAuth: o.noAuth }, { onLine: o.onLine !== false }, {}, o.B || [], (x) => JSON.parse(JSON.stringify(x)), () => 100, () => 0,
  (c, d, b, m, s) => ({ ...s, ...m }), () => 'U');
const mem = (docs) => ({ tx: async (f) => f({ get: async (k) => ({ exists: k in docs, data: () => docs[k] }), set: (k, v) => { docs[k] = v; } }) });
test('server answers → booking is on the server before anything is shown as saved', async () => {
  const docs = {}; assert.equal(await mk({ db: mem(docs) }).bkCommit({ id: '1', no: 'MC-1', pays: [{ a: 5 }] }), 'ok');
  assert.equal(docs['bookings/1'].no, 'MC-1'); assert.equal(docs['bookings/1'].pays[0].mt, 'cash');
});
test('offline, signed out, server error or silence → not saved', async () => {
  const x = { id: '1' };
  assert.equal(await mk({ db: mem({}), onLine: false }).bkCommit(x), 'net');
  assert.equal(await mk({ db: mem({}), noAuth: 1 }).bkCommit(x), 'net');
  assert.equal(await mk({ db: { tx: async () => { throw new Error('unavailable'); } } }).bkCommit(x), 'net');
  assert.equal(await mk({ db: { tx: () => new Promise(() => {}) } }).bkCommit(x, 30), 'net');
});
test('edit keeps what another device added meanwhile', async () => {
  const docs = { 'bookings/1': { id: '1', other: 1 } }; await mk({ db: mem(docs) }).bkCommit({ id: '1', gn: 'a' });
  assert.equal(docs['bookings/1'].other, 1); assert.equal(docs['bookings/1'].gn, 'a');
});
test('retry reuses its numbers, but never one another booking took', () => {
  const w = { _nums: { no: 'MC-5', cno: 'C-5', p: ['R-5'] } };
  const a = { id: '1', pays: [{ a: 1 }] }; mk().wizNums(w, a); assert.deepEqual([a.no, a.cno, a.pays[0].no], ['MC-5', 'C-5', 'R-5']);
  const b = { id: '1', pays: [{ a: 1 }] }; mk({ B: [{ id: '2', no: 'MC-5', cno: 'C-5', pays: [{ no: 'R-5' }] }] }).wizNums(w, b);
  assert.deepEqual([b.no, b.cno, b.pays[0].no], [undefined, undefined, undefined]);
});
test('the form never saves on the device when the server did not answer', () => {
  const f = HTML.slice(HTML.indexOf('async function wizSubmit()'), HTML.indexOf('/*DQG3*/'));
  assert.ok(!/w\._sp=1/.test(f)); assert.ok(f.indexOf('bkCommit(x)') < f.indexOf('await put(x)'));
});
