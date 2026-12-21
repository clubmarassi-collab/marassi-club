// owner 2026-12-21: Shukri got «100 شو فاير (15000 ج)» for Lamour 20/12 (typed by mistake, removed 15 min later),
// and the correction was marked «اتبعت» but never went (same message id as a message of 19/12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, line, between } from './lib.mjs';

const fmtq = n => Number.isInteger(+n) ? String(+n) : (+n).toFixed(1);
const money = n => Math.round(+n || 0).toLocaleString('en-US') + ' ج';
const code = [line('const smKey='), line('const smDay='), between('function supHash(', '\nfunction monTotals(').slice(0, -'\nfunction monTotals('.length),
  between('function supOdd(', '\nasync function supHoldNote(').slice(0, -'\nasync function supHoldNote('.length)].join('\n');
const { supOdd, supHash } = new Function('fmtq', 'money', code + '\nreturn {supOdd,supHash};')(fmtq, money);

const R = (d, h, it) => ({ d, h, it });
const sent = [ // what Shukri had before 19:41 on 20/12 (real rows)
  R('2026-12-18', 'Marassi Club', [['شو فاير', 6, 150], ['بيروتك', 3, 250], ['مروحة', 1, 250]]),
  R('2026-12-19', 'Marassi Club', [['شو فاير', 6, 150]]),
  R('2026-12-24', 'Lamour', [['شو فاير', 4, 150], ['بيروتك', 2, 250], ['مروحة', 1, 250]]),
  R('2026-12-25', 'Marassi Club', [['شو فاير', 4, 150], ['بيروتك', 2, 200], ['مروحة', 1, 250]]),
  R('2026-12-30', 'Lamour', [['شو فاير', 4, 150]]),
];
const sp = { n: 'شكري', mprice: 1 };
const prev = { rows: sent, h: 'x' };

test('the 19:41 mistake (100 show fire, Lamour, same night) is held for the owner', () => {
  const now = sent.slice(0, 2).concat([R('2026-12-20', 'Lamour', [['شو فاير', 100, 150]])], sent.slice(2));
  const why = supOdd(sp, now, prev, '2026-12-20');
  assert.ok(why.some(w => /100 شو فاير/.test(w)), why.join(' | '));
  assert.ok(why.some(w => /فرح النهارده/.test(w)));
  assert.ok(why.some(w => /15,000/.test(w)));
});
test('a normal change (4 → 6 show fire on a coming wedding) still goes by itself', () => {
  const now = sent.slice(0, 4).concat([R('2026-12-30', 'Lamour', [['شو فاير', 6, 150]])]);
  assert.deepEqual(supOdd(sp, now, prev, '2026-12-21'), []);
});
test('a normal new wedding goes by itself; a cancellation is never held', () => {
  assert.deepEqual(supOdd(sp, sent.concat([R('2026-12-31', 'Marassi Club', [['شو فاير', 6, 150], ['مروحة', 1, 250]])]), prev, '2026-12-21'), []);
  assert.deepEqual(supOdd(sp, sent.slice(0, 4), prev, '2026-12-21'), []);
});
test('the first order of a month (nothing sent before) is not held', () => {
  assert.deepEqual(supOdd(sp, sent, null, '2026-12-21'), []);
});
test('why the correction never went: going back to an earlier state gave the same fingerprint as a message of the day before', () => {
  const T = '2026-12-20';
  assert.equal(supHash(sent, T), supHash(sent.slice(2), T)); // 18/19 are past → only coming days count
  // so the id must carry the send counter, and the counter must move on every send
  assert.match(HTML, /id0=\('mon\|'\+sp\.id\+'\|'\+ym\+'\|'\+hh\+'-n'\+sn\)/);
  assert.match(HTML, /NTF\['monn\|'\+key\]=sn\+1/);
});
test('a held order is checked before any id is made or anything is posted', () => {
  const i = HTML.indexOf("const odd=supOdd(sp,rows,prev,T)"), j = HTML.indexOf("tp=supTplFor(sp,ym,rows,prev,T)");
  assert.ok(i > 0 && j > i);
  assert.match(HTML.slice(i, j), /NTF\['supok\|'\+key\]!==hh\)\{[^}]*continue\}/);
});
