// STOCKDUP1 (30/12/2026): the "order more" line of the audit took today's weddings off twice (the balance already has them off).
// Runs the app's own lines. Invented figures only.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML } from './lib.mjs';
const a = HTML.indexOf(" ITK.filter(k=>SUP.some(x=>supKind(x)=='goods'"), z = HTML.indexOf('}}}});', a) + 6, src = HTML.slice(a, z);
const T = '2026-12-30', addD = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
function run(bought, W, CFG = {}) { // W: [date, cans]; the balance is worked out as stock() does it: today and before are off
  const out = [], act = W.map(([date, can]) => ({ date, can })), bal = bought - act.filter(b => b.date <= T).reduce((s, b) => s + b.can, 0);
  new Function('ITK', 'SUP', 'supKind', 'stock', 'add', 'ITN', 'pkt', 'CFG', 'act', 'T', 'addD', 'needOf', src)(['can'], [{ its: ['can'] }], () => 'goods', () => ({ bal }), (lv, ar, t, d) => out.push(lv + '|' + t + '|' + d), { can: 'cans' }, (k, q) => '<' + q + '>', CFG, act, T, addD, b => ({ can: b.can }));
  return out;
}
test("today's weddings are not taken off a second time", () => {
  assert.ok(a > 0 && z > a);
  // 1,800 bought, 700 go today: 1,100 left for 900 on 1/1 and 150 on 2/1; the first short wedding is 3/1
  const o = run(1800, [['2026-12-30', 700], ['2027-01-01', 900], ['2027-01-02', 150], ['2027-01-03', 300]]);
  assert.equal(o.length, 1); assert.match(o[0], /<1100> .*فرح يوم 2027-01-03 .*اشتري <250>/); assert.match(o[0], /^warn\|cans: اطلبه النهارده/);
});
test('enough for what is coming: no line at all', () => assert.deepEqual(run(1800, [['2026-12-30', 700], ['2027-01-01', 900]]), []));
test('a real shortage tomorrow is still said, and a negative balance too', () => {
  assert.match(run(500, [['2026-12-30', 400], ['2026-12-31', 300]])[0], /كان لازم يتطلب من يوم 2026-12-27.*فرح يوم 2026-12-31 .*اشتري <200>/);
  assert.match(run(100, [['2026-12-30', 400]])[0], /بالسالب/);
});
