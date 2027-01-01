// FIXFROM1: the amount of a monthly item changes from a chosen month. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const SRC = cut('/*PXLOCK1-BEGIN', '/*PXLOCK1-END*/') + cut('const ymPrev=', '\n') + '\n' + cut('const fixA=', '\n');
function rig(x, day = '2027-01-02') {
  const FIX = [x], AUDRAW = { fix: 'j' + JSON.stringify([x]) }, saved = []; let n = 0;
  const f = new Function('CFG', 'HALLS', 'B', 'AUDRAW', 'FIX', 'today', 'uid', 'db', 'dbw', SRC + ';return {fixA,fixLeft,fixE,fixSet,pxNote,hist:()=>PXH}')({}, { m: { p: 1 }, l: { p: 1 } }, [], AUDRAW, FIX, () => day, () => 'u' + ++n, {}, async (c, k, v) => { saved.push(JSON.parse(v.j)) });
  return { f, saved, set: (a, ym) => { const r = f.fixSet(x, a, ym); f.pxNote('fix', FIX); return r }, at: ms => ms.map(m => f.fixA(x, m)) };
}
const rent = o => ({ id: 'r', n: 'إيجار تجربة', a: 900, k: 'exp', l: [], ...o });
const MS = ['2026-11', '2026-12', '2027-01', '2027-02', '2027-06'];
test('from this month: earlier months and payments stay', () => {
  const x = rent({ l: [{ d: '2026-12-05', m: '2026-12', a: 900 }] }), g = rig(x), l = JSON.stringify(x.l);
  assert.equal(g.set(1000, '2027-01'), true); assert.deepEqual(g.at(MS), [900, 900, 1000, 1000, 1000]); assert.equal(JSON.stringify(x.l), l);
  assert.equal(g.f.fixLeft(x, '2026-12'), 0); assert.equal(g.f.fixE('2027-01'), 1000); assert.equal(g.saved.at(-1).length, 1);
});
test('from a coming month, then from a past one, then corrected twice in one month', () => {
  const g = rig(rent()); g.set(1000, '2027-02'); assert.deepEqual(g.at(MS), [900, 900, 900, 1000, 1000]);
  g.set(950, '2026-12'); assert.deepEqual(g.at(MS), [900, 950, 950, 950, 950]);
  g.set(1000, '2027-01'); g.set(1100, '2027-01'); assert.deepEqual(g.at(MS), [900, 950, 1100, 1100, 1100]);
});
test('same amount as today but from an earlier month', () => { const g = rig(rent()); g.set(1000, '2027-01'); g.set(1000, '2026-12'); assert.deepEqual(g.at(MS), [900, 1000, 1000, 1000, 1000]) });
test('an item with no amount gets one: earlier months still owe nothing', () => { const g = rig(rent({ a: 0 })); g.set(500, '2027-01'); assert.deepEqual(g.at(MS), [0, 0, 500, 500, 500]) });
test('nothing changed: nothing recorded, and a planned change stays', () => { const g = rig(rent()); g.set(1000, '2027-03'); const k = g.f.hist().length; assert.equal(g.set(900, '2027-01'), false); assert.equal(g.f.hist().length, k); assert.deepEqual(g.at(['2027-02', '2027-03']), [900, 1000]) });
test('the month field is for the owner; a hidden item\'s amount is not written in the log', () => {
  assert.match(HTML, /\$\{S\.owner&&i!=null\?`<label class="f">المبلغ ده يبدأ من شهر/); assert.match(HTML, /accFix\(FIX\[\+ix\]\)\?said:'تعديل بند '\+n/);
});
