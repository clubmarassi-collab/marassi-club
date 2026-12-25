// AMDSUM1 / NOBRIDE1 (24/12/2026): the amendment paper explains its whole difference, and «لا يوجد» is never written as a bride's name.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, line } from './lib.mjs';
function rig(b) {
  const out = [];
  const src = `const esc=s=>String(s==null?'':s),money=n=>Math.round(+n).toLocaleString('en-US')+' ج',money2=money,fmtq=String,LTR=String,logoTag=()=>'',perN=()=>'مسائي',wdOf=()=>'جمعة',HALLS={m:{n:'M'}},CFG={},total=()=>T,paid=()=>P,printDoc=(n,h)=>out.push(h);
${line('/*NOBRIDE1')}
${line('const couple=')}
${between('function printA(b,ix){', "................</div></div>')}")}
return {printA,couple};`;
  const api = (T, P) => new Function('T', 'P', 'out', src)(T, P, out);
  return { print: (T, P, i = 0) => { out.length = 0; api(T, P).printA(b, i); return out[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }, couple: x => api(0, 0).couple(x) };
}
const A = o => ({ n: 1, d: '2026-12-20', add: [], rem: [], chg: [], meta: [], ...o }), bk = a => ({ no: 'MC-9001', gn: 'أحمد', bn: 'منى', date: '2027-01-15', hall: 'm', amd: [a] });
test('items and a discount together: both are written and add up', () => {
  const t = rig(bk(A({ oldT: 45500, newT: 49500, add: [['ألبوم', 1, 5100, 5100]] }))).print(49500, 47500);
  assert.match(t, /فرق البنود المذكورة أعلاه \+5,100 ج/); assert.match(t, /خصم على إجمالي الحجز -1,100 ج/); assert.match(t, /قيمة الزيادة \+4,000 ج/); assert.doesNotMatch(t, /إجمالي التعاقد الحالي/);
});
test('a cancelled discount says why the total went up', () => { const t = rig(bk(A({ oldT: 49100, newT: 50000 }))).print(50000, 45000); assert.match(t, /خصم سابق اتلغى أو قلّ \+900 ج/); assert.doesNotMatch(t, /فرق البنود/) });
test('items alone: no extra line', () => { const t = rig(bk(A({ oldT: 10000, newT: 11000, add: [['x', 1, 1000, 1000]] }))).print(11000, 0); assert.doesNotMatch(t, /فرق البنود|خصم/) });
test('a gift is a gift, a gift with a discount is not called a gift only', () => {
  const c = [['تورتة', 1, 1500, 1500, 1, 0, 0]]; assert.match(rig(bk(A({ oldT: 10000, newT: 8500, chg: c }))).print(8500, 0), /قيمة الهدية/);
  const t = rig(bk(A({ oldT: 10000, newT: 8500, chg: [...c, ['وجبة', 1, 1000, 1000, 1, 4000, 4000]] }))).print(8500, 0); assert.match(t, /قيمة الخصم/); assert.match(t, /خصم على إجمالي الحجز -3,000 ج/);
});
test('a copy of an older amendment says today\'s total, so what is left adds up', () => assert.match(rig(bk(A({ oldT: 18500, newT: 18000 }))).print(15000, 15000), /إجمالي التعاقد الحالي \(بعد آخر تعديل على الحجز\) 15,000 ج .*المتبقي على الطرف الثاني 0 ج/));
test('no bride name: the groom alone', () => { const r = rig(bk(A({}))); assert.equal(r.couple({ gn: 'عوض', bn: 'لا يوجد' }), 'عوض'); assert.equal(r.couple({ gn: 'عوض', bn: 'منى' }), 'عوض ومنى'); assert.equal(r.couple({ gn: 'عوض' }), 'عوض') });
