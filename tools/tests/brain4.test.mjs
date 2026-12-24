// Owner brain (20/12): cost of any day, profit & loss / feasibility with advice, and the renovation budget until mid-January.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
function load() {
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, head: { appendChild() {} }, querySelector: () => null };
  const B = [{ id: 'w1', no: 'MC-0001', gn: 'أحمد', hall: 'm', st: 'مؤكد', date: '2026-12-10', t: 30000, disc: 1000, pays: [] }, { id: 'w2', no: 'LM-0002', gn: 'سامي', hall: 'l', st: 'مبدئي', date: '2027-01-08', t: 20000, pays: [{ d: '2026-12-01', a: 5000 }] }];
  // every past month: 4 weddings, revenue 100000, direct 30000, salaries 20000, general 6000, electricity 4000, fixed 3000 → net 37000
  const auditSummary = ym => ym < '2026-12' ? { mb: [1, 2, 3, 4], rv: 100000, ck: 0, oi: 0, dd: 30000, sal: 20000, gx: 6000, el: 4000, fx: 3000, smf: 0, net: 37000, byCat: { 'مرتب شهري': 20000, 'كهربا': 4000, 'مصروف عام': 6000 }, tOut: 30000, tIn: 100000 }
    : { mb: [1], rv: 30000, ck: 0, oi: 0, dd: 9000, sal: 20000, gx: 6000, el: 4000, fx: 3000, smf: 0, net: -12000, byCat: {}, tOut: 0, tIn: 0 };
  const env = { S: { owner: true }, B, CFG: {}, EMP: [], SUP: [{ n: 'مورد', v: 5000 }], EXG: [{ d: '2026-12-10', a: 700, cat: 'أخرى' }], ATT: [], HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } },
    total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), today: () => T, addD, wdOf: () => 'خميس', money: a => a + ' ج', esc: s => String(s), pendOwn: () => false,
    auditSummary, dc: b => 7000, trzTotal: () => 80000, sbT: s => s.v, toast() {}, navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {} };
  const k = Object.keys(env); new Function(...k, PXNOW + code)(...k.map(x => env[x]));
  return window.__brain;
}
const br = load();
test('renovation budget until 15 January', () => {
  assert.equal(br.route('ميزانية التجديدات').k, 'renov'); assert.equal(br.route('الأيام الفاضية في يناير').k, 'free');
  const r = br.renov(); assert.equal(r.jan, '2027-01-15'); assert.equal(r.cash, 80000); assert.equal(r.coll, 15000); assert.equal(r.sup, 5000);
  assert.match(br.answer('ميزانية التجديدات').say, /لحد 15\/01\/2027 \(التجديدات\): معاك في الخزن 80000 ج، وجاي من الحجوزات قبلها 15000 ج/);
});