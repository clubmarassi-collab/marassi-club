// Owner brain v3 (20/12): "what was spent today / what came in / full details of any booking" — Egyptian-Arabic phrasings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const PAYM = { cash: 'نقدي', insta: 'إنستاباي', wallet: 'محفظة إلكترونية', bank: 'تحويل بنكي' };
function load(extra = {}) {
  const window = {}, document = { addEventListener() {}, getElementById: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {} }), body: { appendChild() {} }, head: { appendChild() {} }, querySelector: () => null };
  const B = [
    { id: 'b1', no: 'MC-0100', gn: 'محمود علي', hall: 'm', per: 'e', st: 'مؤكد', date: '2026-12-24', t: 40000, disc: 2000, guests: 300, wast: 'ok', notes: 'العروسة عايزة زفة',
      pays: [{ d: '2026-11-02', a: 10000, mt: 'cash', no: 'R-00010', u: 'نسمة' }, { d: T, a: 5000, mt: 'insta', no: 'R-00055', u: 'نسمة' }] },
    { id: 'b2', no: 'LM-0007', gn: 'كريم حسن', hall: 'l', per: 'd', st: 'مبدئي', date: '2027-01-08', t: 20000, discReq: 5800, disc: 5800, pays: [{ d: '2026-12-19', a: 3000, mt: 'cash' }] },
    { id: 'b3', no: 'MC-0101', gn: 'محمود سامي', hall: 'm', per: 'e', st: 'مبدئي', date: '2027-02-04', t: 30000, pays: [] },
  ];
  const OUT = [{ d: T, a: 450, mt: 'cash', who: 'كهربا', cat: 'مصروف عام', ts: T + 'T10:15:00', u: 'نسمة' }, { d: T, a: 1200, mt: 'cash', fs: 1, who: 'صيدلية', cat: 'البيت', u: 'المالك' },
    { d: T, a: 2000, mt: 'insta', who: 'المصور', cat: 'دفعة لمورد' }, { d: '2026-12-19', a: 300, mt: 'cash', who: 'مياه', cat: 'مصروف عام' }, { d: '2026-12-01', a: 6000, mt: 'bank', who: 'نسمة', cat: 'مرتب شهري' }];
  const insAll = () => [].concat(...B.map(b => b.pays.map(p => ({ ...p, who: b.gn, ref: b.no, cat: 'دفعة حجز' })))).concat([{ d: T, a: 700, mt: 'wallet', who: 'لوكيشن تصوير', cat: 'إيراد تاني' }]);
  const env = { S: { owner: true }, B, CFG: {}, EMP: [], SUP: [], EXG: [], ATT: [], HALLS: { m: { n: 'Marassi Club', p: 30000 }, l: { n: 'Lamour', p: 20000 } },
    total: b => +b.t || 0, paid: b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0), P: b => b.pays || [], today: () => T, addD, wdOf: () => 'خميس', perN: p => p == 'd' ? 'نهاري' : 'مسائي',
    money: a => a + ' ج', esc: s => String(s), pendOwn: b => !!b.discReq, dueOf: b => addD(b.date, -20), tHM: ts => ts ? ts.slice(11, 16) : '',
    insAll, outsAll: () => OUT, CH: ['cash', 'insta', 'wallet', 'bank'], PAYM, chBal: c => ({ cash: 12000, insta: 8000, wallet: 700, bank: 50000 })[c],
    revRows: b => [['الباقة الأساسية', '', 1, 30000], ['دي جي', '', 1, 5000], ['شو فاير', 'عدد', 2, 300], ['كوشة هدية', '', 1, 0]],
    ADS: [{ id: 'a_dj', n: 'دي جي' }, { id: 'a_ph', n: 'تصوير' }], AQ: (b, x) => b.id == 'b1' ? { q: 1 } : null, itemSup: x => 's_' + x.id, supN: id => ({ s_a_dj: 'دي جي حمادة', s_a_ph: 'استوديو نور' })[id],
    toast() {}, go() {}, openBooking() {}, sv: async () => {}, obxFlush() {}, lg() {}, navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {}, ...extra };
  const k = Object.keys(env); new Function(...k, code)(...k.map(x => env[x]));
  return window.__brain;
}
const br = load();
test("today's money: spent, came in, by safe, with the details", () => {
  for (const q of ['ايه اللي اتصرف النهارده؟', 'صرفنا كام النهارده', 'المصاريف النهارده كام', 'المنصرف النهارده']) {
    const a = br.answer(q); assert.equal(br.route(q).k, 'money', q);
    assert.match(a.say, /النهارده اتصرف 3650 ج \(نقدي 450 ج، خزنة المكتب 1200 ج، إنستاباي 2000 ج\)/, q);
    assert.match(a.html, /10:15 · كهربا · مصروف عام · 450 ج · نقدي · نسمة/, q);
  }
  for (const q of ['الوارد النهارده كام؟', 'دخل كام النهارده', 'ايه اللي دخل الخزنة النهارده', 'الايراد النهارده', 'حصلنا كام النهارده']) {
    assert.equal(br.route(q).k, 'money', q); assert.match(br.answer(q).say, /النهارده دخل 5700 ج \(إنستاباي 5000 ج، محفظة إلكترونية 700 ج\)/, q);
  }
  const b = br.answer('حركة الخزنة النهارده'); assert.match(b.say, /دخل 5700 ج[\s\S]*اتصرف 3650 ج/);
  assert.match(br.answer('الخزنة فيها كام؟').say, /نقدي 12000 ج، إنستاباي 8000 ج، محفظة إلكترونية 700 ج، تحويل بنكي 50000 ج/);
});
test('other days and periods', () => {
  assert.match(br.answer('اتصرف كام امبارح').say, /^امبارح اتصرف 300 ج/);
  assert.match(br.answer('الوارد امبارح').say, /^امبارح دخل 3000 ج/);
  assert.match(br.answer('المصاريف يوم 1/12').say, /^يوم 01\/12\/2026 اتصرف 6000 ج \(تحويل بنكي 6000 ج\)/);
  assert.match(br.answer('اتصرف كام الشهر ده').say, /^الشهر ده اتصرف 9950 ج/);
  assert.match(br.answer('الوارد الاسبوع ده').say, /^الأسبوع ده \(من السبت\) دخل 8700 ج/);
  assert.match(br.answer('دخل كام الشهر اللي فات').say, /^الشهر اللي فات دخل 10000 ج/);
});
test('a question about money is never turned into a money change', () => {
  assert.equal(br.change('صرفت كام النهارده؟'), null);
  assert.equal(br.change('ايه اللي صرفته النهارده'), null);
  assert.equal(br.change('سجل مصروف 500 كهربا').k, 'exp');
});
test('full details of a booking, by number, by name, by day', () => {
  for (const q of ['تفاصيل حجز MC-100', 'حجز MC-0100', 'mc 100 عليه كام', 'بيانات حجز محمود علي', 'فرح يوم 24/12', 'مين حاجز مراسي يوم 24/12']) {
    const r = br.route(q); assert.equal(r.k, 'bk', q); assert.equal(r.b && r.b.no, 'MC-0100', q);
  }
  const a = br.answer('تفاصيل حجز MC-0100');
  assert.match(a.say, /الإجمالي 40000 ج، المدفوع 15000 ج، الباقي 25000 ج، والحالة مؤكد/);
  for (const re of [/Marassi Club · مسائي/, /المعازيم[\s\S]*300/, /الخصم[\s\S]*2000 ج/, /يتسدّد قبل 04\/12\/2026/, /جاهز للطباعة/, /مؤكد والرسايل بتوصل/,
    /دي جي \(5000 ج\)/, /شو فاير ×2 \(600 ج\)/, /كوشة هدية \(هدية\)/, /دي جي: دي جي حمادة ⚠️ لسه ما أكدش/, /02\/11\/2026 · 10000 ج · نقدي · R-00010 · نسمة/, /20\/12\/2026 · 5000 ج · إنستاباي/, /العروسة عايزة زفة/])
    assert.match(a.html, re);
  const c = br.answer('تفاصيل حجز LM-7'); assert.match(c.html, /مستني موافقتك قبل ما يتطبع/); assert.match(c.html, /5800 ج · مستني موافقتك/); assert.match(c.html, /Lamour · نهاري/);
});
test('more than one booking matches: list them and ask for the number', () => {
  const a = br.answer('حجز محمود'); assert.equal(br.route('حجز محمود').k, 'bk');
  assert.match(a.say, /لقيت 2 حجز/); assert.match(a.html, /MC-0100/); assert.match(a.html, /MC-0101/);
});
test('the AI gets today\'s money too', () => { assert.match(br.aiCtx(), /فلوس النهارده: دخل 5700[\s\S]*اتصرف 3650/) });

const AUD = [
  { t: '2026-12-20T09:15:00.000Z', c: 'bookings', d: 'b2', un: 'نسمة', role: 'staff', ch: [{ p: 'disc', o: '2000', n: '5800' }, { p: 'pays[no:R-00060].a', o: '3000', n: '2500' }] },
  { t: '2026-12-20T08:00:00.000Z', c: 'exg', d: 'exg', un: 'غادة', role: 'staff', ch: [{ p: '[id:x1].a', o: '450', n: '540' }] },
  { t: '2026-12-20T07:00:00.000Z', c: 'bookings', d: 'b1', un: 'المالك', role: 'owner', ch: [{ p: 'st', o: 'مبدئي', n: 'مؤكد' }] },
  { t: '2026-12-20T06:00:00.000Z', c: 'att', d: 'att', un: 'نسمة', role: 'staff', ch: [{ p: '[id:a].in', o: null, n: '12:00' }] }];
const db = { collection: () => ({ where() { return this }, get: async () => ({ docs: AUD.map(x => ({ data: () => x })) }) }) };
test('staff edits: who, when, what, old → new; owner and automatic attendance left out', async () => {
  const b2 = load({ db, auditIssues: () => [] });
  for (const q of ['مين عدل ايه النهارده', 'الموظفين عدلوا ايه', 'التعديلات النهارده', 'نسمة غيرت ايه']) assert.equal(b2.route(q).k, 'edits', q);
  assert.equal(b2.change('مين عدل ايه النهارده'), null);
  const a = b2.answer('التعديلات النهارده'); assert.ok(a.later);
  const x = await a.later;
  assert.match(x.say, /^2 تعديل من الموظفين النهارده/);
  assert.match(x.html, /نسمة[\s\S]*حجز LM-0007 \(كريم حسن\)[\s\S]*الخصم: من «2000» إلى «5800»[\s\S]*دفعة R-00060 · المبلغ: من «3000» إلى «2500»/);
  assert.match(x.html, /غادة[\s\S]*مصروف[\s\S]*x1 · المبلغ: من «450» إلى «540»/);
  assert.doesNotMatch(x.html, /المالك/); assert.doesNotMatch(x.html, /12:00/);
});
test('pending approvals (discount or edit) win over the edits list', () => {
  const b2 = load({ db });
  for (const q of ['فيه حاجه مستنية موافقتي', 'التعديلات اللي مستنيه موافقتي', 'ايه اللي لسه موفقتش عليه']) assert.equal(b2.route(q).k, 'pend', q);
  assert.match(b2.answer('فيه حاجه مستنية موافقتي').html, /طلب خصم 5800 ج[\s\S]*LM-0007/);
});
test('anything wrong: the accounts check, errors first, plus what waits for approval', () => {
  const b2 = load({ auditIssues: () => [{ lv: 'warn', t: 'دفعة من غير إيصال', d: 'MC-0100' }, { lv: 'info', t: 'ملاحظة' }, { lv: 'err', t: 'الإجمالي سالب', d: 'LM-0007', fix: 'راجع الخصم' }] });
  for (const q of ['فيه حاجه غلط؟', 'فيه اخطاء في الحسابات', 'افحص الحسابات']) assert.equal(b2.route(q).k, 'wrong', q);
  const a = b2.answer('فيه حاجه غلط؟');
  assert.match(a.say, /فيه 1 خطأ لازم يتصلّح و1 تنبيه، و1 حاجة مستنية موافقتك/);
  assert.ok(a.html.indexOf('الإجمالي سالب') < a.html.indexOf('دفعة من غير إيصال')); assert.doesNotMatch(a.html, /ملاحظة</);
  assert.equal(b2.route('الطابعه فيها مشكله').k, 'health');
});
test('one supplier by name: what he is owed and his last entries', () => {
  const b2 = load({ SUP: [{ n: 'دي جي حمادة', l: [{ k: 'p', d: '2026-12-10', a: 1500, mt: 'insta' }, { k: 'b', d: '2026-12-01', a: 3000, i: 'سماعات' }] }, { n: 'استوديو نور', l: [] }], sbT: s => s.n == 'دي جي حمادة' ? 2500 : 0 });
  for (const q of ['حمادة ليه كام', 'حساب استوديو نور']) assert.equal(b2.route(q).k, 'sup', q);
  const a = b2.answer('حمادة ليه كام'); assert.match(a.say, /دي جي حمادة ليه 2500 ج/); assert.match(a.html, /10\/12\/2026 · دفعة له · 1500 ج · إنستاباي/); assert.match(a.html, /مشتريات · 3000 ج · سماعات/);
  assert.match(b2.answer('حساب استوديو نور').say, /مالوش حاجة/);
});
