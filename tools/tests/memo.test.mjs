// MEMO (25/12/2026): costs, supplier rows and movements worked out once inside one calculation. Same figures, and nothing kept after it.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML, line } from './lib.mjs';
const F = new Function('B', 'today', line('let MEM=null') + '\nlet runs=0;const outsAll0=()=>{runs++;return B.map(b=>({a:b.a}))};\n' + line('function outsAll(upto){') + '\n' + line('const empOff=') + '\n' + line('const empCostOn=') + '\nreturn {memo,memK,outsAll,empCostOn,runs:()=>runs,mem:()=>MEM}');
test('inside memo() a figure is worked out once; outside it every time, from the data as it is now', () => {
  const B = [{ a: 5 }], f = F(B, () => '2026-12-25'); assert.deepEqual(f.outsAll(), [{ a: 5 }]); f.outsAll(); assert.equal(f.runs(), 2); f.memo(() => { f.outsAll(); f.outsAll().push({ a: 9 }); assert.equal(f.outsAll().length, 1, 'a list changed by one user is not seen by the next') }); assert.equal(f.runs(), 3); assert.equal(f.mem(), null);
  B[0].a = 7; assert.equal(f.memo(() => f.outsAll()[0].a), 7, 'nothing old is kept'); assert.throws(() => f.memo(() => { throw Error('x') })); assert.equal(f.mem(), null, 'an error leaves nothing behind');
});
test('a day worker of both halls: same cost inside and outside', () => {
  const B = [{ id: 'a', no: 'MC-1', date: '2026-12-10' }, { id: 'b', no: 'LM-1', date: '2026-12-10' }, { id: 'c', no: 'MC-2', date: '2026-12-11', st: 'ملغي' }, { id: 'd', no: 'MC-3', date: '2026-12-11' }], f = F(B, () => '2026-12-25'), e = { id: 'e' }, all = () => B.map(b => f.empCostOn(e, b)); assert.deepEqual(f.memo(all), all()); assert.deepEqual(all(), [false, true, false, true]);
});
test('the dearest users go through it', () => { assert.match(HTML, /const dc=b=>memK\('dc',b,/); assert.match(HTML, /const partRows=sid=>memK\('pr',sid,\(\)=>partRows0\(sid\)\)\.slice\(\)/); assert.match(HTML, /bmemo\(\(\)=>KB0\(g\)\)/) });
