// SUPSOLO1: a supplier ordered by the month and counted by use has every month on its own. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const SRC = cut('const forM=', ',mDef=') + ';' + line('const supKind=') + '\nconst supSvc=x=>supKind(x)!="goods";\n' + line('const supBefore=') + '\n' + between('const supMonAll=', 'a.d>c.d?1:0)}};') + '\n' + cut('const supSolo=', '\n/* his other months');
const w = (id, date, amt, T) => ({ b: { id, date }, amt, done: date <= T });
const load = (rows, T) => new Function('supAcc', 'today', 'mNm', 'money', SRC + '\nreturn {supMonAll,supSolo,supMp,supMs,supOpen,supSplit}')(() => rows.map(r => w(...r, T)), () => T, m => m, String);
const ROWS = [['a', '2026-12-03', 4000], ['b', '2026-12-30', 2000], ['c', '2027-01-01', 900], ['d', '2027-01-20', 500]], T = '2027-01-02';
const X = l => ({ kind: 'goods', mode: 'use', nmode: 'month', its: ['gat'], l });
test('December is not carried into January, and no money is lost between them', () => {
  const x = X([{ k: 'p', a: 1000, d: '2026-12-17' }]), f = load(ROWS, T), d = f.supMonAll(x, '2026-12'), j = f.supMonAll(x, '2027-01');
  assert.equal(d.left, 5000); assert.deepEqual([j.bf, j.old, j.now, j.left], [0, 0, 900, 1400]);
  assert.deepEqual(f.supOpen(x).map(z => [z.m, z.v.now]), [['2026-12', 5000], ['2027-01', 900]]); assert.equal(f.supSplit(x), '2026-12 5000 · 2027-01 900');
});
test('a payment made in January for December closes December only', () => {
  const x = X([{ k: 'p', a: 6000, d: '2027-01-02', m: '2026-12' }]), f = load(ROWS, T);
  assert.equal(f.supMonAll(x, '2026-12').left, 0); assert.equal(f.supMonAll(x, '2027-01').pay, 0); assert.deepEqual(f.supOpen(x).map(z => z.m), ['2027-01']);
});
test('every other supplier keeps the carried balance', () => {
  const f = load(ROWS, T);
  for (const x of [{ kind: 'svc', l: [] }, { kind: 'goods', mode: 'use', nmode: 'call', l: [] }, { kind: 'goods', mode: 'buy', nmode: 'month', l: [] }]) { assert.ok(!f.supSolo(x)); assert.equal(f.supMonAll(x, '2027-01').bf, 6000) }
});
