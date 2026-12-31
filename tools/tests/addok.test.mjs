// ADDOK1 (2026-12-23, MC-0019 «زيادة»): an addition on a booking counts (toast, print, amended contract) only once the server took it, like payments.
// A failed try shows the reason and nothing is printed; a retry of the same form never adds twice, even when the first try did reach the server.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a); assert.ok(i >= 0, a); return HTML.slice(i, HTML.indexOf(b, i)); };
const blk = seg("if(f.id==='addf'){", "\n if(f.id===");
const body = blk.slice("if(f.id==='addf'){".length).replace(/return\}\s*$/, '');
function rig({ commit = ['ok'], srv = [] } = {}) {
  const st = { put: [], prints: [], toasts: [], logs: 0, commits: 0, nos: 0 };
  const ADS = [{ id: 'a_sf', n: 'شو فاير', p: 300 }];
  const b0 = { id: 'b1', no: 'MC-1', date: '2099-01-01', adds: {}, pays: [{ a: 1000, no: 'R-1' }], amd: [] };
  const env = {
    B: [b0], S: { owner: false }, staff: () => true, $: () => ({ set textContent(v) { st.err = v } }), act: () => true, today: () => '2026-12-23', pendOwn: () => false,
    clean: (x) => JSON.parse(JSON.stringify(x)), revRows: (b) => Object.entries(b.adds || {}).map(([k, v]) => [k, '', v.q, v.p]), ADS, MQ: () => ({}),
    total: (b) => 5000 + Object.values(b.adds || {}).reduce((t, v) => t + v.q * v.p, 0), paid: (b) => (b.pays || []).reduce((t, p) => t + p.a, 0), money: String, ntM: String, PAYM: { cash: 'كاش' },
    FormData: class { constructor(f) { this.m = f._v } get(k) { return this.m[k] } entries() { return Object.entries(this.m)[Symbol.iterator]() } },
    srvNo: async () => { if (srv.length && srv.shift() === 'fail') throw new Error('x'); return 300 + ++st.nos }, rcNo: (k, n) => 'R-' + n, CH: ['cash'], meName: () => 'نسمة', P: (b) => b.pays || [],
    bkCommit: async (x) => { st.commits++; const r = commit.shift() || 'ok'; if (r === 'ok' || r === 'late') { env.B[0] = JSON.parse(JSON.stringify(x)) } return r === 'late' ? 'net' : r },
    BKM: {}, BKR: {}, BKERR: '', SVWHY: '', svOld: 'النت ضعيف والسيستم مش بيرد', put: async (x) => { st.put.push(x); env.B[0] = x }, lg: () => st.logs++, closeModal: () => {}, toast: (t) => st.toasts.push(t), openBooking: () => {},
    oncKeep: k => st.held && st.held.k == k ? st.held.v : null, oncHold: (k, v) => { st.held = v ? { k, v } : null; return v }, printA: (b, i) => st.prints.push([b.no, i]), setTimeout: (fn) => fn(),
  };
  const addDone = new Function(...Object.keys(env), seg('/*ADDOK1*/function addDone(', '\nasync function bkCommit') + ';return addDone')(...Object.values(env));
  const h = new Function(...Object.keys(env), 'addDone', PXNOW + 'return async function(f){' + body + '}')(...Object.values(env), addDone);
  const f = { dataset: { id: 'b1' }, _v: { q_0: '6', amount: '0', method: 'cash' }, querySelector: () => ({ disabled: false }) };
  return { st, env, h, f };
}
test('server took it → saved, one toast, one print of the new amendment', async () => {
  const { st, env, h, f } = rig();
  await h(f);
  assert.equal(st.commits, 1); assert.equal(st.put.length, 1); assert.equal(st.prints.length, 1); assert.equal(st.prints[0][1], 0);
  assert.equal(env.B[0].adds.a_sf.q, 6); assert.equal(env.B[0].amd.length, 1); assert.match(st.toasts[0], /اتحفظت على السيستم/);
});
test('server did not answer → nothing shown as saved, nothing printed, reason on the form', async () => {
  const { st, env, h, f } = rig({ commit: ['net'] });
  await h(f);
  assert.equal(st.prints.length, 0); assert.equal(st.toasts.length, 0); assert.equal(st.logs, 0); assert.equal(env.B[0].amd.length, 0); assert.match(st.err, /لسه ما اتأكدناش إن الإضافة اتسجلت/);
});
test('first try reached the server but timed out here → the retry adds nothing twice and just finishes', async () => {
  const { st, env, h, f } = rig({ commit: ['late'] });
  await h(f); assert.equal(st.prints.length, 0);
  await h(f);
  assert.equal(st.commits, 1, 'no second write'); assert.equal(env.B[0].adds.a_sf.q, 6); assert.equal(env.B[0].amd.length, 1); assert.equal(st.prints.length, 1);
});
test('with a payment: the receipt number comes from the server counter and is kept for the retry', async () => {
  const { st, env, h, f } = rig({ commit: ['net', 'ok'] }); f._v.amount = '500';
  await h(f); await h(f);
  assert.equal(st.nos, 1, 'one number only'); assert.equal(env.B[0].pays.filter((p) => p.no === 'R-301').length, 1); assert.equal(st.prints.length, 1);
});
test('no counter → nothing saved', async () => {
  const { st, env, h, f } = rig({ srv: ['fail'] }); f._v.amount = '500';
  await h(f); assert.equal(st.commits, 0); assert.match(st.err, /مفيش إيصال/); assert.equal(env.B[0].pays.length, 1);
});
test('no plain device-first save left in the addition form', () => {
  assert.ok(!/await put\(x\);/.test(blk)); assert.ok(!blk.includes("nextNo('i')"));
});
