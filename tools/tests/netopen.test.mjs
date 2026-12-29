// NETOPEN1 (owner 29/12/2026): a line of the month's net opens to its entries. The sums are checked on the page itself in tools/coldopen/moneygate.mjs. Invented data only.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML, line } from './lib.mjs';
const { fxL } = new Function([line('const fixA=').replace('const fixA=', 'const pxD=(k,d,v)=>v,FIX=[];const fixA='), line('const fxL=')].join('\n') + '\nreturn {fxL}')();
test('a monthly line shows its payments, and what is planned and not paid yet as its own row', () => {
  const x = { n: 'بند', a: 1000, l: [{ d: '2026-12-04', a: 300, w: 'مستلم' }, { d: '2026-11-04', a: 50 }] };
  assert.deepEqual(fxL(x, '2026-12').map(r => [r.t, r.a]), [['مستلم', 300], ['بند (المقرّر ولسه ما اتصرفش)', 700]]);
  assert.deepEqual(fxL(x, '2026-12', 1)[0].t, 'بند · مستلم'); assert.equal(fxL({ ...x, a: 200 }, '2026-12').length, 1);
});
test('lists inside lists come back open after a redraw, outer first', () => {
  const lzBack = new Function(HTML.slice(HTML.indexOf('function lzBack('), HTML.indexOf('\n', HTML.indexOf('function lzBack('))) + ';const lzFill=d=>d.fill();return lzBack')();
  const inner = { dataset: { lz: 'b' }, fill() { } }, outer = { dataset: { lz: 'a' }, fill() { all.push(inner) } }, all = [outer];
  lzBack({ querySelectorAll: () => all }, ['a', 'b']); assert.ok(outer.open && inner.open);
});
