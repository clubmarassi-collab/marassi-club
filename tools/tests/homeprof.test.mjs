// HOMEPROF1 (owner 24/12: «مصاريف البيت طبعا هتتخصم من الربح»): the brain's monthly profit counts «البيت» like the Expenses screen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a); const j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j); };
test('pl() keeps home costs inside general expenses and the net', () => {
  const src = cut('function pl(ym){', 'let MC=null;');
  const EXG = [{ d: '2026-12-10', a: 1800, cat: 'البيت' }, { d: '2026-12-05', a: 7000, cat: 'صيانة' }, { d: '2026-12-06', a: 500, cat: 'البيت', bid: 'x' }];
  const auditSummary = () => ({ mb: [], rv: 100000, ck: 0, oi: 0, dd: 30000, sal: 20000, gx: 8800, el: 1000, fx: 2000, smf: 0, byCat: {} });
  const f = new Function('auditSummary', '_ex', PXNOW + src + ';return {pl,gxCats}');
  const { pl, gxCats } = f(auditSummary, () => EXG);
  const r = pl('2026-12');
  assert.equal(r.gx, 8800); assert.equal(r.home, 1800);
  assert.equal(r.net, 100000 - 30000 - 20000 - 8800 - 1000 - 2000, 'same net as the Expenses screen (rv+ck+oi-dd-sal-gx-el-fx-smf)');
  const c = gxCats('2026-12'); assert.equal(c['البيت'], 1800); assert.equal(c['صيانة'], 7000);
  assert.equal(Object.values(c).reduce((a, v) => a + v, 0), r.gx, 'the breakdown adds up to general expenses');
});
test('no profit figure leaves «البيت» out any more, and the P&L note says it is deducted', () => {
  assert.ok(!/gx\|\|0\)-home/.test(HTML));
  assert.ok(!/مش داخلة في مكسب القاعات/.test(HTML));
  assert.match(cut('function drMonth(r){', 'const drB='), /ومخصومة من الصافي/);
  assert.ok(!/o\.cat!='البيت'/.test(cut('function dayCost(d){', 'function renov(')));
});
