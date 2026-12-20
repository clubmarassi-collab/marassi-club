// Owner brain v3 (20/12): "what was spent today / what came in / full details of any booking" — Egyptian-Arabic phrasings.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
const T = '2026-12-20';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const PAYM = { cash: 'نقدي', insta: 'إنستاباي', wallet: 'محفظة إلكترونية', bank: 'تحويل بنكي' };
function load() {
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
    toast() {}, go() {}, openBooking() {}, sv: async () => {}, obxFlush() {}, lg() {}, navigator: { onLine: true }, document, window, setInterval() {}, setTimeout() {} };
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
