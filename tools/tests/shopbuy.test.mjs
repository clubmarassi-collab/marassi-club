// SHOPBUY1: plates/forks bought for cash from any shop: one expense entry adds stock and records the cash, no supplier balance.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a); const j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j); };
test('the expense form: plates and forks quick buttons open a count, the count fills the amount from the settings price', () => {
  assert.match(HTML, /\['🍽️','أطباق بلاستيك','مشتريات للقاعة','plate'\],\['🍴','شوك','مشتريات للقاعة','fork'\]/);
  const m = cut('function expModal(q){', '\nfunction fixModal'); assert.match(m, /class="stkq" hidden/); assert.match(m, /name="sq"/); assert.match(m, /name="it"/);
  assert.ok(!/name="pq"/.test(HTML), 'the old plates count that saved nothing is gone');
});
test('saving: one entry carries the stock count; a count is required; never tied to one wedding', () => {
  const sv = cut("case 'expf':{", "case 'fixf':");
  assert.match(sv, /o\.it=it;o\.q=sq;o\.stk=1;delete o\.bid;delete o\.ref/); assert.match(sv, /اكتب العدد اللي دخل المخزن/);
});
test('stock counts shop buys; the cash is a normal expense; profit counts it once (through the weddings)', () => {
  const env = cut('const bought=it=>', 'const usedQ=');
  const EXG = [{ d: '2026-12-23', stk: 1, it: 'plate', q: 1000, a: 750 }, { d: '2026-12-01', cat: 'منظفات', a: 100 }];
  const SUP = [{ l: [{ k: 'b', it: 'plate', q: 500, d: '2026-12-02', a: 375 }] }];
  const f = new Function('SUP', 'EXG', 'ADJ', env + ';return {bought,stockStart}')(SUP, EXG, []);
  assert.equal(f.bought('plate'), 1500); assert.equal(f.stockStart('plate'), '2026-12-02');
  const g = cut('const stkC=', '\nconst elcM=');
  const gx = (owned) => new Function('EXG', 'inM', 'CFG', g + ';return gexM')(EXG, (d, ym) => String(d).slice(0, 7) == ym, { platesOwned: owned })('2026-12');
  assert.equal(gx(400), 100, 'plates are costed on the weddings that use them, so not again in general expenses');
  assert.equal(gx(0), 850, 'with no reusable-plate count set, weddings count no plates, so the buy stays in general expenses');
});
test('owner edit changes the count and the money on the same entry; the list says it went to stock', () => {
  assert.match(HTML, /const OED_F=\[[^\]]*'q'\]/);
  assert.match(cut('async function oedSave(f){', 'const ch=OED_F'), /if\(k=='exg'&&o\.stk&&fd\.has\('q'\)\)/);
  assert.match(HTML, /📦 دخل المخزن/);
});
