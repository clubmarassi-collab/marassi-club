// Owner brain (20/12): cost of any day, profit & loss / feasibility with advice, and the renovation budget until mid-January.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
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
  const k = Object.keys(env); new Function(...k, code)(...k.map(x => env[x]));
  return window.__brain;
}
const br = load();
test('profit & loss over the finished months, break-even and advice', () => {
  for (const q of ['المكسب والخسارة', 'دراسة جدوى للقاعات', 'انا بصرف ايه كتير', 'اقلل ايه', 'كسبان ولا خسران', 'المفروض اعمل ايه']) assert.equal(br.route(q).k, 'feas', q);
  const f = br.feas();
  assert.equal(f.A.length, 11); assert.equal(f.rev, 1100000); assert.equal(f.net, 407000); assert.equal(f.margin, 37); assert.equal(f.perW, 17500); assert.equal(f.overM, 33000); assert.equal(f.be, 2);
  assert.equal(f.top[0].k, 'مرتب شهري'); assert.equal(f.top[0].pc, 67);
  const a = br.answer('المكسب والخسارة');
  assert.match(a.say, /آخر 11 شهور: الإيراد 1100000 ج، المصاريف 693000 ج، والصافي 407000 ج \(هامش 37%\)/);
  assert.match(a.html, /نقطة التعادل<\/span><span>2 فرح في الشهر/); assert.match(a.html, /بتعمل 4.0 فرح في الشهر، وده فوق نقطة التعادل/); assert.match(a.html, /أكبر مصروف عندك «مرتب شهري»: 67%/);
});
test('cost of a day: its share of the fixed costs plus that day\'s weddings', () => {
  for (const q of ['تكلفة اليوم كام', 'يوم 10/12 كلفني كام التكلفة']) assert.equal(br.route(q).k, 'dcost', q);
  const x = br.dayCost('2026-12-10');
  assert.equal(x.per, Math.round(33000 / 31)); assert.equal(x.dir, 7000); assert.equal(x.ex, 700); assert.equal(x.tot, Math.round(33000 / 31) + 7000);
  assert.match(br.answer('التكلفة يوم 10/12').say, /تكلفة يوم 10\/12\/2026: 8065 ج/);
});
test('renovation budget until 15 January', () => {
  assert.equal(br.route('ميزانية التجديدات').k, 'renov'); assert.equal(br.route('الأيام الفاضية في يناير').k, 'free');
  const r = br.renov(); assert.equal(r.jan, '2027-01-15'); assert.equal(r.cash, 80000); assert.equal(r.coll, 15000); assert.equal(r.sup, 5000);
  assert.match(br.answer('ميزانية التجديدات').say, /لحد 15\/01\/2027 \(التجديدات\): معاك في الخزن 80000 ج، وجاي من الحجوزات قبلها 15000 ج/);
});
test('the AI is given the P&L too', () => { assert.match(br.aiCtx(), /المكسب والخسارة آخر 11 شهور: إيراد 1100000/) });
