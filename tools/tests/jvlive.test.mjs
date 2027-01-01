// JVLIVE1 (24/12/2026): the owner's live voice call with the brain. Owner only, reads only, nothing private leaves, the mic always closes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { HTML, PXNOW, between, line } from './lib.mjs';
const a = HTML.indexOf('/*JVLIVE1'), b = HTML.indexOf('/* ---------- asking: the real AI first', a), L = HTML.slice(a, b), BR = HTML.slice(HTML.indexOf('/*BRAIN1'), HTML.indexOf('/*BRAIN1-END*/'));
const bk = o => ({ id: 'b' + o.no, gn: 'أحمد سعيد الششتاوي', bn: 'منى علي', gp: '01012345678', hall: 'm', per: 'e', st: 'مؤكد', t: 30000, pays: [{ d: '2026-12-01', a: 10000 }], ...o });
const loadWith = src => load(true, {}, src);
function load(owner = true, over = {}, src = BR) {
  const window = {}, store = {}, calls = [];
  const document = { addEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {}, classList: { toggle() {} } }), head: { appendChild() {} }, body: { appendChild() {} }, activeElement: null, documentElement: { style: {} } };
  const B = [bk({ no: 'MC-0018', date: '2026-12-24' }), bk({ no: 'LM-0007', hall: 'l', date: '2026-12-25', t: 17000, gn: 'كريم حسن', pays: [{ d: '2026-12-02', a: 17000 }] }), bk({ no: 'MC-0030', date: '2027-01-07', t: 28000 }), bk({ no: 'MC-0001', date: '2026-12-22', st: 'ملغي' })];
  const env = { S: { owner, logs: [] }, B, CFG: {}, EMP: [], SUP: [], EXG: [{ d: '2026-12-05', a: 7000, cat: 'صيانة' }], ATT: [], HALLS: { m: { n: 'Marassi Club', p: 25000 }, l: { n: 'Lamour', p: 15000 } }, total: b => b.t, paid: b => b.pays.reduce((x, p) => x + p.a, 0), today: () => '2026-12-24', addD: (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }, wdOf: () => 'الخميس', money: x => x + ' ج', ntM: x => (+x || 0).toLocaleString('en-US'), esc: String, pendOwn: () => false, toast() {}, go: r => calls.push('go ' + r), openBooking() {}, sv: async (...x) => calls.push('SAVE ' + x[0]), lg() {}, expModal: () => calls.push('expModal'), othModal() {}, payModal: id => calls.push('payModal ' + id), startWiz() {},
    auditSummary: ym => ({ mb: B.filter(b => b.date.startsWith(ym)), rv: 1000, dd: 0, sal: 0, gx: 0, el: 0, fx: 0, smf: 0, ck: 0, oi: 0, net: 0, byCat: {}, tIn: 0, tOut: 0 }), dc: () => 0, trzTotal: () => 80000, chBal: () => 50000, CH: ['cash'], PAYM: { cash: 'نقدي' }, sbT: () => 0, dueOf: () => '2026-12-04', insAll: () => [{ d: '2026-12-24', a: 500, who: 'أحمد سعيد الششتاوي', mt: 'cash' }], outsAll: () => [], auditIssues: () => [], perN: () => '', tHM: () => '', revRows: () => [], ADS: [], loanBal: () => 0, NAVALL: [['bookings', 'book', 'الحجوزات', 't'], ['sep']], DT: String,
    navigator: { onLine: true, userAgent: 'x' }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) } }, document, window, setInterval() {}, setTimeout() {}, ...over };
  const k = Object.keys(env); new Function(...k, PXNOW + 'const fixA=x=>+x.a||0;const empOff=(e,d)=>(e.off||[]).some(o=>o.d==d);' + src)(...k.map(x => env[x])); return { br: window.__brain, calls, store };
}
test('live call: owner only, and every way out closes the mic', () => {
  assert.ok(a > 0 && b > a); assert.match(L, /if\(!LV\.on\|\|!own\(\)\)\{if\(LV\.on\)lvEnd\(''\);return\}/); assert.match(L, /if\(!own\(\)\)return lvEnd\(''\)/); assert.match(L, /pagehide/); assert.match(L, /visibilitychange/); assert.match(L, /600e3\)lvEnd/);
  assert.match(BR, /function stopVoice\(\)\{if\(LV\.say\)lsayEnd\(false\);if\(LV\.on\)lvEnd\(''\)/); assert.match(BR, /BR\.open=false;stopVoice\(\);paint\(\)\}\}\}\)/); assert.match(L, /getTracks\(\)\.forEach\(t=>\{t\.onended=null;t\.stop\(\)\}\)/);
});
test('live call: tools answer nothing when it is not the owner', async () => { const { br } = load(false); assert.equal(await br.lv.tool('hall_data', { section: 'numbers' }), 'غير مسموح') });
test('live call: figures come from the system, with first names only', async () => {
  const { br } = load(); const all = await br.lv.tool('find_bookings', { from: '2026-12-01', to: '2026-12-31' }); assert.match(all, /عدد الحجوزات: 2\nمجموع الباقي عليهم: 20,000 ج\nمجموع المدفوع: 27,000 ج\nمجموع قيمة الحجوزات كلها: 47,000 ج\nأكبر باقي على حجز واحد: 20,000 ج، على: أحمد ومنى \(MC-0018\)/); assert.doesNotMatch(all, /الششتاوي|0101234|MC-0001/);
  assert.match(await br.lv.tool('find_bookings', { name: 'أحمد الششتاوي', hall: 'marassi' }), /عدد الحجوزات: 2/); assert.match(await br.lv.tool('find_bookings', { number: 'MC-18' }), /عدد الحجوزات: 1[\s\S]*MC-0018/); assert.match(await br.lv.tool('hall_data', { section: 'numbers' }), /جدول الأرقام/); assert.match(await br.lv.tool('money_period', { from: '2026-12-24' }), /دخل: 500 ج/);
});
test('live call: everything sent to Google passes the privacy scrub', () => {
  assert.match(L, /response:Object\.assign\(\{result:pvScrub\(String\(r\)\)/); assert.match(L, /function LSYS\(\)[\s\S]{0,400}return pvScrub\(/); assert.match(L, /lsay\(pvScrub\(q\)\)/); assert.match(L, /parts:\[\{text:pvScrub\(q\)\}\]/); assert.match(L, /LV\.say=pvScrub\(t\)/);
});
test('live call: opens windows filled in, never saves', async () => {
  const { br, calls } = load(); const r = await br.lv.tool('open_form', { kind: 'expense', amount: 500, note: 'نور' }); assert.match(r, /لسه مفيش حاجة اتسجلت/); await br.lv.tool('open_form', { kind: 'payment', amount: 100, booking: 'MC-0018' }); assert.deepEqual(calls, ['expModal', 'payModal bMC-0018']);
  assert.doesNotMatch(L, /\bsv\(|\bsave\(|sendWa|waSend|\.delete\(\)/); assert.equal((L.replace(E, '').match(/\.set\(/g) || []).length, 1, 'only his voice/language choice beside the key');
});
test('live call: free line only, gold only when asked, no film voice', () => {
  const { br } = load(); const s = br.lv.sys(), t = JSON.stringify(br.lv.tools()); assert.doesNotMatch(t, /googleSearch/); assert.match(s, /ما تفتحش كلام في الدهب والدولار/); assert.match(s, /تقلد صوت ممثل/); assert.match(L, /const LMOD='gemini-3\.8-live'/);
});
test('live call: language and voice choice is remembered', async () => { const { br, store } = load(); assert.deepEqual([br.lv.pref().v, br.lv.pref().l], ['Sadaltager', 'auto']); await br.lv.tool('set_language', { language: 'en' }); assert.equal(br.lv.pref().l, 'en'); assert.match(store.mc2jv, /"l":"en"/); assert.match(br.lv.sys(), /Speak only in English/) });
test('live call: spoken Egyptian numbers are matched to the system figures', () => {
  const { br } = load(), n = br.lv.nums; assert.ok(n('أربعمية وتلاتة وعشرين ألف وخمسمية جنيه').includes(423500)); assert.ok(n('عليه عشرين ألف جنيه').includes(20000)); assert.ok(n('أربع آلاف وسبعمية وخمسة وعشرون جنيه').includes(4725)); assert.ok(n('تسعمائة وخمسون جنيها').includes(950)); assert.ok(n('تلات مية جنيه').includes(300)); assert.ok(n('تسعة وعشرين ألف وثمانمية جنيه').includes(29800)); assert.ok(n('ثماني أفراح').includes(8)); assert.ok(n('مية وتلاتة').includes(103)); assert.deepEqual(n('دفعنا 7,600 سبع آلاف وستمية جنيه').filter(x => x != 7600), []); assert.ok(n('حوالي ستمية و أربعين جنيه').includes(640)); assert.ok(n('اتناشر ألف وربعمية وخمسين').includes(12450)); assert.ok(n('مليون ومتين ألف').includes(1200000)); assert.ok(n('You have 312,400 pounds').includes(312400)); assert.ok(n('ألفين وتلتمية').includes(2300)); assert.ok(n('يوصل لمية وعشرين ألف جنيه').includes(120000)); assert.ok(n('is three hundred twenty-two thousand one hundred pounds.').includes(322100)); assert.ok(n('one hundred sixty-three thousand five hundred fifty Egyptian pounds').includes(163550)); assert.deepEqual(n('You have three weddings this week, sir. One on Monday').filter(x => x >= 100), []);
});
test('live call: every amount is given with its Egyptian wording, and the wording reads back as the same amount', () => {
  const { br } = load(), { word, nums, num } = br.lv; assert.equal(word(423500), 'ربعمية وتلاتة وعشرين ألف وخمسمية'); assert.equal(word(17350), 'سبعتاشر ألف وتلتمية وخمسين'); assert.equal(word(3000), 'تلات آلاف'); assert.equal(word(2100), 'ألفين ومية');
  for (let i = 0; i < 4000; i++) { const n = i < 1500 ? i + 1 : Math.floor(Math.random() * 3e6) + 1; assert.ok(nums(word(n)).includes(n), n + ' ' + word(n) + ' ' + nums(word(n))) }
  assert.equal(num('الخزنة 423,500 ج يوم 2026-12-24 حجز MC-0018 سنة 2026'), 'الخزنة 423,500 (ربعمية وتلاتة وعشرين ألف وخمسمية) ج يوم 2026-12-24 حجز MC-0018 سنة 2026'); assert.match(L, /function lcheck/); assert.equal(num('مفتوح 15، خلص 640 ج يوم 23/12/2026 الساعة 10:05'), 'مفتوح 15 (خمستاشر)، خلص 640 (ستمية وأربعين) ج يوم 23/12/2026 الساعة 10:05');
});
/* 24/12: a monthly employee's advances were inside «اتصرف» and never named. Made-up names and amounts */
const EMPS = [{ id: 'e1', n: 'سامية', t: 'm', r: 7000, l: [{ d: '2026-12-03', a: 500, k: 'adv', m: '2026-12' }, { d: '2026-12-15', a: 700, k: 'adv', m: '2026-12' }, { d: '2026-12-10', a: 1000, k: 'sal', m: '2026-12' }, { d: '2026-12-20', a: 300, k: 'bon', m: '2026-12' }, { d: '2026-11-18', a: 400, k: 'adv', m: '2026-11' }] },
  { id: 'e2', n: 'رشيدة', t: 'm', r: 8000, l: [{ d: '2026-12-02', a: 600, k: 'adv', m: '2026-11' }] }, { id: 'e3', n: 'عامل البوابة', t: 'd', r: 200, c: 1, l: [{ d: '2026-12-01', a: 1000, k: 'adv', loan: 1, m: '2026-12' }, { d: '2026-12-22', a: 50, k: 'day', mt: 'loan', m: '2026-12' }] }];
const loanBal = e => e.l.filter(x => x.k == 'adv' && (x.loan || e.t == 'd')).reduce((t, x) => t + x.a, 0) - e.l.filter(x => x.mt == 'loan').reduce((t, x) => t + x.a, 0);
const SUPS = [{ id: 's1', n: 'مؤسسة النور للورد', l: [{ d: '2026-12-05', a: 2000, k: 'p' }] }], STF = { EMP: EMPS, SUP: SUPS, loanBal, ATT: [{ e: 'e1', d: '2026-12-24', in: '10:05' }], sbT: () => 0, supPay: () => 2000, supLoan: () => 0, supSoon: () => 0, supMon: (s, m) => ({ due: 0, buy: 0, pay: m == '2026-12' ? 2000 : 0 }) };
test('staff advances: each one named with its date, count and month, by first name in any spelling', async () => {
  const { br } = load(true, STF), t = n => br.lv.tool('person_account', { name: n });
  for (const n of ['سامية', 'ساميه', 'أستاذة سامية', 'السامية']) { const r = await t(n); assert.match(r, /سامية/); assert.match(r, /سلف: 2 بمجموع 1200 ج \(بتتخصم من المرتب\): 15\/12[^،]* 700 ج، 0?3\/12[^،]* 500 ج/); assert.match(r, /اتدفع: 1300 ج من غير السلف[^.]*\. الباقي: 4800 ج/); assert.match(r, /شهر نوفمبر: [^\n]*سلف: 1 بمجموع 400/); assert.match(r, /آخر سلفة: 15\/12/) }
  const g = await t('رشيده'); assert.match(g, /السلف: مفيش حاجة محسوبة على شهر ديسمبر، لكن فيه 600 ج يوم 0?2\/12[^\n]* محسوبة على شهر نوفمبر/); assert.match(g, /آخر سلفة: 0?2\/12[^\n]* 600 ج على شهر نوفمبر/);
  const w = await t('عامل البوابة'); assert.match(w, /سلفة باقية عليه[^\n]*950 ج/); assert.match(await t('النور'), /المورد: مؤسسة النور[\s\S]*آخر دفعة: [^\n]*2000 ج/); assert.match(await t('زكريا'), /مش لاقي[\s\S]*سامية/);
});
test('staff advances: the typed brain sees the same figures, and no old figure changed', async () => {
  const { br } = load(true, STF), s = await br.lv.tool('hall_data', { section: 'staff' }); assert.match(s, /سامية \| شهري \| 7300 \| 1200 \| 2 \| 1300 \| 4800 \| -/); assert.match(s, /عامل البوابة \| يومية \| [^\n]*\| 950/); assert.match(s, /سلفة 600 ج \(محسوبة على شهر نوفمبر\)/);
  const q = br.answer('سامية واخدة سلف كام'); assert.match(q.say, /سلف ديسمبر 1200 ج/); assert.match(br.answer('رشيدة واخدة سلف كام').say, /مفيش سلف متسجلة على شهر ديسمبر، وآخر سلفة/); assert.match(br.lv.sys(), /ما تقولش «مفيش» وتسكت/);
});
/* JVKNOW1 (24/12/2026): every kind of record can be asked about; totals come from the screens' own lists. Made-up data */
const KN = { ...STF, EXG: [{ d: '2026-12-04', a: 5200, cat: 'صيانة', i: 'تكييف', mt: 'cash' }, { d: '2026-12-14', a: 975, cat: 'صيانة', i: 'سباكة', mt: 'insta' }, { d: '2026-12-06', a: 780, cat: 'نظافة', i: 'عمال نضافة', mt: 'cash' }],
  outsAll: () => [{ d: '2026-12-04', a: 5200, cat: 'صيانة', who: 'تكييف', mt: 'cash' }, { d: '2026-12-14', a: 975, cat: 'صيانة', who: 'سباكة', mt: 'insta' }, { d: '2026-12-06', a: 780, cat: 'نظافة', who: 'عمال نضافة', mt: 'cash' }], METERS: { m: 'عداد Marassi Club' }, ELC: [{ d: '2026-12-20', mtr: 'm', r: 640 }, { d: '2026-12-21', mtr: 'm', a: 1500 }],
  TRF: [{ d: '2026-12-10', from: 'insta', to: 'cash', a: 4400 }], HOME: [{ d: '2026-12-11', k: 'in', a: 12000 }, { d: '2026-12-19', k: 'out', a: 3250 }], homeBal: () => 8750, CLS: [{ d: '2026-12-23', c: { cash: 41200 }, df: { cash: -50 } }], FIX: [{ n: 'إنترنت', a: 720, l: [{ d: '2026-12-03', a: 720, m: '2026-12' }] }], LOC: [{ no: 'PH-0001', gn: 'ميخائيل عبد الشهيد', date: '2026-12-27', f: '15:00', t: '17:00', a: 1200, pays: [{ a: 500 }] }], ADS: [{ n: 'شو فاير', p: 300, c: 0 }] };
test('all records: money found by word, with the app adding it up', async () => {
  const { br } = load(true, KN), t = (n, a) => br.lv.tool(n, a), r = await t('search_money', { text: 'الصيانة', from: '2026-12-01', to: '2026-12-31' }); assert.match(r, /إجمالي اللي اتصرف: 6175 ج في 2 حركة/); assert.match(r, /سباكة/); assert.doesNotMatch(r, /نضافة/);
  assert.match(await t('search_money', { text: 'نضافه' }), /780 ج في 1 حركة/); assert.match(await t('search_money', { text: 'نظافة' }), /780 ج في 1 حركة/); assert.match(await t('booking_details', { name: 'ميخائيل' }), /حجز لوكيشن تصوير PH-0001[^\n]*باقي 700 ج/); assert.match(await t('search_money', { text: 'كراسي' }), /مفيش حركات بالشروط دي/); assert.match(await t('search_money', { direction: 'out', min: 1000 }), /5200 ج في 1 حركة/); assert.match(await t('search_money', { direction: 'in' }), /500 ج في 1 حركة/);
});
test('all records: every other list answers, and a photo client goes out by first name only', async () => {
  const { br } = load(true, KN), t = (k, x) => br.lv.tool('records', { kind: k, ...x });
  assert.match(await t('transfers'), /4400 ج من/); assert.match(await t('home_safe'), /دلوقتي: 8750 ج[\s\S]*دخلها: 12000 ج[\s\S]*3250 ج/); assert.match(await t('meters'), /حوالي 2140 ج/); assert.match(await t('day_close'), /41200 ج \(فرق -50 ج\)/); assert.match(await t('fixed_monthly', { text: 'انترنت' }), /720 ج في 1 مرة/); assert.match(await t('attendance', { text: 'سامية' }), /1 يوم/); assert.match(await t('prices', { text: 'شو فاير' }), /300 ج/);
  const l = await t('locations'); assert.match(l, /ميخائيل[\s\S]*1200 ج دفع 500/); assert.doesNotMatch(l, /الشهيد/); assert.doesNotMatch(br.pvScrub('دفعة ميخائيل عبد الشهيد'), /الشهيد/); assert.match(await t('nothing'), /النوع ده مش معروف/);
});
test('all records: one booking in full, and questions about when and by whom it was booked', async () => {
  const { br } = load(true, { ...KN, costRows: () => [['جاتوه', '', 100, 20]], revRows: () => [['الباقة', '', 1, 30000], ['شو فاير', '', 2, 300]] }), r = await br.lv.tool('booking_details', { number: 'MC-18' }); assert.match(r, /حجز MC-0018/); assert.match(r, /شو فاير ×2/); assert.match(r, /جاتوه 2000 ج/); assert.doesNotMatch(r, /0101234/);
  assert.match(await br.lv.tool('booking_details', { number: 'MC-0555' }), /مش لاقي حجز/); assert.match(await br.lv.tool('find_bookings', { status: 'cancelled' }), /MC-0001/);
});
test('all records: the look-ups only read', () => { const k = BR.slice(BR.indexOf('/*JVKNOW1'), BR.indexOf('const KDAYS')); assert.ok(k.length > 5000); assert.doesNotMatch(k, /\bsv\(|\b(B|EMP|SUP|EXG|OTH|TRF|HOME|CUS|ELC|LOC|FIX|CLS|ATT|ADJ|ADS)\.(push|splice|unshift)\(|\.(set|update|delete)\(|\blg\(/) });
/* the staff discount limit is the season's own inside a season; the real SEAS/seasOf/discMx are taken from the page */
test('all records: the discount limit is given for each season with its dates', async () => {
  const src = ['const SEAS=', 'const seasOf=', 'const discMx='].map(k => { const i = HTML.indexOf(k); assert.ok(i > 0, k); return HTML.slice(i, HTML.indexOf('\n', i)) }).join('\n'), fns = CFG => new Function('CFG', src + ';return {SEAS,discMx}')(CFG);
  const ask = async CFG => { const { br } = load(true, { ...KN, CFG, ...fns(CFG) }); const r = [await br.lv.tool('records', { kind: 'prices' }), await br.lv.tool('records', { kind: 'discounts' }), await br.lv.tool('hall_data', { section: 'numbers' }), br.ctx()]; return r };
  for (const r of await ask({ discMax: 3000, seas: [{ f: '2027-03-09', t: '2028-01-27', dm: 5000 }] })) assert.match(r, /أقصى خصم للموظفين من غير موافقتك: 3000 ج للأفراح اللي بره المواسم، و5000 ج للأفراح اللي تاريخها من 0?9\/0?3\/2027 لـ 27\/0?1\/2028/);
  for (const r of await ask({ discMax: 3000, seas: [{ f: '2027-03-09', t: '2028-01-27', dm: '' }, { f: '2028-06-01', t: '2028-08-31', dm: 0 }] })) assert.match(r, /3000 ج للأفراح اللي بره المواسم، و3000 ج للأفراح اللي تاريخها من [^،]*2027[^،]*2028، و0 ج للأفراح اللي تاريخها من [^\n]*2028/);
  for (const CFG of [{ discMax: 3000 }, { discMax: 3000, seas: [] }]) for (const r of await ask(CFG)) assert.match(r, /من غير موافقتك: 3000 ج لكل الأفراح/);
});
test('all records: a hall price inside a season is the season\'s own, else the normal one', async () => {
  const src = ['const SEAS=', 'const seasOf=', 'const seasNew=', 'const hallP='].map(k => { const i = HTML.indexOf(k); return HTML.slice(i, HTML.indexOf('\n', i)) }).join('\n'), HALLS = { m: { n: 'Marassi Club', p: 25000 }, l: { n: 'Lamour', p: 15000 } }, f = CFG => new Function('CFG', 'HALLS', 'B', PXNOW + 'const pxB=(k,b,c)=>c;' + src + ';return {SEAS,hallP}')(CFG, HALLS, []);
  const ask = async CFG => { const { br } = load(true, { ...KN, CFG, SEAS: f(CFG).SEAS, discMx: () => 0 }); return [await br.lv.tool('records', { kind: 'prices' }), await br.lv.tool('hall_data', { section: 'numbers' })] }, C = { discMax: 0, seas: [{ f: '2027-03-09', t: '2028-01-27', m: 30000, l: '', at: '2026-01-01' }] };
  const h = f(C).hallP, b = x => ({ hall: x, date: '2027-05-01', cts: '2026-12-24' }); assert.deepEqual([h(b('m')), h(b('l'))], [30000, 15000]);
  for (const r of await ask(C)) assert.match(r, /أسعار المواسم[^\n]*2027 لـ [^\n]*2028: Marassi Club 30000 ج، Lamour 15000 ج/); for (const r of await ask({ discMax: 0 })) assert.doesNotMatch(r, /أسعار المواسم/);
});
/* JVEAR1 (24/12/2026, «خليه شغال علي طول انه يسمع من غير ما ادوس حاجه» + «و ميكتبش انا بقوله ايه» + «و لا يكتبلي») */
const E = HTML.slice(HTML.indexOf('/*JVEAR1'), HTML.indexOf('/*JVEAR1-END*/'));
test('name listening: owner only, on his own devices by itself, closes at once when he locks', () => {
  const { br, store } = load(); assert.equal(br.ear.pref(), false); store.mc2trust = '1'; assert.equal(br.ear.pref(), true); store.mcEar = '0'; assert.equal(br.ear.pref(), false);
  assert.match(E, /earWant=\(\)=>own\(\)&&earPref\(\)/); assert.match(E, /function earChunk\(pcm,rms\)\{if\(!EAR\.on\)return;if\(!own\(\)\)\{earOff\(\);return\}/); assert.match(E, /function earTick\(\)\{if\(!own\(\)\)\{if\(EAR\.on\)earOff\(\);return\}/); assert.match(E, /earPhone\(\)&&document\.hidden&&EAR\.on\)earOff/);
});
test('name listening: nothing leaves the device before the name', () => {
  assert.doesNotMatch(E, /WebSocket|lsend\(|laud\(|SpeechRecognition\b(?!\|)|XMLHttpRequest|sendBeacon|db\.|localStorage\.setItem\('(?!mcEar)/); assert.equal((E.match(/fetch\(/g) || []).length, 1, 'only the model files'); assert.match(E, /cdn\.jsdelivr\.net\/gh\/clubmarassi-collab\/marassi-club@'\+EARV/); assert.match(E, /EARV='[0-9a-f]{40}',EARH=\['[0-9a-f]{64}','[0-9a-f]{64}'\]/); assert.match(E, /if\(d!=h\)throw/);
  const W = new Function('return ' + E.match(/const EARW=("(?:[^"\\]|\\.)*")/)[1])(); new Function(W); assert.doesNotMatch(W, /fetch|WebSocket|importScripts|indexedDB/);
});
test('name listening: loads after the first screen, and a noisy room cannot spend the free limit', () => {
  assert.match(E, /setInterval\(earTick,2000\);earTick\(\)\},8000\)/); assert.match(E, /EAR\.n\.length>=\(hushed\(\)\?60:30\)/); assert.match(E, /EAR\.empty>=5\?1800e3/); assert.match(L, /now-LV\.last>\(LV\.hd/); assert.match(L, /now-A>40000\|\|\(LV\.na\|\|0\)>=4\)return lvEnd\(''\)/);
});
test('name listening: his call comes before the waiting welcome, and Jarvis never answers in a third language', () => { assert.match(E, /H\.waiting\(\)\)H\.cancel\(\)/); assert.match(HTML, /waiting:\(\)=>!!PEND,cancel:/); assert.match(L, /لو لغة تانية خالص يبقى السمع غلط/) });
test('voice talk is not written: his words and the answer stay off the screen and out of the list', () => {
  assert.match(L, /lv:true,qh:true\};LV\.it=it;/); assert.doesNotMatch(L.slice(L.indexOf('function litem'), L.indexOf('function lheard')), /BR\.log\.push/); assert.match(BR, /if\(voice&&!hrd&&it\.a\)lnosound\(1\)/); assert.match(L, /vDiag\('lv-fix','n'\+bad\.length\)/); assert.doesNotMatch(BR, /vDiag\([^;]{0,60}(it\.q|it\.ai|bad\.join|un\.join)/);
});
test('name listening: a trusted device keeps it after the owner locks; an untouched device never turns it on', () => {
  const { br, store } = load(); br.ear.tick(); assert.equal(store.mcEar, undefined); store.mc2trust = '1'; br.ear.tick(); assert.equal(store.mcEar, '1'); delete store.mc2trust; assert.equal(br.ear.pref(), true);
  const b = load(); b.store.mc2trust = '1'; b.store.mcEar = '0'; b.br.ear.tick(); assert.equal(b.store.mcEar, '0', 'his own off stays off');
  const c = load(false); c.store.mc2trust = '1'; c.br.ear.tick(); assert.equal(c.store.mcEar, undefined, 'nothing is remembered while the owner account is closed');
});
test('figures guard: off for now; when on, a name-call on an untouched device gives no figures', async () => {
  const G = /const EARG=(\d+),/; assert.equal(+BR.match(G)[1], 0);
  const on = loadWith(BR.replace(G, 'const EARG=10,')), LV = on.br.lv.LV, E1 = on.br.ear.EAR; LV.auto = true; E1.act = Date.now() - 11 * 60e3;
  for (const [n, a] of [['hall_data', { section: 'numbers' }], ['money_period', { from: '2026-12-01', to: '2026-12-31' }], ['person_account', { name: 'x' }], ['booking_details', { number: 'MC-0018' }], ['search_money', {}], ['records', { kind: 'prices' }], ['open_screen', { screen: 'expenses' }], ['find_bookings', { owes_only: true }]]) { const r = await on.br.lv.tool(n, a); assert.match(r, /المس الشاشة/, n); assert.doesNotMatch(r, /\d,\d{3}/, n) }
  const w = await on.br.lv.tool('find_bookings', { from: '2026-12-01', to: '2026-12-31' }); assert.match(w, /عدد الأفراح: 2/); assert.doesNotMatch(w, /\d,\d{3}|جنيه|الباقي/);
  E1.act = Date.now(); assert.match(await on.br.lv.tool('find_bookings', { from: '2026-12-01', to: '2026-12-31' }), /مجموع الباقي عليهم: 20,000/, 'one touch lifts it'); E1.act = 0; LV.auto = false; assert.match(await on.br.lv.tool('find_bookings', { from: '2026-12-01', to: '2026-12-31' }), /20,000/, 'the mic button is a touch');
});

/* the real listening code with a made-up window, clock and room */
function ears() {
  const src = E.slice(E.indexOf('const earMin='), E.indexOf('/* a voice has a pitch (75')) + E.slice(E.indexOf('function earTalk('), E.indexOf('function earChunk(')), w = {}, EAR = {}, S = {}, BR = {}, V = {}, log = [];
  const f = new Function('window', 'document', 'navigator', 'Date', 'own', 'EAR', 'BR', 'V', 'S', 'vDiag', 'earVoiced', 'lvCan', 'lvStart', 'recStart', 'ltalk', 'const hushed=()=>!!EAR.quietTest;' + src + ';return {talk:earTalk,open:earOpen}')({ get screenX() { return w.sx }, screenY: 0 }, { get hidden() { return w.hidden }, hasFocus: () => w.focus }, { userAgent: 'MarassiClub/1 Electron/39', onLine: true }, { now: () => w.now }, () => w.own, EAR, BR, V, S, (a, b) => log.push(a + ' ' + b), () => w.voiced, () => true, () => {}, () => {}, () => {});
  const reset = () => { for (const o of [EAR, BR, V]) for (const k in o) delete o[k]; Object.assign(w, { now: 1e9, sx: 0, hidden: false, focus: true, own: true, voiced: true }); log.length = 0; f.open() };
  return { f, w, EAR, S, log, reset, talk: (rms, n = 12) => { for (let i = 0; i < n; i++) if (f.talk([], rms, .0001)) return true; return false } };
}
/* 25/12 (owner: «معلق و بيهنج جارفيز», «و ليه بيكتب الي بقوله انا قولت ميكتبش», «من غير ما اقول اسمه») */
test('voice talk: no way of listening writes his words or the answer', () => {
  assert.equal((BR.match(/lshow\(/g) || []).length, 2, 'only its definition and a question he typed'); assert.match(BR, /function lvText\(q\)\{lhush\(\);ldone\(\);const it=litem\(\);it\.qh=false;lshow\(it\)/);
  const h = BR.match(/function hint\([^\n]*/)[0]; assert.doesNotMatch(h, /placeholder=t/); const d = BR.match(/function dictate\(\)\{[^\n]*/)[0]; assert.doesNotMatch(d, /focus|\.value=/);
  const sr = BR.slice(BR.indexOf('function srListen'), BR.indexOf('async function hear') > BR.indexOf('function srListen') ? BR.indexOf('async function hear') : BR.indexOf('function srListen') + 4500); assert.doesNotMatch(sr, /i\.value=\(/); assert.match(L, /<span class="sr"><\/span>/);
});
test('constant phone-mic noise is not talk: nothing is sent, his voice still is, and the line is not kept busy', () => {
  const { br } = load(); const f = br.lv.floor, o = {}; let nf; for (let i = 0; i < 200; i++) nf = f(o, .02 + .002 * Math.sin(i)); assert.ok(nf > .017 && nf < .0225, 'learns the hiss'); assert.ok(.021 < nf * 2, 'the hiss stays below the bar'); assert.ok(.08 > nf * 2, 'his voice passes');
  for (let i = 0; i < 100; i++) nf = f(o, i % 5 < 3 ? .12 : .02); assert.ok(nf < .03, 'long talk does not become the floor');
  assert.match(L, /audioStreamEnd:true/); assert.match(L, /START_SENSITIVITY_HIGH/); assert.match(L, /now-LV\.gs<1200\)laud\(new Int16Array\(640\)\)/);
});
test('speech check on the device: a voice passes, hiss and a click do not', () => {
  const { br } = load(), v = br.ear.voiced, mk = g => Int16Array.from({ length: 640 }, (_, i) => g(i)); assert.equal(v(mk(i => 4000 * Math.sin(2 * Math.PI * 140 * i / 16000) + 2000 * Math.sin(2 * Math.PI * 280 * i / 16000))), true);
  let hits = 0, r = 7; const rnd = () => { r = (r * 16807) % 2147483647; return r / 2147483647 - .5 }; for (let k = 0; k < 100; k++) if (v(mk(() => 4000 * rnd()))) hits++; assert.ok(hits < 5, 'hiss ' + hits); assert.equal(v(mk(i => i == 300 ? 20000 : 0)), false);
});
test('no freeze: one line at a time, every wait has an end, dead mic and dead speaker are seen', () => {
  assert.match(L, /function lvOpen\(first\)\{try\{LV\.ws&&LV\.ws\.close\(\)\}/); assert.match(L, /LV\.gen\+\+;try\{ws\.close\(\)\}catch\(_\)\{\}lvLost\(0,'timeout'\)/); assert.match(L, /if\(LV\.on&&LV\.gen==g\)lvOpen/); assert.match(L, /Promise\.race\(\[rd\?bmemo\(\(\)=>ltool\(f\.name,f\.args\)\):ltool\(/); assert.match(L, /now-Math\.max\(it\.t0,LV\.last\)>5000\)\{vDiag\('lv-sorry'/, 'a second silence has an end too'); assert.match(L, /'lv-stall','mic'/); assert.match(L, /'lv-stall','speaker /); assert.match(L, /'lv-stall','answer'/); assert.match(E, /'ear-stall'/); assert.match(E, /devicechange/); assert.match(BR, /srOk=\(\)=>.*Electron\|MarassiClub/);
});
test('any screen in front of him: he talks without the name; hidden, minimised or another program for a minute: only the name', () => {
  assert.match(L, /LV\.auto==2&&!earOpen\(\)&&!\(!document\.hidden&&\(LV\.src\.size\|\|LV\.tool\)\)\)return lvEnd\(''\)/); assert.match(L, /if\(LV\.auto==2&&!earOpen\(\)\)return;/); assert.match(E, /EAR\.emp2>=5/); assert.doesNotMatch(E, /BR\.open/, 'no special screen');
  const X = ears(); for (const route of ['dashboard', 'bookings', 'expenses', 'more']) { X.reset(); X.S.route = route; assert.equal(X.talk(.003), true, route) }
  X.reset(); X.w.focus = false; X.w.now += 20e3; assert.equal(X.talk(.003), true, '20 s in another program'); X.reset(); X.w.focus = false; X.w.now += 61e3; assert.equal(X.talk(.003), false); assert.ok(X.log.some(l => /^ear-skip focus/.test(l)));
  X.reset(); X.w.sx = -32000; assert.equal(X.talk(.003), false, 'minimised'); X.reset(); X.w.hidden = true; assert.equal(X.talk(.003), false, 'hidden'); X.reset(); X.w.own = false; assert.equal(X.f.open(), false, 'locked'); assert.match(E, /return\}earSeen\(\);/, 'the last use is noted also when nobody talks'); assert.match(E, /addEventListener\('blur',\(\)=>\{EAR\.foc=Date\.now\(\)\}\)/);
});
test('his quiet phone mic opens it, also with half-second holes; hiss, knocks and typing do not', () => {
  const X = ears(); X.reset(); assert.equal(X.talk(.0014, 6), true, 'peak 0.017 voice level'); X.reset(); let ok = false; for (let i = 0; i < 40 && !ok; i++) ok = X.f.talk([], i % 16 < 6 ? .003 : .0001, .0001); assert.equal(ok, true, 'holes');
  X.reset(); X.w.voiced = false; assert.equal(X.talk(.05, 60), false, 'no pitch: hiss, fan, paper'); X.reset(); for (let i = 0; i < 60; i++) assert.equal(X.f.talk([], i % 20 ? .0001 : .2, .0001), false, 'knocks');
  X.reset(); X.EAR.kd = X.w.now - 500; assert.equal(X.talk(.003), false, 'typing'); X.w.now += 2500; assert.equal(X.talk(.003), true); X.reset(); assert.equal(X.talk(.0008, 40), false); assert.ok(X.log.some(l => /^ear-skip quiet/.test(l))); assert.equal(X.log.filter(l => /skip/.test(l)).length, 1, 'one word in 30 s at most');
});
test('a quiet mic: the whole sentence is brought up by the same amount, the first word too', () => {
  const { br } = load(), { LV } = br.lv; LV.pk = .0045; const o = br.lv.amp(Int16Array.from([100, -100, 3000])); assert.ok(o[0] > 1400 && o[0] < 1700); assert.equal(o[1], -o[0]); assert.equal(o[2], 32767); LV.pk = .09; const p = Int16Array.from([5]); assert.equal(br.lv.amp(p), p, 'a normal mic is left alone');
  assert.match(L, /if\(tail\)LV\.pre=tail\.map\(lamp\)/); assert.match(E, /LV\.pre\.push\(lamp\(pcm\)\)/); assert.match(L, /pk:tail\?EAR\.pk\|\|0:0/);
});
test('the line never closes on a word he has just started, and hears him right after a quiet close', () => {
  assert.match(L, /if\(LV\.auto&&LV\.ready&&\(now-LV\.quiet>2500\|\|now-LV\.last>45e3\)/); assert.match(E, /EAR\.mute=n\+\(LV\.src\.size\|\|BR\.speaking\|\|V\.ctx\|\|LV\.say\|\|n<\(LV\.et\|\|0\)\+1200\?900:1\)/);
});
test('staying silent is not counted as an answer, and it never greets', () => {
  const { br } = load(), { LV } = br.lv, S = br.lv.said; const run = (...x) => { LV.it = null; x.forEach(t => S(t)); return LV.it }; assert.equal(run('...', ' ').ai, ''); const n = run('<no ', 'speech>{pause***'); assert.equal(n.ai, ''); assert.equal(run('<', 'no speech>').nos, 1); for (const x of [['(صمت)'], ['(', 'صمت)'], ['[سكوت]'], ['I will remain silent.'], ['(silence)']]) assert.equal(run(...x).nos, 1, x.join('')); assert.equal(run('لا، مفيش').ai, 'لا، مفيش'); assert.equal(run('صرفنا', ' تلاتة').ai, 'صرفنا تلاتة');
  assert.match(L, /LV\.src\.size&&!\(LV\.it&&LV\.it\.nos\)\|\|LV\.tool/); assert.match(L, /ما ترحّبش وما تعرّفش نفسك أبدًا/);
});
test('a talk that ended wrongly never leaves it deaf', () => {
  const F = E.match(/function earFree\(\)\{[\s\S]*?\n(?=function earTick)/)[0]; let now = 1e9; const BR = { call: true }, V = {}, LV = {}, EAR = {}, log = []; const f = new Function('Date', 'BR', 'V', 'LV', 'EAR', 'earBusy', 'vDiag', 'lsayEnd', 'recStop', F + ';return earFree')({ now: () => now }, BR, V, LV, EAR, () => LV.on || !!LV.say || BR.call || BR.speaking || !!V.ctx, a => log.push(a), () => { LV.say = '' }, () => { V.ctx = null });
  for (let i = 0; i < 25; i++) { f(); now += 2000 } assert.equal(BR.call, false); assert.deepEqual(log, ['ear-free']); BR.speaking = true; for (let i = 0; i < 20; i++) { f(); now += 2000 } assert.equal(BR.speaking, true, 'a long answer is left alone'); LV.on = true; BR.speaking = false; BR.call = true; for (let i = 0; i < 60; i++) { f(); now += 2000 } assert.equal(BR.call, true, 'a live call is not touched');
});
test('the line lost in a talk that opened by itself: one question the older way, then it listens again', () => {
  assert.match(L, /LV\.off=Date\.now\(\)\+\(quota\?300e3:20e3\)/); assert.match(L, /if\(au\)\{V\.auto=1;EAR\.next2=Date\.now\(\)\+4e3\}BR\.call=!au;/); assert.match(BR, /const au=V\.auto;V\.auto=0;/);
});
test('answering never pulls the screen from something he is typing, and the listening sign does not restyle the page', () => {
  assert.match(L, /if\(\/\^open_\/\.test\(n\)&&LV\.auto==2&&!BR\.open\)/); assert.match(L, /ما تفتحش شاشة ولا شباك غير لو طلب بنفسه/); assert.doesNotMatch(HTML, /jvhear/); assert.match(HTML, /#view \.jvcore\.hear::after/);
});
test('its own voice coming back is not a question', () => {
  const { br } = load(), { LV } = br.lv; LV.la = 'صرفنا النهارده تلات آلاف وخمسمية جنيه كهربا المكتب'; LV.et = Date.now(); assert.equal(br.lv.own('صرفنا النهارده تلات آلاف'), true); assert.equal(br.lv.own('مين عليه فلوس الأسبوع ده'), false); LV.et = Date.now() - 9000; assert.equal(br.lv.own('صرفنا النهارده تلات آلاف'), false);
});

test('a talking office: at most 40 openings an hour that were not for it, then the name again; answered ones do not count', () => {
  const X = ears(); X.reset(); let n = 0; for (let i = 0; i < 60; i++) { X.w.now += 30e3; if (X.talk(.003)) n++ } assert.equal(n, 40); assert.ok(X.log.some(l => /^ear-skip limit/.test(l))); X.w.now += 3600e3; assert.equal(X.talk(.003), true); assert.match(E, /else if\(EAR\.t2\)EAR\.t2\.pop\(\);return\}/);
});

test('opened by talk: sound waits for its first word, and sound without words is never played', () => {
  let T = []; const { br } = load(true, { setTimeout: f => T.push(f), clearTimeout: i => { if (i > 0) T[i - 1] = null } }, BR.replace('function lplay(d,mt){', 'function lplay(d,mt){LV.played=(LV.played||0)+1;return;').replace('function lbar(){', 'function lbar(){return;')), { LV, hold, free, said } = br.lv;
  const set = a => { free(false); Object.assign(LV, { on: true, auto: a, it: null, played: 0, hqo: 0, hq: [] }); T = [] }, fire = () => { const q = T; T = []; q.forEach(f => f && f()) };
  set(2); hold('a'); hold('b'); assert.equal(LV.played, 0); said('صرفنا'); assert.equal(LV.played, 2); hold('c'); assert.equal(LV.played, 3, 'then straight through');
  set(2); hold('a'); said('<no speech>'); hold('b'); assert.equal(LV.played, 0); assert.equal(LV.hq.length, 0, 'silence stays silent');
  set(2); hold('a'); said('...'); said('---'); said('\u200b'); hold('b'); assert.equal(LV.played, 0); assert.equal(LV.hqt, -1);
  set(2); hold('a'); T.slice(-1)[0](); assert.equal(LV.played, 1, 'still talking, words late: plays after 0.7 s'); set(2); hold('a'); LV.hqe = 1; T.slice(-1)[0](); assert.equal(LV.played, 0, 'the turn is over and no word came: not played'); set(2); hold('a'); said('To ensure compliance, no'); assert.equal(LV.played, 0); set(1); hold('a'); assert.equal(LV.played, 1, 'a call he opened himself is not held');
  assert.match(L, /if\(LV\.hqt==-1\)lfree\(false\);LV\.hqo=0;LV\.hqe=1/);
});

test('he cuts in while it talks: the first word goes with the rest, its own sound does not', () => {
  const src = L.slice(L.indexOf('function lfloor('), L.indexOf('/* its own answer coming back')), sent = []; let now = 1e9;
  const LV = { on: true, auto: 2, ready: true, src: { size: 1 }, got: 0, nf: .0002, pk: .02, ws: {} }, f = new Function('LV', 'Date', 'own', 'earOpen', 'lvEnd', 'lvSet', 'laud', 'lsend', src + ';return lchunk')(LV, { now: () => now }, () => true, () => true, () => {}, () => {}, u => sent.push(u[0]), () => {});
  const go = (n, rms, tag) => { for (let i = 0; i < n; i++) { now += 40; f(Int16Array.from([tag]), rms) } };
  go(60, .001, 1); assert.equal(sent.filter(x => x).length, 0, 'echo is not sent'); const at = sent.length; go(8, .02, 100); const got = sent.slice(at).filter(x => x >= 100); assert.equal(got.length, 8, 'every piece of his word: ' + got.length);
});
/* 25/12/2026: «ليه كام» for a supplier = what the suppliers screen says is left for the month, and an older account paid this month is named apart. The screen's own functions run here; names and amounts are made up */
const SM = new Function('supAcc', 'SUP', line('const supBefore=') + '\n' + between('const supMonAll=', 'a.d>c.d?1:0)}};') + '\n' + between('const supMonTab=', 'none:L.filter(z=>!on(z)).map(z=>z.n)}};') + '\n' + line('const supPayFor=') + '\nreturn {supMonAll,supMonTab,supPayFor}');
const wd = (id, date, amt) => ({ b: { id, date }, amt, done: date <= '2026-12-24' });
const DEC = ['2026-12-03', '2026-12-10', '2026-12-17'], LATE = ['2026-12-27', '2026-12-29', '2026-12-31'];
function supEnv(sup, rows) { const f = SM(x => rows[x.id] || [], sup), old = x => (x.l || []).filter(e => e.k == 'p' && !e.ln).reduce((t, e) => t + e.a, 0); return { f, env: { ...STF, SUP: sup, ...f, supKind: x => x.kind || 'svc', supSoon: x => (rows[x.id] || []).filter(z => !z.done).reduce((t, z) => t + z.amt, 0), supPay: old, supLoan: x => (x.l || []).filter(e => e.k == 'p' && e.ln).reduce((t, e) => t + e.a, 0), sbT: x => f.supMonAll(x, '2026-12').now } } }
const DJ = (o = {}) => ({ id: 'djm', n: 'دي جي مراسي', d: 'دي جي', l: [{ k: 'b', ob: 1, a: 1850, d: '2026-11-30', i: 'رصيد سابق' }, { k: 'p', a: 1850, d: '2026-12-05' }], ...o }), DJL = { id: 'djl', n: 'دي جي لامور', d: 'دي جي', l: [{ k: 'p', a: 500, d: '2026-12-20' }] };
const ask = async (sup, rows, name, m = 'person_account') => { const { f, env } = supEnv(sup, rows), { br } = load(true, env); return { br, f, r: await br.lv.tool(m, m == 'person_account' ? { name } : name) } };
test('supplier: November paid in December is never taken off December, held or still coming', async () => {
  for (const D of [DEC, LATE]) { const { r, br } = await ask([DJ(), DJL], { djm: D.map((d, i) => wd('w' + i, d, 1100)), djl: [wd('q', DEC[0], 1100)] }, 'دي جي مراسي');
    assert.match(r, /رد «ليه كام»: «دي جي مراسي ليه 3300 ج لآخر ديسمبر، والـ 1850 ج اللي خدهم كانوا حساب قديم»/); assert.match(r, /رد «واخد كام»: «لسه ما خدش حاجة من حساب ديسمبر، وخد 1850 ج كانوا حساب قديم»/); assert.match(r, /واخد من حساب ديسمبر 0 ج\. ناقص له لآخر ديسمبر 3300 ج/);
    assert.match(r, D == LATE ? /عن 3 فرح لسه جاي[\s\S]*المستحق له النهارده [^:]*: 0 ج/ : /المستحق له النهارده [^:]*: 3300 ج/); assert.match(r, /رصيد قديم ليه 1850/); assert.doesNotMatch(r, /مشتريات|لامور/); assert.match(r, /حساب شهر نوفمبر كله: ليه 1850 ج[^\n]*اتقفل في ديسمبر/);
    assert.match(r, D == LATE ? /رد «أدفعله كام»: «النهارده مفيش حاجة مستحقة، بس ليه 3300 ج لآخر ديسمبر عن أفراح لسه جاية»/ : /رد «أدفعله كام»: «مستحق له النهارده 3300 ج»/);
    assert.match(br.answer('دي جي مراسي ليه كام').say, /^دي جي مراسي ليه 3300 ج لآخر ديسمبر، والـ 1850 ج اللي خدهم كانوا حساب قديم/) }
});
test('supplier: over-paid, part-paid, goods, loan and a payment that covers two accounts all equal the card', async () => {
  const goods = { id: 'g', n: 'جزارة المثال', kind: 'goods', mode: 'buy', l: [{ k: 'b', a: 5000, d: '2026-11-20' }, { k: 'p', a: 6000, d: '2026-12-02' }, { k: 'b', a: 4000, d: '2026-12-12' }, { k: 'p', ln: 1, a: 700, d: '2026-12-13' }] };
  const C = [[DJL, [], /واخد زيادة 500 ج/], [DJ({ l: [{ k: 'b', ob: 1, a: 1850, d: '2026-11-30' }, { k: 'p', a: 1000, d: '2026-12-05' }] }), DEC, /اتدفع له في ديسمبر 1000 ج\. ناقص له لآخر ديسمبر 4150 ج/], [goods, [], /واخد من حساب ديسمبر 1000 ج\. ناقص له لآخر ديسمبر 3000 ج\. وغير كده خد 5000 ج/], [DJ({ l: [{ k: 'p', a: 1850, d: '2026-12-05' }] }), LATE, /واخد من حساب ديسمبر 1850 ج\. ناقص له لآخر ديسمبر 1450 ج/]];
  for (const [s, D, re] of C) { const rows = { [s.id]: D.map((d, i) => wd('w' + i, d, 1100)) }, { r, f } = await ask([s], rows, s.n), v = f.supMonAll(s, '2026-12'); assert.match(r, re); assert.match(r, new RegExp('ليه ' + (v.all + v.buy) + ' ج')); assert.ok(r.includes(v.left < 0 ? 'واخد زيادة ' + -v.left : 'ناقص له لآخر ديسمبر ' + v.left)); if (v.left > 0) assert.match(r, new RegExp('ليه ' + v.left + ' ج لآخر ديسمبر')) }
  const { r } = await ask([goods], {}, 'جزارة المثال'); assert.match(r, /سلفة لسه عليه [^:]*: 700 ج/); assert.match(r, /دفعة ليه 6000 ج \(منهم 5000 ج لحساب قديم من قبل ديسمبر\)/); assert.match(r, /مشتريات/);
});
test('supplier: the two DJs are never mixed, whatever way the name is said', async () => {
  const sup = [DJ(), DJL, { id: 'ph', n: 'مصور المثال', d: 'مراسي ولامور', l: [] }];
  for (const q of ['دي جي مراسي', 'الدي جي بتاع مراسي', 'ديجي مراسي', 'دي جيه مراسي', 'DJ مراسي', 'dj marassi', 'دى جى مراسى']) { const { r } = await ask(sup, {}, q); assert.match(r, /المورد: دي جي مراسي/, q); assert.doesNotMatch(r, /المورد: (دي جي لامور|مصور)/, q) }
  const l = (await ask(sup, {}, 'DJ lamour')).r; assert.match(l, /المورد: دي جي لامور/); assert.doesNotMatch(l, /المورد: دي جي مراسي/); assert.match((await ask(sup, {}, 'الدي جي')).r, /فيه 2 بالاسم ده/);
});
test('supplier: the summary and the money search say the same', async () => {
  const rows = { djm: LATE.map((d, i) => wd('w' + i, d, 1100)) }, s = await ask([DJ(), DJL], rows, { section: 'suppliers' }, 'hall_data'); assert.match(s.r, /دي جي مراسي \| 3300 \| 0 \| 1850 \| 3300 \| 0 \| 0 \|/); assert.ok(s.r.includes('الناقص لكل الموردين لآخر ديسمبر: ' + s.f.supMonTab('2026-12').T.left));
  const { env } = supEnv([DJ(), DJL], rows), { br } = load(true, { ...env, outsAll: () => [{ d: '2026-12-05', a: 1850, cat: 'دفعة لمورد', who: 'دي جي مراسي', mt: 'cash', _r: ['sup', 'djm', 1] }] }), m = await br.lv.tool('search_money', { text: 'دي جي مراسي' }); assert.match(m, /رصيد قديم متسجل/); assert.match(m, /1850 ج[^\n]*لحساب قديم من قبل ديسمبر|لحساب قديم من قبل ديسمبر[^\n]*1850 ج/); assert.match(m, /ناقص له لآخر ديسمبر 3300 ج/); assert.doesNotMatch(m, /مشتريات/);
  assert.match(br.lv.sys(), /ممنوع تقول «ملهوش فلوس» طول ما الناقص أكبر من صفر/);
});
test('employee: a November salary and advance handed over in December stay on November', async () => {
  const E1 = { id: 'x', n: 'سعاد', t: 'm', r: 5000, l: [{ d: '2026-12-03', a: 4600, k: 'sal', m: '2026-11' }, { d: '2026-12-02', a: 400, k: 'adv', m: '2026-11' }, { d: '2026-12-15', a: 500, k: 'adv', m: '2026-12' }] }, { br } = load(true, { ...STF, EMP: [E1] }), r = await br.lv.tool('person_account', { name: 'سعاد' });
  assert.match(r, /شهر ديسمبر \(الشهر الحالي\): [^\n]*سلف: 1 بمجموع 500 [^\n]*اتدفع: 0 ج[^\n]*الباقي: 4500 ج/); assert.match(r, /شهر نوفمبر: [^\n]*اتدفع: 4600 ج من غير السلف[^\n]*الباقي: 0 ج/); assert.match(r, /4600 ج \(محسوبة على شهر نوفمبر\)/);
});
test('long talk that is not for it gets no answer; his own questions, also a long one, do', () => {
  let now = 1e9; const { br } = load(true, {}, BR.replace('function lbar(){', 'function lbar(){return;')), { LV, TK, talk, long, said } = br.lv;
  const speak = (from, to) => { for (let t = from; t <= to; t += 40) talk(now + t) }, set = q => { Object.assign(TK, { s: 0, l: 0, g: 0 }); LV.auto = 2; LV.it = { q, ai: '' }; LV.hq = []; now += 1e6 };
  set('صرفنا كام النهارده؟'); speak(0, 2000); assert.equal(long(), false); set('عايز أعرف صرفنا كام'); speak(0, 4000); speak(4700, 10000); assert.equal(long(), false, '10 s question');
  set('فاتورة الكهرباء دي جاية غالية قوي ومحدش بيرد علينا'); speak(0, 12000); speak(12600, 25000); assert.equal(long(), true); said('حقك'); assert.equal(LV.it.nos, 1); assert.equal(LV.it.ai, '');
  set('ومحدش بيرد علينا طيب صرفنا كام النهارده؟'); speak(0, 15000); speak(16200, 18000); assert.equal(long(), false, 'a pause, then a short question'); set('وبعدين سابني ومشي'); speak(0, 15000); speak(16200, 18000); assert.equal(long(), true, 'a pause, then not a question');
  set('صرفنا كام النهارده؟'); speak(0, 20000); speak(23000, 25000); assert.equal(long(), false, 'quiet 3 s: a new talk'); set('كلام كتير'); speak(0, 20000); LV.auto = 0; assert.equal(long(), false, 'a call he opened with the button is not limited');
});
/* 25/12/2026: heard once on the test line: «تلاتين ألف وتلتمية وسبعتاشر ألف» for 317,000. It passed the self-check because 317,000 + 30,000 (two real figures) is 347,000 */
test('self-check: a number with «ألف» twice is corrected aloud, two real figures one after the other are not', () => {
  const src = BR.replace("lsay('[مراجعة تلقائية، مش كلام المالك: قلت '", "LV.FX=bad;lsay('[مراجعة تلقائية، مش كلام المالك: قلت '").replace('num:lsaynum,', 'num:lsaynum,chk:lcheck,'), { br } = loadWith(src), { LV, chk } = br.lv;
  const run = (ai, T) => { LV.on = true; LV.fixing = null; LV.FX = null; LV.tat = Date.now(); LV.tnum = new Set(T); chk({ q: 'دخلنا كام وصرفنا كام؟', ai, t0: Date.now() }); return LV.FX };
  const T = [317000, 30000, 33625, 15000, 283375];
  assert.deepEqual(run('من أول الشهر لحد النهارده إحنا دخلنا تلاتين ألف وتلتمية وسبعتاشر ألف جنيه، وصرفنا تلاتة وتلاتين ألف وستمية وخمسة وعشرين جنيه', T), [347000]);
  assert.deepEqual(run('دخلنا تلاتين ألف وتلتمية وتسعتاشر ألف جنيه', T), [349000]);
  assert.deepEqual(run('صرفنا مية وتمانية وتسعين ألف وسبعمية وخمسة وستين جنيه', [193765, 98765, 100000]), [198765]);
  for (const ok of ['دخلنا تلتمية وسبعتاشر ألف جنيه، وصرفنا تلاتة وتلاتين ألف وستمية وخمسة وعشرين جنيه، والفرق ميتين وتلاتة وتمانين ألف وتلتمية وخمسة وسبعين جنيه', 'دفع تلاتين ألف جنيه وخمستاشر ألف جنيه', 'دفع تلاتين ألف، وخمستاشر ألف', 'دخلنا 317,000 (تلتمية وسبعتاشر ألف) جنيه', 'دخلنا ٣١٧ ألف جنيه، وصرفنا 33 ألف و625 جنيه', 'You took in 317,000 pounds, sir']) assert.equal(run(ok, T), null, ok);
});
test('money: the difference between what came in and what went out comes ready from the app', async () => {
  const E = { ...STF, EXG: [], insAll: () => [{ d: '2026-12-02', a: 145000, who: 'مجدي', mt: 'cash' }], outsAll: () => [{ d: '2026-12-03', a: 429400, cat: 'صيانة', who: 'صيانة', mt: 'cash' }] }, { br } = load(true, E), t = (n, a) => br.lv.tool(n, a);
  assert.match(await t('money_period', { from: '2026-12-01', to: '2026-12-24' }), /دخل: 145,000 ج[\s\S]*اتصرف: 429,400 ج[\s\S]*الفرق بينهم: 284,400 ج، اتصرف أكتر من اللي دخل/); assert.match(await t('hall_data', { section: 'numbers' }), /الفرق بينهم: 284,400 ج/); assert.match(br.lv.sys(), /ما تحسبهمش من دماغك/);
});

/* 25/12 (owner: «جارفيز هناك بيعلق و بيتقل في الرد و بياخد وقت كتير لما بيدور») */
test('one section asked for: only that section is worked out, word for word the one in the full text', async () => {
  const { br } = load(true, STF), all = br.lv.ctx().split('\n## '), LS = { numbers: 'جدول الأرقام', profit_by_month: 'المكسب والخسارة', expenses_by_item: 'المصروفات العامة بالبند', waiting_for_owner: 'مستني قرار المالك', suppliers: 'الموردين', staff: 'الموظفين الشهر ده', empty_nights: 'ليالي خميس', analysis: 'التحليل اللي السيستم حسبه', last_expenses: 'آخر 40 مصروف', account_checks: 'أخطاء فحص الحسابات', attendance: 'حضور النهارده' };
  for (const k in LS) { const w = all.find(x => x.startsWith(LS[k])), r = await br.lv.tool('hall_data', { section: k }); if (!w) continue; assert.equal(r.trimEnd(), ((k == 'numbers' ? all[0] + '\n' : '') + w).trimEnd(), k) }
  let n = 0; const X = load(true, { ...STF, auditIssues: () => { n++; return [] }, auditSummary: () => { throw Error('not for suppliers') } }).br; assert.match(await X.lv.tool('hall_data', { section: 'suppliers' }), /الموردين/); assert.equal(n, 0, 'the accounts check is not run for the suppliers section');
});
test('three rounds of searching at most for one question; the count is its own and starts again with the next one', () => {
  assert.match(L, /if\(rd&&rn>3\)\{vDiag\('lv-tool',f\.name\+' stop'\);return \{id:f\.id,name:f\.name,response:\{result:LSTOP\}\}\}/); assert.match(L, /if\(c\.turnComplete\)\{LV\.tq=0;/); assert.match(L, /if\(c\.interrupted&&!fr\)\{LV\.tq=0;/); assert.doesNotMatch(L, /LV\.rn/, 'rn is the room-noise counter'); assert.match(load().br.lv.sys(), /جرّب مرة واحدة كمان بس/);
});
test('silence while it searches: a ready word after 1.5 s, once, never over an answer', () => {
  assert.match(L, /LV\.sw=setTimeout\(go,Math\.max\(0,b\+1500-n\)\)/); assert.match(L, /it&&\(it\.ai\|\|it\.nos\|\|it\.fin\)\|\|llong\(\)/); const J = JSON.parse(readFileSync(new URL('../../ear/say.json', import.meta.url))); assert.equal(createHash('sha256').update(readFileSync(new URL('../../ear/say.json', import.meta.url))).digest('hex'), L.match(/SAYH='([0-9a-f]{64})'/)[1]);
  for (const v of ['Sadaltager', 'Enceladus', 'Achird']) for (const k of ['aw', 'as', 'ew', 'es']) { const n = Buffer.from(J[v][k], 'base64').length / 24000; assert.ok(n > .4 && n < (k[1] == 'w' ? 1.2 : 5), v + k + n) }
});
test('the listening that opened the line goes on feeding it: no second feed, no lost words', () => {
  assert.match(L, /if\(LV\.auto&&EAR\.on&&EAR\.node&&EAR\.st===st\)\{LV\.mic=\{ear:1\}/); assert.match(E, /if\(LV\.on&&LV\.mic&&LV\.mic\.ear\)lchunk\(pcm,rms\);\s*if\(earBusy\(\)/); assert.match(L, /if\(LV\.mic&&!LV\.mic\.ear\)\{try\{/);
});
test('the device log keeps 90 steps of names and times, never a word that was said', () => { assert.match(BR, /slice\(-90\)/); assert.match(L, /vDiag\('lv-heard',lago\(\)\)/); assert.match(L, /vDiag\('lv-say',lago\(\)\)/); assert.doesNotMatch(L, /vDiag\('lv-tool',[^)]*args/) });
test('a settled month is said with one figure: what was handed over, the item paid with it in it', async () => {
  const E = { id: 'e1', n: 'سعاد', t: 'm', r: 6700, stl: { '2026-11': { u: 'x' } }, l: [{ d: '2026-11-12', k: 'adv', a: 800, m: '2026-11' }, { d: '2026-12-01', k: 'sal', a: 5700, m: '2026-11' }] }, FIX = [{ id: 'f', n: 'بند', a: 650, wk: 'e1', l: [{ d: '2026-12-01', a: 650, m: '2026-11' }] }];
  const { br } = load(true, { ...STF, EMP: [E], FIX }), r = await br.lv.tool('person_account', { name: 'سعاد' }), l = r.split('\n').find(x => x.startsWith('شهر نوفمبر')); assert.match(l, /^شهر نوفمبر: خالص، مفيش باقي\. اتدفع 6350 ج\. رد/); assert.match(l, /سلف: 1 بمجموع 800/); assert.doesNotMatch(r, /7150/) });
