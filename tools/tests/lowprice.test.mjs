// LOWPX1 (31/12/2026): bookings whose hall price stands clearly under the usual one. Shown only. All data invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const src = HTML.slice(HTML.indexOf('const lowNet=b=>'), HTML.indexOf("MRG.push(['low'"));
const f = new Function('base', 'lowList', 'total', 'hallP', src + ';return {lowRows,lowMid}')(b => b.l, b => b.l + (b.x || 0), b => b.l + (b.x || 0) - (b.g || 0), b => b.l);
let n = 0; const bk = (date, g = 0, o = {}) => ({ id: 'b' + ++n, hall: 'm', per: 'e', st: 'مؤكد', date, l: 25000, g, ...o }), F = ['2027-02-04', '2027-02-05', '2027-02-11', '2027-02-12'];
test('compared with the same hall, kind of night and month; meals do not count; a small discount stays out', () => {
  const B = F.map(d => bk(d)).concat(bk('2027-02-18', 5000), bk('2027-02-19', 2000), bk('2027-02-25', 2000, { x: 40000 })), R = f.lowRows(B); assert.equal(R.length, 1); assert.equal(R[0].b.date, '2027-02-18'); assert.deepEqual([R[0].mid, R[0].n, R[0].c, R[0].w], [25000, 20000, 6, 'نفس الشهر']);
});
test('when most nights of the month are cheaper, the usual follows them; a weekday is not compared with Thu/Fri', () => {
  assert.equal(f.lowRows(F.map(d => bk(d, 5000)).concat(bk('2027-02-18', 5000))).length, 0); assert.equal(f.lowRows(F.map(d => bk(d)).concat(bk('2027-02-08', 0, { l: 25000 }))).length, 0);
});
test('few bookings: wider months, then the price list; cancelled or still waiting for the owner are left out', () => {
  const R = f.lowRows([bk('2027-02-18', 5000), bk('2027-03-04'), bk('2027-03-05'), bk('2027-01-07'), bk('2027-01-08')]); assert.equal(R[0].w, 'الشهر ده واللي قبله وبعده'); assert.equal(f.lowRows([bk('2027-02-18', 5000)])[0].c, 0);
  assert.equal(f.lowRows(F.map(d => bk(d)).concat(bk('2027-02-18', 9000, { st: 'ملغي' }), bk('2027-02-18', 9000, { discReq: 9000 }))).length, 0);
});
