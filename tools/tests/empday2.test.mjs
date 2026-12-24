// EMPDAY2: a day wage paid with no wedding chosen goes first to the wedding on its own date, then oldest-first. Before/after on sample data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const i = HTML.indexOf('function empDayAlloc(e,out){'), j = HTML.indexOf('\nconst empDayLeft', i);
const k = HTML.indexOf('const empOff='), src = PXNOW + '\n' + HTML.slice(k, HTML.indexOf('\n', k)) + '\n' + HTML.slice(i, j);
const alloc = (B, e) => new Function('B', 'today', src + ';return empDayAlloc')(B, () => '2026-12-24')(e);
const W = [{ id: 'd10', no: 'MC-0010', date: '2026-12-10', hall: 'm' }, { id: 'd10l', no: 'LM-0003', date: '2026-12-10', hall: 'l' }, { id: 'd23', no: 'MC-0018', date: '2026-12-23', hall: 'm' }];
const D10 = m => ('d10' in m ? m.d10 : m.d10l); // the counted Dec 10 day (one of the two halls)
const shoury = l => ({ t: 'd', r: 200, c: 1, l });
test('his Dec 23 payment (no wedding chosen) is counted for Dec 23, not for an older open day', () => {
  const m = alloc(W, shoury([{ d: '2026-12-23', a: 200, k: 'day' }]));
  assert.equal(m.d23, 200); assert.equal(D10(m), 0);
  assert.equal(['d10', 'd10l'].filter(k => k in m).length, 1, 'two weddings on one day count once for a worker of both halls');
});
test('a payment on a day with no wedding still goes to the oldest day owed', () => {
  const m = alloc(W, shoury([{ d: '2026-12-15', a: 200, k: 'day' }]));
  assert.equal(D10(m), 200); assert.equal(m.d23, 0);
});
test('a payment bigger than its own day spills to the oldest open day', () => {
  const m = alloc(W, shoury([{ d: '2026-12-23', a: 400, k: 'day' }]));
  assert.equal(m.d23, 200); assert.equal(D10(m), 200);
});
test('a payment linked to a wedding stays on it', () => {
  const m = alloc(W, shoury([{ d: '2026-12-23', a: 200, k: 'day', bid: 'd10l' }]));
  assert.equal(D10(m), 200, 'the other hall the same day maps to the counted day'); assert.equal(m.d23, 0);
});
