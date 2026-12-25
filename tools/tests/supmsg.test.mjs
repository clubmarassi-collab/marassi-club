// SUPMSG1: the supplier's monthly message uses the suppliers screen's month figures (a loan is not a payment). Before/after on made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, line, HTML } from './lib.mjs';
const src = between('const supMonAll=', 'a.d>c.d?1:0)}};'), before = line('const supBefore='), mon = line('const supMon=');
const k = HTML.indexOf('function monBal('), monBal = HTML.slice(k, HTML.indexOf('.filter(x=>x!==null)}', k) + '.filter(x=>x!==null)}'.length);
const w = (id, date, amt, done) => ({ b: { id, date }, amt, done });
test('300 paid + a 1,000 loan in December: the message says 300 paid, like the screen', () => {
  const rows = [w('a', '2026-12-05', 1500, true)];
  const sp = { mbal: 1, l: [{ k: 'p', a: 300, d: '2026-12-10' }, { k: 'p', ln: 1, a: 1000, d: '2026-12-11' }] };
  const f = new Function('supAcc', 'sbT', 'money', 'monLbl', before + '\n' + mon + '\n' + src + '\n' + monBal + '\nreturn {monBal,supMonAll}')(() => rows, () => 1200, (v) => String(Math.round(v)), (m) => m);
  const txt = f.monBal(sp, '2026-12-25').join('\n');
  assert.match(txt, /اتدفعلك في الشهر: 300/); assert.doesNotMatch(txt, /1300/);
  assert.equal(f.supMonAll(sp, '2026-12').pay, 300, 'same as the suppliers screen');
});
test('the pay button\'s ready amount follows the same month figures', () => {
  assert.match(HTML, /m=supMon\(x,mo\),tt=supMonAll\(x,mo\)\.now,/);
});
