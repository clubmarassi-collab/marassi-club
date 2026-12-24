// Owner brain v1: owner-only, answers from the app's own data in Egyptian Arabic, read-only on bookings and money.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i);
const code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
function load({ owner = true, B = [], cfg = {} } = {}) {
  const window = {}, els = {};
  const document = { addEventListener() {}, getElementById: id => els[id] || null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, activeElement: null };
  const env = { S: { owner }, B, CFG: cfg, HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } },
    total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), today: () => T, addD, wdOf: () => 'خميس',
    money: a => a + ' ج', esc: s => String(s), pendOwn: b => !!b.discReq, toast() {}, go() {}, openBooking() {}, sv: async () => {}, obxFlush() {},
    navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {} };
  const k = Object.keys(env);
  new Function(...k, PXNOW + code)(...k.map(x => env[x]));
  return window.__brain;
}
const bk = o => ({ id: Math.random().toString(36).slice(2), no: 'MC-0001', gn: 'أحمد', hall: 'm', per: 'e', st: 'مبدئي', t: 30000, pays: [{ d: '2026-12-05', a: 10000 }], ...o });
test('free Thursday/Friday evenings per hall skip booked ones', () => {
  const br = load({ B: [bk({ date: '2026-12-24', hall: 'l' })] });  // Thu 24/12 Lamour booked
  const L = br.freeDays(7, 'l').map(x => x.d);
  assert.ok(!L.includes('2026-12-24')); assert.ok(L.includes('2026-12-25'));
});
test('Egyptian Arabic questions get answers from the data', () => {
  const br = load({ B: [bk({ date: '2026-12-26' }), bk({ date: '2027-01-10', hall: 'l', discReq: 5800, no: 'LM-0009' })] });
  assert.match(br.answer('ايه الايام الفاضيه في لامور؟').say, /فاضية/);
  assert.match(br.answer('الفلوس الباقيه على المبدئي كام').say, /2 حجز مبدئي باقي عليهم 40000 ج/);
  assert.match(br.answer('فيه حاجه مستنيه موافقتي؟').html, /طلب خصم 5800 ج[\s\S]*LM-0009/);
  assert.match(br.answer('المحصل الشهر ده').say, /20000/);
  assert.match(br.answer('الافراح الجايه').say, /فرح/);
  assert.match(br.answer('اسعار القاعات المنافسه').say, /مش بتنشر أسعارها/);
  assert.match(br.answer('ازيك').say, /اسألني عن/);
});
test('competitors: confirmed prices with source and date, missing ones marked', () => {
  const br = load({ cfg: { mkh: [{ n: 'قاعة أ', a: 'البدرشين', p: 25000, s: 'صفحة فيسبوك', d: '2026-12-20' }, { n: 'قاعة ب', a: 'المريوطية', p: 0 }] } });
  const a = br.answer('المنافسين في البدرشين').html;
  assert.match(a, /قاعة أ · البدرشين · 25000 ج · المصدر: صفحة فيسبوك · 20\/12\/2026/); assert.match(a, /قاعة ب · المريوطية · مفيش سعر معروف/); assert.match(a, /أفكار/);
});
test('owner only, read-only: no booking or money writes in the brain code', () => {
  assert.ok(/S&&S\.owner&&!S\.readonly/.test(code));
  assert.ok(!/\bput\(|\bdel\(|dbw\(|setCost\(/.test(code));
});
test('money/booking change: brain only prepares it; nothing saved without the window\'s own Save', { skip: /BRAIN_CHANGES=false/.test(code) && 'changes not switched on yet' }, () => {
  const B = [bk({ no: 'MC-0100', gn: 'محمود علي', date: '2027-02-04' })];
  const br = load({ B });
  const p = br.change('سجل دفعة ٣٠٠٠ على حجز MC-100'); assert.equal(p.k, 'pay'); assert.equal(p.a, 3000); assert.equal(p.b.no, 'MC-0100'); assert.match(p.txt, /04\/02\/2027/);
  assert.equal(br.change('سجل مصروف 500 كهربا').k, 'exp'); assert.equal(br.change('سجل مصروف 500 كهربا').a, 500);
  assert.equal(br.change('ضيف ايراد 1200').k, 'oth');
  assert.equal(br.change('عدل حجز محمود').b.no, 'MC-0100');
  assert.equal(br.change('عدل حجز MC-9999').k, 'none');
  assert.equal(br.change('الايراد كام الشهر ده'), null);
  const a = br.answer('سجل دفعة 3000 على حجز MC-0100');
  assert.match(a.html, /data-brgo=/); assert.match(a.say, /مش بحفظ حاجة لوحدي/);
});
test('home expenses «البيت»: day / week / month / year with details', () => {
  const br = load();
  // EXG is read from the page; pass it through a fresh load with EXG in scope
  const i2 = HTML.indexOf('/*BRAIN1'), j2 = HTML.indexOf('/*BRAIN1-END*/', i2), c2 = HTML.slice(i2, j2);
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} } };
  const EXG = [{ d: '2026-12-20', cat: 'البيت', i: 'صيدلية', a: 500, fs: 1, u: 'المالك', no: 'V-1' }, { d: '2026-12-15', cat: 'البيت', i: 'أكسجين', a: 1000, mt: 'cash', u: 'غادة' }, { d: '2026-11-02', cat: 'البيت', i: 'علاج', a: 300 }, { d: '2026-12-20', cat: 'أخرى', a: 99 }];
  const env = { S: { owner: true }, B: [], CFG: {}, HALLS: { m: { n: 'M', p: 1 }, l: { n: 'L', p: 1 } }, total: () => 0, paid: () => 0, today: () => '2026-12-20', addD, wdOf: () => '', money: a => a + ' ج', esc: s => String(s), pendOwn: () => false, toast() {}, go() {}, openBooking() {}, sv: async () => {}, obxFlush() {}, navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {}, EXG, PAYM: { cash: 'نقدي' } };
  const k = Object.keys(env); new Function(...k, PXNOW + c2)(...k.map(x => env[x]));
  const r = window.__brain.homeRep();
  assert.deepEqual([r.day, r.week, r.month, r.year], [500, 500, 1500, 1800]);   // week starts Saturday 19/12
  assert.match(r.rows[0], /20\/12\/2026 · صيدلية · 500 ج · خزنة المكتب · المالك · V-1/);
  assert.match(window.__brain.answer('مصاريف البيت كام').say, /الشهر ده 1500 ج/);
});
test('brain and attendance run inside the main script block, where S, B, EXG, ATT live (20/12: a separate <script> could not see them, so the 🧠 never showed)', () => {
  const s = HTML.indexOf("const S={route:'dashboard'"), e = HTML.indexOf('</script>', s);
  for (const m of ['/*BRAIN1', '/*AUTOATT1']) { const k = HTML.indexOf(m); assert.ok(k > s && k < e, m + ' inside the main block') }
});

test('understands many Egyptian-Arabic phrasings (staff money is not mistaken for attendance)', () => {
  const i3 = HTML.indexOf('/*BRAIN1'), j3 = HTML.indexOf('/*BRAIN1-END*/', i3), c3 = HTML.slice(i3, j3);
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, head: { appendChild() {} }, querySelector: () => null };
  const B = [bk({ no: 'MC-0100', gn: 'محمود علي', date: '2026-12-24' }), bk({ no: 'LM-0007', gn: 'كريم', hall: 'l', date: '2027-01-08', discReq: 6000 })];
  const EMP = [{ id: 'e1', n: 'نسمة', t: 'm', r: 6000, l: [{ d: '2026-12-05', a: 2000, k: 'pay' }] }, { id: 'e2', n: 'الأستاذة غادة', t: 'm', r: 7000, l: [] }];
  const env = { S: { owner: true }, B, CFG: {}, HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } }, total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), today: () => '2026-12-20', addD, wdOf: () => 'خميس', money: a => a + ' ج', ntM: a => String(a), esc: s => String(s), pendOwn: b => !!b.discReq, toast() {}, go() {}, openBooking() {}, sv: async () => {}, obxFlush() {}, navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {}, EMP, EXG: [], SUP: [{ n: 'المصور', x: 1 }], ATT: [{ d: '2026-12-20', e: 'e1', in: '12:05', inBy: 'تلقائي' }], loanBal: () => 0, sbT: s => s.x ? 4500 : 0, PAYM: {} };
  const k = Object.keys(env); new Function(...k, PXNOW + c3)(...k.map(x => env[x]));
  const R = q => window.__brain.route(q).k;
  for (const q of ['نسمه ليها كام فلوس اخر الشهر', 'نسمة هتقبض كام', 'باقي لنسمة كام', 'مرتبات الموظفين', 'غادة ليها كام']) assert.equal(R(q), 'staff', q);
  for (const q of ['نسمة جت امتى النهارده', 'مواعيد الحضور', 'مين حضر النهارده']) assert.equal(R(q), 'att', q);
  for (const q of ['فيه ايام فاضيه في لامور', 'الخميس الجاي متاح؟']) assert.equal(R(q), 'free', q);
  for (const q of ['مين باقي عليه فلوس', 'الحجوزات المبدئي عليها كام']) assert.equal(R(q), 'bal', q);
  for (const q of ['الموردين ليهم كام', 'المصور ليه كام']) assert.equal(R(q), 'sup', q);
  for (const q of ['حجز MC-100 عامل ايه', 'حجز محمود دفع كام']) assert.equal(R(q), 'bk', q);
  for (const q of ['فيه حاجه مستنياني', 'طلبات الخصم']) assert.equal(R(q), 'pend', q);
  for (const q of ['مصاريف البيت كام', 'صرفنا كام على الصيدليه']) assert.equal(R(q), 'home', q);
  for (const q of ['حصلنا كام الشهر ده', 'الطابعه مش شغاله']) assert.ok(['money', 'health'].includes(R(q)), q);
  const a = window.__brain.answer('نسمة ليها كام آخر الشهر؟');
  assert.match(a.say, /نسمة: مرتبها 6000 ج، اتصرف لها 2000 ج، والباقي لآخر الشهر 4000 ج/);
  assert.match(window.__brain.answer('الموردين ليهم كام').say, /4500/);
  assert.ok(window.__brain.staffAll().some(x => x.n == 'نسمة' && x.end == 6000));
});
