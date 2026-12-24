// EMPOFF1: «ما جاش» for a day worker: no amount due, no wage in the wedding cost; a worker of both halls costs once per date; «مالوش حاجة» closes only days with nothing paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const line = (a) => { const k = HTML.indexOf(a); assert.ok(k > 0, a); return HTML.slice(k, HTML.indexOf('\n', k)) };
const i = HTML.indexOf('function empDayAlloc(e,out){'), j = HTML.indexOf('\nconst empDayLeft', i);
const SRC = PXNOW + '\n' + line('const empOff=') + '\n' + line('const empCostOn=') + '\n' + HTML.slice(i, j) + '\n' + line('const empDayLeft=');
const W = [{ id: 'a', no: 'LM-0003', date: '2026-12-10', hall: 'l' }, { id: 'b', no: 'MC-0010', date: '2026-12-10', hall: 'm' }, { id: 'c', no: 'MC-0012', date: '2026-12-15', hall: 'm' }, { id: 'd', no: 'MC-0018', date: '2026-12-23', hall: 'm' }];
const F = () => new Function('B', 'today', SRC + ';return {empOff,empCostOn,empDayAlloc,empDayLeft,empClrDays}')(W, () => '2026-12-24');
const owed = (f, e) => W.reduce((t, b) => t + Math.max(0, f.empDayLeft(e, b)), 0);
const cost = (f, e) => W.reduce((t, b) => t + (f.empCostOn(e, b) ? 200 : 0), 0);
const sh = (x) => ({ id: 's', n: 'عامل', t: 'd', r: 200, c: 1, l: [{ d: '2026-12-23', a: 200, k: 'day' }], ...x });
test('sample before/after: due and wedding cost for a worker of both halls', () => {
  const f = F();
  const e0 = sh({});
  assert.equal(owed(f, e0), 400, 'Dec 10 and Dec 15 still open (Dec 23 is paid on its own date)');
  assert.equal(cost(f, e0), 600, 'costed once per date: Dec 10 (one of the two halls), Dec 15, Dec 23');
  const e1 = sh({ off: [{ d: '2026-12-10' }, { d: '2026-12-15' }] });
  assert.equal(owed(f, e1), 0, 'absent days owe nothing'); assert.equal(cost(f, e1), 200, 'absent days add no wage to cost');
  assert.equal(f.empDayLeft(e1, W[3]), 0);
});
test('a hall worker is costed on his hall\'s weddings unless absent', () => {
  const f = F(); const e = { id: 'h', t: 'd', r: 150, c: 1, h: 'm', l: [] };
  assert.equal(f.empCostOn(e, W[1]), true); assert.equal(f.empCostOn({ ...e, off: [{ d: '2026-12-10' }] }, W[1]), false);
});
test('«مالوش حاجة لحد النهارده» lists only past days with nothing paid', () => {
  const f = F();
  assert.deepEqual(f.empClrDays(sh({})), ['2026-12-10', '2026-12-15']);
  assert.deepEqual(f.empClrDays(sh({ l: [{ d: '2026-12-10', a: 100, k: 'day', bid: 'b' }, { d: '2026-12-23', a: 200, k: 'day' }] })), ['2026-12-15'], 'a partly paid day stays open');
  assert.deepEqual(f.empClrDays(sh({ off: [{ d: '2026-12-10' }, { d: '2026-12-15' }] })), []);
});
test('screens and rules: cost rows use the rule; the button shows only on unpaid days; only the owner brings a day back or clears; no cash is written', () => {
  assert.match(HTML, /dayStaff\(b\.hall\|\|'m'\)\.forEach\(e=>\{const r0=eR\(e,b\.date\);if\(r0&&empCostOn\(e,b\)\)r\.push/);
  const act = HTML.slice(HTML.indexOf("case 'empoff':{"), HTML.indexOf("function empClrDays") > 0 ? HTML.indexOf(" case 'empclrundo'") + 600 : 0);
  assert.match(act, /اليوم ده عليه صرف/); assert.match(act, /case 'empon':\{if\(!S\.owner\)/); assert.match(act, /case 'empclr':\{if\(!S\.owner\)/); assert.match(act, /case 'empclrgo':\{if\(!S\.owner\)break/);
  assert.ok(!/e\.l\.push|newV\(|printV\(/.test(act), 'marking absent never records a payment or a receipt');
  assert.match(act, /offHx/);
});
