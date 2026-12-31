// SUPSTL1: «خالص» on a service supplier's month. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const SRC = cut('const forM=', ',mDef=') + ';' + cut('const supPay=s=>', '\n') + '\n' + cut('const supLoan=', '\n') + '\n' + cut('const supBuy=s', '\n') + '\n' + cut('const supAcc0=', '\n/* what is still open') + '\n' + cut('const sbT=', '\nconst supMonTab') + '\n' + cut('function supStlSet(', '\n') + '\n' + cut('const supKind=', '\n');
const load = (W, x, T = '2027-01-02') => new Function('W', 'SUP', 'today', `let u=0;const uid=()=>'g'+(++u),meName=()=>'المالك',mfRows=()=>[],supItemRows=()=>[],partRows=()=>W.map(b=>({b,key:'k1',q:1,u:700,amt:700,done:b.date<=today()}));${SRC};return {sbT,supMonAll,supMon,supBefore,supStlX,supStlSet,supShut,supLoan}`)(W, [x], () => T);
const M = '2026-12', W = ['02', '05', '09', '12', '19', '26'].map((d, i) => ({ id: 'w' + i, date: M + '-' + d })), J = { id: 'j', date: '2027-01-01' };
const mk = l => ({ id: 's', kind: 'svc', l }), P = (a, d = '2027-01-01', x = {}) => ({ k: 'p', d, a, m: M, ...x });
test('whatever was paid for the month, nothing is left of it; the difference is the month\'s own, and it opens again as it was', () => {
  for (const [l, df] of [[[P(3600), P(600, '2027-01-01', { lnd: 1, mt: 'loan' })], 0], [[P(3300), P(600, '2027-01-01', { lnd: 1, mt: 'loan' })], -300], [[P(4400)], 200], [[], -4200]]) {
    const x = mk(l), f = load([...W, J], x), was = JSON.stringify(x), b0 = f.sbT(x); f.supStlSet(x, M, true); const v = f.supMonAll(x, M);
    assert.equal(v.left, 0); assert.equal(f.supStlX(M), df); assert.equal(f.supStlX('2027-01'), 0); assert.equal(f.sbT(x), 700, 'the next month\'s wedding is owed as usual'); assert.equal(f.supMonAll(x, '2027-01').left, 700);
    f.supStlSet(x, M, false); delete x.stl; assert.equal(JSON.stringify(x), was); assert.equal(f.sbT(x), b0) }
});
test('an older balance is closed with it, on that month; a payment corrected later keeps it at 0', () => {
  const x = mk([{ k: 'b', d: '2026-11-30', a: 900, ob: 1 }, P(4200)]), f = load(W, x); f.supStlSet(x, M, true); assert.equal(f.sbT(x), 0); assert.equal(f.supStlX(M), -900); assert.equal(f.supStlX('2026-11'), 0); x.l[1].a = 4100; assert.equal(f.sbT(x), 0); assert.equal(f.supStlX(M), -1000);
});
test('two months closed one after the other; the running month closes up to the day of the press only', () => {
  const x = mk([P(1000, '2026-12-31')]), f = load([...W, J, { id: 'k', date: '2027-01-20' }], x); f.supStlSet(x, M, true); f.supStlSet(x, '2027-01', true); assert.equal(f.sbT(x), 0); assert.equal(f.supStlX('2027-01'), -700);
  const g = load([...W, J, { id: 'k', date: '2027-01-20' }], x, '2027-01-25'); assert.equal(g.sbT(x), 700); assert.ok(g.supShut(x, '2027-01-01')); assert.ok(!g.supShut(x, '2027-01-20')); assert.equal(f.supStlSet(x, '2027-02', true), false, 'a month to come is never closed');
});
test('payments with no month count by their date as before; goods suppliers have none of it; owner only', () => {
  const x = mk([{ k: 'p', d: '2027-01-01', a: 4200 }]), f = load(W, x); assert.equal(f.supMonAll(x, M).left, 4200); assert.equal(f.supMonAll(x, '2027-01').old, 4200);
  const g = { ...mk([]), kind: 'goods' }; assert.equal(load(W, g).supStlSet(g, M, true), false);
  const s = cut(" case 'supstl':", " case 'sdpay':"); assert.match(s, /^ case 'supstl':case 'supstlx':\{if\(!S\.owner\)/); assert.doesNotMatch(s, /newV\(|\.l\.push|lg\([^;]*خالص/); assert.match(HTML, /const supStlBtn=\(x,mo\)=>\{if\(!S\.owner\|\|/); assert.match(HTML, /function supStlBox\(x,mo,op\)\{if\(!S\.owner\|\|/);
});
