// OWNLOAN1: a monthly worker's loan that stands on its own; taken off only by what the owner types. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW, line } from './lib.mjs';
const f = new Function('B', 'today', 'S', PXNOW + line('function loanBal(e)') + ';return {empSum,loanBal,pdEmp}')([], () => '2027-01-20', { owner: true });
const e = l => ({ id: 'm', n: 'تجربة', t: 'm', r: 7000, l }), M = '2027-01';
const loan = { d: '2027-01-02', a: 3000, k: 'adv', loan: 1, m: M, mt: 'cash' }, cut = { d: '2027-01-31', a: 800, k: 'sal', m: M, mt: 'loan' };
test('the loan leaves the salary of its month alone, and stays owed', () => {
  const w = e([loan]); assert.equal(f.empSum(w, M).left, 7000); assert.equal(f.loanBal(w), 3000); assert.equal(f.pdEmp(w, M).adv, 0);
  assert.equal(f.empSum(e([{ ...loan, loan: undefined }]), M).left, 4000, 'an ordinary advance still comes off the month');
});
test('a part taken off lowers the salary left and the loan by the same amount, never the money handed over', () => {
  const w = e([loan, cut, { d: '2027-01-31', a: 6200, k: 'sal', m: M, mt: 'cash' }]); assert.equal(f.empSum(w, M).left, 0); assert.equal(f.loanBal(w), 2200); const p = f.pdEmp(w, M); assert.equal(p.h, 6200); assert.equal(p.ins, 800);
});
test('owner only: the button, the kind, the deduction and the save', () => {
  assert.match(HTML, /case 'emplon':if\(S\.owner\)/); assert.match(HTML, /const mL=e\.t=='m'&&S\.owner,lnd=mL&&loanBal\(e\)>0\.5/);
  const s = line("case 'emppf':{const x=EMP.find("); assert.match(s, /lon=!!\(S\.owner&&x&&x\.t=='m'&&fd\.get\('k'\)=='lon'/); assert.match(s, /ms=x\.t=='m'&&S\.owner&&o\.k=='sal'/); assert.match(s, /if\(x\.hid&&o\.mt=='cash'\)o\.fs=1/, 'a hidden worker: from the office safe');
});
test('nothing is taken off by itself: the box starts at 0', () => assert.match(HTML, /say:mNm\(ym\),lp:0\}/));
test('the pencil keeps the mark, and a deduction never turns into cash', () => {
  assert.match(HTML, /const lo=R\.e\.t=='m'&&fd\.get\('k'\)=='lon'/); assert.match(HTML, /k=='cus'\|\|lnRow\(o\)\?'':`<label class="f">طريقة الدفع/);
});
