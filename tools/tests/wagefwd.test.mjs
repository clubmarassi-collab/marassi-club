// WAGEFWD1 (waits for the owner): a day wage paid up to 3 days before a wedding is that wedding's wage, not an extra day. Before/after on made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const line = (a) => { const k = HTML.indexOf(a); assert.ok(k > 0, a); return HTML.slice(k, HTML.indexOf('\n', k)) };
const i = HTML.indexOf('function empDayAlloc(e,out){'), j = HTML.indexOf('\n/*EMPOFF1: «مالوش حاجة', i);
const SRC = line('const empOff=') + '\n' + HTML.slice(i, j);
const load = (B, T) => new Function('B', 'today', 'eDue', SRC + ';return empDayAlloc')(B, () => T, (e) => (+e.r || 0) * (+e.c || 1));
const B = [{ id: 'nov', no: 'MC-1', date: '2026-12-20', hall: 'm' }, { id: 'jan', no: 'MC-2', date: '2027-01-02', hall: 'm' }];
const e = { id: 'w', t: 'd', r: 200, c: 1, l: [{ d: '2026-12-20', a: 200, k: 'day' }, { d: '2026-12-31', a: 200, k: 'day' }] };
test('200 paid 31/12 for the 2/1 wedding: not an extra day in December, and the 2/1 wage shows paid once it is held', () => {
  const out = []; const m = load(B, '2026-12-31')(e, out);
  assert.equal(out.reduce((t, o) => t + o.a, 0), 0, 'after: December extras 0 (before: 200)');
  const out2 = []; const m2 = load(B, '2027-01-03')(e, out2);
  assert.equal(m2.jan, 200, 'after the wedding: its wage is paid, nothing owed'); assert.equal(out2.length, 0);
});
test('a payment with no wedding within 3 days after it, and nothing older to cover, is still an extra day', () => {
  const out = []; load(B, '2026-12-31')({ ...e, l: [{ d: '2026-12-20', a: 200, k: 'day' }, { d: '2026-12-25', a: 200, k: 'day' }] }, out);
  assert.equal(out.reduce((t, o) => t + o.a, 0), 200);
});
