// Owner 24/12/2026: the suppliers screen must show the whole month: due, paid, what is left.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, line, HTML } from './lib.mjs';
const src = between('const supMonAll=', 'a.d>c.d?1:0)}};');
const before = line('const supBefore=');
const mk = (rows) => new Function('supAcc', before + '\n' + src + '\nreturn supMonAll')(() => rows);
const w = (id, date, amt, done) => ({ b: { id, date }, amt, done });
test('whole month: weddings held + coming, paid, left', () => {
  const rows = [w('a', '2026-12-02', 700, true), w('b', '2026-12-18', 700, true), w('b', '2026-12-18', 200, true), w('c', '2026-12-30', 700, false), w('d', '2027-01-02', 700, false)];
  const x = { l: [{ k: 'b', a: 2300, d: '2026-11-30' }, { k: 'p', a: 2300, d: '2026-12-05' }, { k: 'p', a: 1000, d: '2026-12-12' }, { k: 'p', ln: 1, a: 3000, d: '2026-12-13' }] };
  const v = mk(rows)(x, '2026-12');
  assert.deepEqual(v.ps.map(e => e.a), [2300, 1000]); delete v.ps;
  assert.deepEqual(v, { bf: 2300, don: 1600, soon: 700, all: 2300, buy: 0, pay: 3300, old: 2300, now: 600, left: 1300, n: 3, ns: 1 });
  assert.equal(mk(rows)(x, '2027-01').bf, 1300); // next month starts from what December leaves
});
test('a supplier paid by use: purchases are not counted twice', () => {
  const v = mk([w('a', '2026-12-02', 500, true)])({ mode: 'use', l: [{ k: 'b', a: 900, d: '2026-11-02' }, { k: 'b', a: 900, d: '2026-12-02' }] }, '2026-12');
  assert.equal(v.left, 500); assert.equal(v.buy, 0);
});
test('payments that do not cover the old balance are not split', () => {
  const v = mk([])({ l: [{ k: 'b', a: 5000, d: '2026-11-30' }, { k: 'p', a: 1000, d: '2026-12-05' }] }, '2026-12');
  assert.equal(v.old, 0); assert.equal(v.left, 4000);
});
test('statement: each payment says which account it closed', () => {
  const f = new Function(line('const supPayFor=') + '\nreturn supPayFor')();
  assert.deepEqual(f([{ a: 2000 }, { a: 1000 }, { a: 500 }], 2300).map(z => [z.old, z.cur]), [[2000, 0], [300, 700], [0, 500]]);
});
test('every supplier card shows the month box', () => assert.ok(HTML.includes('${supMonBox(x,mo)}')));
test('all-suppliers table: rows add up to the total, idle suppliers are listed apart', () => {
  const acc = { a: [w('1', '2026-12-02', 700, true), w('2', '2026-12-30', 700, false)], b: [w('1', '2026-12-02', 100, true)], c: [] };
  const SUP = [{ id: 'a', n: 'A', l: [{ k: 'b', a: 300, d: '2026-11-30' }, { k: 'p', a: 800, d: '2026-12-05' }] }, { id: 'b', n: 'B', l: [{ k: 'b', a: 5000, d: '2026-11-30' }, { k: 'p', a: 50, d: '2026-12-05' }] }, { id: 'c', n: 'C' }];
  const f = new Function('SUP', 'supAcc', before + '\n' + src + '\n' + between('const supMonTab=', 'none:L.filter(z=>!on(z)).map(z=>z.n)}};') + '\nreturn supMonTab')(SUP, x => acc[x.id]);
  const { R, T, none } = f('2026-12');
  assert.deepEqual(R.map(z => [z.n, z.ob, z.due, z.paid, z.old, z.left]), [['B', 5000, 100, 50, 0, 5050], ['A', 0, 1400, 500, 300, 900]]);
  assert.deepEqual(T, { ob: 5000, due: 1500, paid: 550, old: 300, left: 5950 });
  assert.equal(T.ob + T.due - T.paid, T.left); assert.deepEqual(none, ['C']);
});
