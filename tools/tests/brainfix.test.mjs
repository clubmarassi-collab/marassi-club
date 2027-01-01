// Owner brain, faults found on live use (22/12/2026): home safe, names, late payers, month names, one spending item, readable staff edits.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW, AUDT, AUDENV } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const B = [
  { id: 'a', no: 'MC-0001', gn: 'أحمد', hall: 'm', st: 'مؤكد', date: '2026-12-24', t: 40000, pays: [{ d: '2026-11-01', a: 20000 }] },
  { id: 'b', no: 'LM-0002', gn: 'سامي', hall: 'l', st: 'مبدئي', date: '2027-01-07', t: 20000, pays: [{ d: '2026-12-01', a: 5000 }] },
  { id: 'c', no: 'MC-0003', gn: 'كريم', hall: 'm', st: 'مبدئي', date: '2027-01-14', t: 30000, pays: [] },
  { id: 'd', no: 'MC-0004', gn: 'علي', hall: 'm', st: 'مبدئي', date: '2027-06-10', t: 30000, pays: [] },
  { id: 'e', no: 'MC-0005', gn: 'سعيد', hall: 'm', st: 'مؤكد', date: '2026-12-03', t: 30000, pays: [{ d: '2026-12-01', a: 30000 }] }];
const EMP = [{ id: 'e1', n: 'موظفة الحجوزات', t: 'm', r: 9000, hid: true, l: [{ d: '2026-12-05', a: 1000, k: 'sal' }] }, { id: 'e2', n: 'المحاسبة', t: 'm', r: 7000, l: [] }];
const EXG = [{ id: 'x1', d: '2026-12-10', cat: 'منظفات ومستلزمات', i: 'صابون', a: 300, mt: 'cash' }, { id: 'x2', d: '2026-11-10', cat: 'ضيافة وقهوة', i: 'بن', a: 200, mt: 'cash' }, { id: 'x3', d: '2026-12-11', cat: 'صيانة كهرباء', i: 'لمبات', a: 70, mt: 'cash' }];
const outs = () => EXG.map(e => ({ ...e, who: e.i })).concat([{ d: '2026-12-12', cat: 'شحن عداد كهرباء', who: 'عداد', a: 1500, mt: 'cash' }, { d: '2026-12-13', cat: 'دفعة لمورد', who: 'مورد', a: 5000, mt: 'cash' }]);
const audit = [
  { t: '2026-12-20T10:00:00Z', c: 'costs', d: 'exg', un: 'الاستاذه غاده', role: 'acc', ch: [{ p: '[id:q1]', o: null, n: '{"id":"q1","d":"2026-12-20","cat":"أخرى","i":"نقل","a":440,"no":"V-9","ts":"2026-12-20T10:00:00Z","u":"x","mt":"cash"}' }] },
  { t: '2026-12-20T11:00:00Z', c: 'costs', d: 'emp', un: 'الاستاذه غاده', role: 'acc', ch: [{ p: '[id:e1].l[no:V-8]', o: null, n: '{"d":"2026-12-20","a":880,"no":"V-8","mt":"cash"}' }] },
  { t: '2026-12-20T11:30:00Z', c: 'costs', d: 'cus', un: 'الاستاذه غاده', role: 'acc', ch: [{ p: '[id:z].pend', o: '1', n: null }, { p: '[id:z].cts', o: null, n: '2026' }] },
  { t: '2026-12-20T12:00:00Z', c: 'costs', d: 'att', un: 'الاستاذه نسمه', role: 'book', ch: [{ p: '[id:q]', o: null, n: '{}' }] },
  { t: '2026-12-20T12:30:00Z', c: 'bookings', d: 'a', un: 'الاستاذه نسمه', role: 'book', ch: [{ p: 'guests', o: '100', n: '200' }] }];
const q = { where: () => q, get: async () => ({ docs: audit.map(x => ({ data: () => x })) }) };
function load() {
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, head: { appendChild() {} }, querySelector: () => null };
  const auditSummary = ym => ({ mb: B.filter(b => b.date.startsWith(ym)), rv: 100000, ck: 0, oi: 0, dd: 30000, sal: 30000, gx: 6000, el: 4000, fx: 3000, smf: 0, net: 27000, byCat: {} });
  const env = { ...AUDENV, S: { owner: true }, B, CFG: {}, EMP, SUP: [], EXG, ATT: [], CUS: [], HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } },
    total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), today: () => T, addD, wdOf: () => 'خميس', money: a => a + ' ج', ntM: a => String(a), esc: s => String(s), pendOwn: () => false,
    dueOf: b => b.id == 'd' ? '2027-05-01' : '2026-12-15', auditSummary, dc: () => 7000, trzTotal: () => 50000, homeBal: () => 400000, outsAll: outs, insAll: () => [{ d: '2026-11-01', a: 20000, mt: 'cash', who: 'أحمد', cat: 'دفعة حجز' }], CH: ['cash'], PAYM: { cash: 'نقدي' }, chBal: () => 50000, tHM: () => '',
    LISTS: { exg: () => EXG, emp: () => EMP, cus: () => [], att: () => [] }, db: { collection: () => q }, toast() {}, lg() {}, navigator: { onLine: true, userAgent: 'x' }, document, window, setInterval() {}, setTimeout() {} };
  const k = Object.keys(env); new Function(...k, PXNOW + AUDT + code)(...k.map(x => env[x])); return window.__brain;
}
const br = load(), say = t => br.answer(t).say;
test('home safe: its own balance, apart from the halls\' safes and from home expenses', () => {
  assert.match(say('خزنة البيت فيها كام؟'), /خزنة البيت فيها 400000 ج.*50000 ج/);
  assert.match(say('مصاريف البيت كام'), /مصاريف البيت: /);
  assert.match(say('الخزنه فيها كام'), /خزنة البيت لوحدها 400000/);
  const c = br.ctx(); assert.match(c, /homesafe \| خزنة البيت[^\n]*400000/); assert.match(c, /cash \| الفلوس في خزن القاعة \| 50000/); assert.doesNotMatch(c, /كل الخزن/);
});
test('staff by first name, and the salary hidden from the accountant is shown to the owner', () => {
  assert.match(say('نسمة ليها كام اخر الشهر'), /موظفة الحجوزات \(نسمة\): المرتب 9000 ج، اتدفع 1000 ج، والباقي لآخر الشهر 8000 ج/);
  assert.match(say('غادة ليها كام'), /المحاسبة \(غادة\).*7000/);
  assert.equal(br.staffAll().length, 2);
});
test('late payers are only the ones past their date', () => {
  assert.match(say('مين متأخر في الدفع'), /3 حجز عدّى ميعاد السداد وباقي عليهم 65000 ج/);
  assert.match(say('الفلوس الباقية على المبدئي'), /3 حجز مبدئي باقي عليهم 75000 ج/);
});
test('month names, next month, this month and days', () => {
  assert.match(say('دخل كام في نوفمبر'), /^نوفمبر دخل 20000/);
  assert.match(say('كام فرح في يناير'), /^يناير 2027: فرحين$/);
  assert.match(say('كام فرح في يناير في لامور'), /فرح واحد/);
  assert.match(say('أفراح الشهر الجاي'), /^الشهر الجاي \(يناير 2027\): فرحين/);
  assert.match(say('كام فرح الشهر ده'), /^الشهر ده: فرحين، لسه منهم 1/);
  assert.match(say('فيه فرح بكره؟'), /مفيش أفراح بكره/);
  assert.match(say('الافراح الجايه'), /^الـ 14 يوم الجايين: فرح واحد/);
  assert.match(say('دخل كام في شهر 11'), /^نوفمبر/);
  assert.deepEqual(br.period('اتصرف كام يوم 5 ديسمبر'), { f: '2026-12-05', t: '2026-12-05', lb: 'يوم 05/12/2026' });
  assert.equal(br.period('امبارح').t, '2026-12-19'); assert.equal(br.period('الشهر اللي فات').f, '2026-11-01');
  assert.deepEqual(br.findBks('مين فرحه 7 يناير').map(b => b.no), ['LM-0002']);
  assert.match(say('هيدخل كام دفعات الشهر الجاي'), /لسه ما جاش/);
});
test('«على» is not a groom called «علي»', () => {
  assert.equal(br.findBks('اتصرف كام على النضافة').length, 0);
  assert.deepEqual(br.findBks('حجز علي').map(b => b.no), ['MC-0004']);
});
test('one spending item, not the whole month', () => {
  assert.match(say('دفعنا كام كهربا الشهر ده'), /الشهر ده اتصرف على الكهربا 1500 ج \(1 حركة\)/);
  assert.match(say('صرفنا كام على المنظفات الشهر ده'), /«منظفات ومستلزمات» 300 ج/);
  assert.match(say('اتصرف كام الشهر ده'), /اتصرف 6870 ج/);
});
test('staff edits read as words: no record ids or code', async () => {
  const r = await br.answer('الموظفين عدلوا ايه النهارده').later, h = r.html;
  assert.doesNotMatch(h, /\{"|\[id|costs|"id"|\bid:/);
  assert.match(h, /مصروف/); assert.match(h, /نقل[^<]*وبعد «440 ج/); assert.match(h, /موظفة الحجوزات[^<]*880 ج/); assert.match(h, /اتأكد استلامها/); assert.match(h, /المعازيم: قبل «100» وبعد «200»/);
  assert.match(r.say, /^4 تعديل/);
  const n = await br.answer('نسمة عدلت ايه النهارده').later; assert.match(n.say, /^1 تعديل/);
});
