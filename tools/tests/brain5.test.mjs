// Owner brain: richer numbers, and analysis & strategy with money effects (the local AI of 20/12 was removed on 21/12: slow, weak, made the PC hang).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
function load(extra = {}) {
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, head: { appendChild() {} }, querySelector: () => null };
  const B = [
    { id: 'a', no: 'MC-0001', gn: 'أحمد', hall: 'm', st: 'مؤكد', date: '2026-12-24', t: 40000, pays: [{ d: '2026-11-01', a: 20000 }] },
    { id: 'b', no: 'LM-0002', gn: 'سامي', hall: 'l', st: 'مبدئي', date: '2026-12-31', t: 20000, pays: [{ d: '2026-12-01', a: 5000 }] },
    { id: 'c', no: 'MC-0003', gn: 'كريم', hall: 'm', st: 'مؤكد', date: '2026-10-08', t: 30000, pays: [{ d: '2026-10-01', a: 30000 }] }];
  const auditSummary = ym => ({ mb: [1, 2, 3, 4], rv: 100000, ck: 0, oi: 0, dd: 30000, sal: 30000, gx: 6000, el: 4000, fx: 3000, smf: 0, net: 27000, byCat: ym == '2026-12' ? { 'كهربا': 9000 } : { 'كهربا': 4000 } });
  const env = { S: { owner: true }, B, CFG: {}, EMP: [], SUP: [], EXG: [], ATT: [], HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } },
    total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), today: () => T, addD, wdOf: () => 'خميس', money: a => a + ' ج', ntM: a => String(a), esc: s => String(s), pendOwn: () => false,
    dueOf: b => addD(b.date, -20), auditSummary, dc: () => 7000, trzTotal: () => 50000, CH: ['cash', 'bank'], PAYM: { cash: 'نقدي', bank: 'تحويل بنكي' }, chBal: (c, d) => c == 'cash' ? (d < T ? 9000 : 12000) : 40000,
    toast() {}, lg() {}, navigator: { onLine: true, userAgent: 'x' }, document, window, setInterval() {}, setTimeout() {}, ...extra };
  const k = Object.keys(env); new Function(...k, PXNOW + code)(...k.map(x => env[x])); return window.__brain;
}
const br = load();
test('per-hall months, occupancy forecast, safes over time, one wedding\'s economics', () => {
  const H = br.hallMonths(); assert.equal(H.length, 12); const dec = H.find(r => r.ym == '2026-12');
  assert.deepEqual([dec.m.rev, dec.m.col, dec.l.rev, dec.l.col], [40000, 20000, 20000, 5000]);
  assert.equal(br.occMonths().length, 6);
  const S = br.safesSeries(); assert.equal(S.L.length, 2); assert.deepEqual(S.L[0].v, [9000, 9000, 9000, 9000, 12000]);
  const E = br.wedEcon(), f = br.feas(); assert.equal(E.rev, 25000); assert.equal(E.net, Math.round(f.net / f.nW)); assert.deepEqual(f.A.map(r => r.ym), ['2026-12'], 'only months with real books');
});
test('analysis & strategy: each insight has a fact, an action and a money effect; monthly plan', () => {
  const I = br.insights();
  assert.ok(I.length >= 3); for (const x of I) { assert.ok(x.t && x.a && x.e && x.q && typeof x.v == 'number', JSON.stringify(x)) }
  const od = I.find(x => /عدّى ميعاد/.test(x.t)); assert.ok(od); assert.match(od.e, /\+35000 ج/);
  assert.ok(I.some(x => x.k == 'مرتبات'));
  const P = br.plan(); assert.equal(P.nx, '2027-01'); assert.ok(P.tgt >= 2); assert.ok(P.acts.length >= 1);
  assert.equal(br.route('حلل وضع القاعتين واكتب استراتيجية الشهر الجاي بالأرقام').k, 'feas');
  assert.match(br.answer('حلل وضع القاعتين واكتب استراتيجية الشهر الجاي بالأرقام').html, /التحليل/);
});