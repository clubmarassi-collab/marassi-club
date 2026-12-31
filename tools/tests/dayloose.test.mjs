// DAYLOOSE1 31/12/2026: the 200 mic of the DJ was paid the same day from the supplier's account (no wedding on the entry) and the accounts check still said «unpaid».
import test from 'node:test';
import assert from 'node:assert/strict';
import { between } from './lib.mjs';
const run = (l, W, today = '2026-12-31', extra = {}) => {
  const s = { id: 's', pay: 'acct', dayIts: ['kk'], l, ...extra };
  const rows = W.flatMap(b => [{ b, key: 'kk', amt: b.due ?? 200 }, { b, key: 'dj', amt: 700 }]);
  const f = new Function('partRows', 'today', between('const isDay=', 'return b.id in m?m[b.id]:own};') + ';return dayPaid')(() => rows, () => today);
  return W.map(b => f(s, b));
};
const A = { id: 'a', date: '2026-12-26' }, A2 = { id: 'b', date: '2026-12-26' }, C = { id: 'c', date: '2026-12-28' };
const p = (o) => ({ k: 'p', d: '2026-12-26', a: 200, ...o });
test('same day, same amount, no wedding on it: the wedding is paid', () => assert.deepEqual(run([p()], [A, C]), [200, 0]));
test('another day, another amount, a loan, an opening payment or a due never count', () => {
  for (const e of [p({ d: '2026-12-25' }), p({ d: '2026-12-27' }), p({ a: 3000 }), p({ a: 150 }), p({ ln: 1 }), p({ ob: 1 }), p({ k: 'b' })]) assert.deepEqual(run([e], [A]), [0]);
});
test('one payment covers one wedding; two cover two', () => {
  assert.deepEqual(run([p()], [A, A2]), [200, 0]);
  assert.deepEqual(run([p(), p()], [A, A2]), [200, 200]);
  assert.deepEqual(run([p({ bid: 'a' }), p()], [A, A2]), [200, 200]);
});
test('a payment tied to its wedding is not counted twice', () => {
  assert.deepEqual(run([p({ bid: 'a' })], [A]), [200]);
  assert.deepEqual(run([p({ bid: 'a' }), p()], [A]), [200]);
});
test('part tied, the rest entered loose the same day', () => assert.deepEqual(run([p({ bid: 'a', a: 50 }), p({ a: 150 })], [A]), [200]));
test('a supplier settled fully on the wedding day keeps the old rule', () => assert.deepEqual(run([p({ a: 900, d: '2026-12-27' })], [A], '2026-12-31', { pay: 'day' }), [900]));
