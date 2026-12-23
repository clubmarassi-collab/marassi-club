// Owner 2026-12-23: a booking is saved only once the server took it. Exact block from index.html with stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const blk = between('const BKC={};', 'function wizWait(w)').replace(/function wizWait\(w\)$/, '');
const mk = (o = {}) => new Function('db', 'window', 'navigator', 'SRV', 'B', 'clean', 'total', 'paid', 'obxMerge', 'meName', 'tmo', 'OBXR', 'obxRestTry', 'awDiag', blk + '\nreturn {bkCommit,wizNums};')(
  o.db, { __mcNoAuth: o.noAuth }, { onLine: o.onLine !== false }, {}, o.B || [], (x) => JSON.parse(JSON.stringify(x)), () => 100, () => 0,
  (c, d, b, m, s) => ({ ...s, ...m }), () => 'U', (p) => p, {}, async () => !!o.rest, () => {});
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
test('refused by the server is not called weak internet; the second road can still save it', async () => {
  const bad = { tx: async () => { throw Object.assign(new Error('Nested arrays are not supported'), { code: 'invalid-argument' }); } };
  assert.equal(await mk({ db: bad }).bkCommit({ id: '1' }), 'err');
  assert.equal(await mk({ db: bad, rest: 1 }).bkCommit({ id: '1' }), 'ok');
});
test('an edited booking (list inside a list in its history) is accepted by the real transaction shim', async () => {
  // Firestore refuses a list directly inside a list; the page must wrap it on every road, transactions included
  const nested = (v, inA) => Array.isArray(v) ? (inA || v.some((x) => nested(x, true))) : !!v && typeof v === 'object' && Object.values(v).some((x) => nested(x, false));
  const shim = between('const enc = v =>', 'function dbShim(fs) {').replace(/function dbShim\(fs\) \{$/, '') + between('function dbShim(fs) {', '\n  }\n');
  const docs = {}; const fs = { doc: (p) => p, collection: () => ({}), runTransaction: async (f) => f({ get: async (p) => ({ id: p, exists: p in docs, data: () => docs[p] }),
    set: (p, v) => { if (nested(v, false)) throw Object.assign(new Error('Nested arrays are not supported'), { code: 'invalid-argument' }); docs[p] = v; } }) };
  const db = new Function('window', shim + '\nreturn dbShim;')({})(fs);
  const x = { id: '1', no: 'MC-1', amd: [{ n: 1, add: [['a', 1, 2, 2]], meta: [['d', 'x', 'y']] }] };
  assert.equal(await mk({ db }).bkCommit(x), 'ok'); assert.equal(await mk({ db }).bkCommit({ ...x, gn: 'z' }), 'ok');
  assert.ok(docs['bookings/1'].amd[0].add[0]._na_); assert.equal(docs['bookings/1'].gn, 'z');
});
