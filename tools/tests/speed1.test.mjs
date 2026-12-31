// SPEED1: the day-wage split is worked out once per pass; a save, a sync from another PC, a booking change or a screen draw drops the copy. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const line = (a) => { const k = HTML.indexOf(a); assert.ok(k > 0, a); return HTML.slice(k, HTML.indexOf('\n', k)) };
const i = HTML.indexOf('function empDayAlloc(e,out){let c=EDA'), j = HTML.indexOf('\nconst empDayLeft', i);
const SRC = line('const empOff=') + '\n' + line('const empCostOn=') + '\n' + HTML.slice(i, j);
const mk = () => { const B = []; for (let k = 0; k < 400; k++) B.push({ id: 'b' + k, no: 'MC-' + (1000 + k), date: '2026-' + String(1 + (k % 12)).padStart(2, '0') + '-' + String(1 + (k % 27)).padStart(2, '0'), hall: k % 3 ? 'm' : 'l' }); return B };
function load(B) {
  const ENV = { calls: 0 }, timers = [];
  const f = new Function('B', 'today', 'eDue', 'setTimeout', 'ENV', SRC.replace('function empDayAlloc0(e,out,tr){', 'function empDayAlloc0(e,out,tr){ENV.calls++;') + ';return {empDayAlloc,edaClr}')(B, () => '2026-12-24', (e) => (+e.r || 0) * (+e.c || 1), (fn) => timers.push(fn), ENV);
  return { f, ENV, tick: () => timers.splice(0).forEach((t) => t()) };
}
test('24 months in one pass work the split out once, with the same figures', () => {
  const B = mk(), e = { id: 'w', t: 'd', r: 200, c: 1, l: [{ d: '2026-06-10', a: 600, k: 'day' }] };
  const { f, ENV, tick } = load(B);
  const first = f.empDayAlloc(e); for (let k = 0; k < 23; k++) assert.deepEqual(f.empDayAlloc(e), first);
  assert.equal(ENV.calls, 1);
  tick(); f.empDayAlloc(e); assert.equal(ENV.calls, 2, 'the next task works it out again');
});
test('a payment added, a payment deleted, or a booking change shows at once after the drop', () => {
  const B = mk(), e = { id: 'w', t: 'd', r: 200, c: 1, l: [] };
  const { f } = load(B);
  const tb = B.find((b) => b.hall === 'm' && b.date < '2026-12-01'), id = tb.id;
  const M0 = f.empDayAlloc(e); const day = Object.keys(M0).find((k) => B.find((b) => b.id === k).date === tb.date); assert.equal(M0[day], 0);
  e.l.push({ d: tb.date, a: 200, k: 'day' }); f.edaClr(); const M1 = f.empDayAlloc(e); assert.equal(M1[day], 200, 'save path drops the copy');
  e.l.splice(0); f.edaClr(); assert.equal(f.empDayAlloc(e)[day], 0, 'delete shows');
  B.splice(B.findIndex((b) => b.id === day), 1); f.edaClr(); assert.ok(!(day in f.empDayAlloc(e)), 'a booking removed on another PC shows');
});
test('the copy is dropped by every save, every list sync, the bookings sync and every screen draw', () => {
  assert.match(HTML, /function dbw\(c,d,v,del\)\{try\{edaClr\(\)\}catch\(_\)\{\}/);
  assert.match(HTML, /function setList\(k,v\)\{if\(!Array\.isArray\(v\)\)return;try\{edaClr\(\)\}catch\(_\)\{\}/);
  assert.match(HTML, /function renderView\(soft\)\{try\{edaClr\(\)\}catch\(_\)\{\}/);
  assert.match(HTML, /db\.collection\('bookings'\)\.onSnapshot\(s=>\{try\{edaClr\(\)\}catch\(_\)\{\}/);
  const r = load(mk()).f.empDayAlloc({ id: 'x', t: 'd', r: 1, l: [] }); r.zz = 1; assert.ok(!('zz' in load(mk()).f.empDayAlloc({ id: 'x', t: 'd', r: 1, l: [] })), 'callers get their own copy');
});
