// ONECASH1: one list and one figure for the day's cash on the owner's safe page; both ends are the balances the page always had; nobody but the owner gets it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const h = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const code = h.slice(h.indexOf('function dayCash('), h.indexOf('/*SAFEWHO1 owner')) + h.slice(h.indexOf('const outWho='), h.indexOf('const safeOnly='));
const D = '2027-01-01', ref = ['x', '', 0];
const ins = [{ d: D, mt: 'cash', a: 1000, who: 'عريس', cat: 'دفعة حجز', ref: 'MC-1' }, { d: D, mt: 'insta', a: 700, who: 'عريس تاني', cat: 'دفعة حجز' }];
const outs = [{ d: D, mt: 'cash', a: 300, who: 'مورد', cat: 'دفعة لمورد', _r: ['sup', 's', 0] }, { d: D, mt: 'cash', a: 200, fs: 1, who: 'موظف تجربة', cat: 'مرتب شهري', i: 'مرتب عن شهر ديسمبر', _r: ['emp', 'e1', 0] }, { d: D, mt: 'cash', a: 50, own: 1, who: 'من جيب المالك', cat: 'أخرى', _r: ['exg', '', 0] }, { d: D, mt: 'cash', a: -20, fs: 1, who: 'موظف تجربة', cat: 'مرتب شهري', i: 'رد سلفة', _r: ['emp', 'e1', 1] }];
const make = (owner, end) => new Function('S', 'ins', 'outs', 'end', 'D', `
 const EMP=[{id:'e1',n:'موظف تجربة'}],HOME=[{d:D,k:'in',a:100,mt:'cash',id:'h'}],TRF=[{d:D,from:'cash',to:'wallet',a:40,id:'t'}],PAYM={cash:'نقدي',insta:'إنستاباي',wallet:'محفظة'};
 const esc=x=>String(x),money=x=>String(x),addD=()=>'2026-12-31',nD=x=>x,today=()=>D,empW=e=>'اسم ('+e.n+')',oaTo=()=>'',refW=x=>x,byNew=()=>0,insAll=()=>ins,outsAll=()=>outs;
 const drawerCash=d=>d==D?end-10:400,cusBal=d=>d==D?10:100;
 ${code}
 return {k:dayCash(D),t:dayOne(D,999).replace(/<[^>]+>/g,' ').replace(/\\s+/g,' ')}`)({ owner }, ins, outs, end, D);
test('start + everything in − everything out = what should be there, whichever pocket it came from', () => {
  const { k, t } = make(true, 500 + 1020 - 640); assert.deepEqual([k.s0, k.i, k.o, k.s1, k.df], [500, 1020, 640, 880, 0]);
  assert.match(t, /الكاش اللي المفروض موجود دلوقتي 880/); assert.match(t, /اسم \(موظف تجربة\) · مرتب عن شهر ديسمبر من خزنة المكتب −200/); assert.match(t, /مورد · دفعة لمورد من كاش المحاسبة −300/); assert.doesNotMatch(t, /من جيب المالك|فيها فرق/); assert.match(t, /مش كاش.*: 1 .*\+700/);
});
test('lines that do not add up say so', () => assert.match(make(true, 870).t, /فيها فرق 10/));
test('nobody but the owner gets the list', () => { assert.equal(make(false, 880).t, ''); assert.match(h, /function vTrz\(\)\{if\(!S\.owner\)return lockView/) });
