// MONSTL1: «خالص» on a person's month. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const SRC = cut('const pxD=(k,d,now)', '\nconst cP=') .replace('const pxD=', 'const pxIdx=()=>({}),pxD=') + '\n' + cut('const mslOf=', '\nconst PXCF=') + '\n' + cut('const empOff=', '\n') + '\n' + cut('const empCostOn=', '\n') + '\n' + cut('function empDayAlloc(e,out){', '/*ONESTAFF1') + cut('function empSum(e,ym){', '\nconst empDayLeft') + '\n' + cut('const empDayLeft=', '\n') + '\n' + cut('const staffX=', '\n') + '\n' + cut('const salM=', '\n') + '\n' + cut('const fixA=', '\n') + '\n' + cut('const forM=', ',mDef=') + ';\n' + cut('const empFx=', 'function mslCell');
const load = (EMP, FIX = [], B = [], T = '2027-01-05') => new Function('EMP', 'FIX', 'B', 'today', `let u=0;const uid=()=>'u'+(++u),meName=()=>'المالك',S={owner:true},accFix=()=>true,money=a=>a+' ج',MN=[],inM=(d,m)=>String(d||'').slice(0,7)==m;${SRC};return {empSum,mslDo,mslUndo,mslDf,salM,staffX,fixE,fixLeft,empDayLeft,eDue,empCostOn,empDayAlloc}`)(EMP, FIX, B, () => T);
const M = '2026-12', pay = (d, a, k, x) => ({ d, a, k, m: d.slice(0, 7), mt: 'cash', ...x });
const mon = l => ({ id: 'm', n: 'عاملة تجربة', t: 'm', r: 6000, l });
test('a monthly worker: short, over, and with a bonus; the month costs what was paid, the payments stay as they are', () => {
  for (const [l, df, cost] of [[[pay('2026-12-10', 900, 'adv'), pay('2026-12-31', 4900, 'sal')], -200, 5800], [[pay('2026-12-31', 6300, 'sal')], 300, 6300], [[pay('2026-12-31', 5900, 'sal'), pay('2026-12-31', 500, 'bon')], -100, 5900], [[], -6000, 0]]) {
    const e = mon(l), f = load([e]), was = JSON.stringify(e.l); assert.equal(f.salM(M), 6000); f.mslDo(e, M); const z = f.empSum(e, M);
    assert.equal(z.left, 0); assert.equal(z.leftEnd, 0); assert.equal(f.mslDf(e, M), df); assert.equal(f.salM(M), cost); assert.equal(JSON.stringify(e.l), was);
    assert.equal(f.empSum(e, '2027-01').left, 6000, 'nothing carried to the next month'); assert.equal(f.salM('2026-11'), 6000);
    f.mslUndo(e, M); assert.equal(f.empSum(e, M).left, -df); assert.equal(f.salM(M), 6000) }
});
test('a payment corrected after the month was closed: still settled, the cost follows', () => { const e = mon([pay('2026-12-31', 5400, 'sal')]), f = load([e]); f.mslDo(e, M); e.l[0].a = 4900; assert.equal(f.empSum(e, M).left, 0); assert.equal(f.salM(M), 4900) });
const W = ['05', '12', '19'].map(d => ({ id: 'w' + d, no: 'MC-90' + d, date: '2026-12-' + d, hall: 'm' })), J = { id: 'j', no: 'MC-9101', date: '2027-01-02', hall: 'm' };
const cost = (f, e, B) => B.filter(b => b.date < '2027').reduce((t, b) => t + (f.empCostOn(e, b) ? f.eDue(e, b.date) : 0), 0) + f.staffX(M);
test('a day worker: a day not paid, one paid in part, one paid too much; other months untouched, and it opens again as it was', () => {
  const e = { id: 'd', n: 'عامل تجربة', t: 'd', r: 500, c: 1, h: '', l: [pay('2026-12-05', 300, 'day', { bid: 'w05' }), pay('2026-12-19', 650, 'day', { bid: 'w19' })] }, B = [...W, J], f = load([e], [], B), was = JSON.stringify(e);
  assert.equal(f.empSum(e, M).left, 550); f.mslDo(e, M); assert.equal(f.empSum(e, M).left, 0); assert.equal(f.mslDf(e, M), -550); assert.equal(cost(f, e, B), 950, 'costs exactly what was paid');
  assert.ok(W.every(b => f.empDayLeft(e, b) < 0.5)); assert.equal(f.empDayLeft(e, J), 500); assert.equal(f.empSum(e, '2027-01').left, 500);
  f.mslUndo(e, M); const o = JSON.parse(JSON.stringify(e)); delete o.stl; if (!o.off.length) delete o.off; if (!o.cut.length) delete o.cut; assert.equal(JSON.stringify(o), was);
});
test('an old wage with no wedding on it keeps the days it covered', () => {
  const e = { id: 'd', n: 'عامل تجربة', t: 'd', r: 500, c: 1, h: '', l: [pay('2026-12-19', 800, 'day')] }, f = load([e], [], W), a = JSON.stringify(Object.entries(f.empDayAlloc(e)).filter(z => z[1])); f.mslDo(e, M); assert.equal(JSON.stringify(Object.entries(f.empDayAlloc(e)).filter(z => z[1])), a); assert.equal(f.empSum(e, M).left, 0); assert.equal(cost(f, e, W), 800);
});
test('the running month of a day worker: a wedding after the press is owed as usual', () => {
  const e = { id: 'd', n: 'عامل تجربة', t: 'd', r: 500, c: 1, h: '', l: [pay('2026-12-05', 700, 'day', { bid: 'w05' })] }; let f = load([e], [], W, '2026-12-12'); f.mslDo(e, M); assert.equal(f.empSum(e, M).left, 0); f = load([e], [], W, '2026-12-20'); assert.equal(f.empSum(e, M).left, 500);
});
test('an item tied to him is closed with him, opened with him, and costs what was paid', () => {
  const e = mon([pay('2026-12-31', 5400, 'sal')]), x = { id: 'f', n: 'بند تجربة', a: 500, wk: 'm', l: [] }, y = { id: 'g', n: 'بند تاني', a: 800, l: [] }, f = load([e], [x, y]);
  assert.equal(f.fixE(M), 1300); assert.equal(f.mslDo(e, M), true); assert.equal(f.fixLeft(x, M), 0); assert.equal(f.fixE(M), 800); assert.equal(f.fixE('2027-01'), 1300); assert.equal(f.mslUndo(e, M), true); assert.equal(f.fixE(M), 1300);
});
test('owner only; the press writes no payment, no receipt and no movement; the difference is not shown to staff', () => {
  const s = cut(" case 'msl':", " case 'supst':"); assert.match(s, /^ case 'msl':case 'mslx':\{if\(!S\.owner\)/); assert.match(s, /case 'fixstl':\{if\(!S\.owner\)break/); assert.doesNotMatch(s, /newV\(|printV\(|\.l\.push/); assert.doesNotMatch(cut('function mslDo(', 'function mslUndo('), /\.l\.push|newV\(/);
  assert.match(cut('function mslCell(', '\nconst') , /if\(!S\.owner\)return '<div class="small" style="margin-top:4px"><span class="bd p-paid">خالص<\/span><\/div>'/); assert.match(HTML, /const mslBtn=\(e,ym\)=>\{if\(!S\.owner\|\|/); assert.match(HTML, /if\(S\.owner&&fd\.get\('stl'\)\)lg\(/);
});
