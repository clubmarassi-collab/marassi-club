// Owner brain v3 «MARASSI · NEXUS» (21/12/2026): correct P&L (no fake months), strategy with money, every number has a source,
// Gemini only with the owner's key, no phone numbers or IDs sent, never saves by itself, no local model / PowerShell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i);
const code = process.env.BRAIN_SRC ? (await import('node:fs')).readFileSync(process.env.BRAIN_SRC, 'utf8') : HTML.slice(i, j);
const T = '2026-12-21';
const addD = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const bk = (o) => ({ id: 'b' + Math.random().toString(36).slice(2), no: 'MC-0001', gn: 'أحمد علي', gp: '01000000000', gi: '29901011234567', hall: 'm', per: 'e', st: 'مؤكد', t: 30000, c: 8000, pays: [{ d: '2026-12-01', a: 10000 }], ...o });
function load({ B = [], EXG = [], owner = true, cfg = {} } = {}) {
  const window = {}, els = {}, store = {};
  const document = { addEventListener() {}, getElementById: id => els[id] || null, querySelector: () => null, createElement: () => ({ style: {}, setAttribute() {}, remove() {}, classList: { toggle() {} } }), head: { appendChild() {} }, body: { appendChild() {} }, activeElement: null, documentElement: { style: {} } };
  const inM = (d, ym) => String(d || '').slice(0, 7) == ym;
  const auditSummary = ym => { const mb = B.filter(b => inM(b.date, ym) && b.st != 'ملغي'); const gx = EXG.filter(x => inM(x.d, ym) && !x.bid).reduce((s, x) => s + x.a, 0); return { mb, rv: mb.reduce((s, b) => s + b.t, 0), dd: mb.reduce((s, b) => s + b.c, 0), sal: 20000, gx, el: 0, fx: 5000, smf: 0, ck: 0, oi: 0, net: 0, byCat: {}, tIn: 0, tOut: 0 } };
  const env = { S: { owner, logs: [] }, B, CFG: cfg, EMP: [{ id: 'e1', n: 'نسمة', t: 'm', r: 6000, l: [] }], SUP: [{ n: 'شكري', v: 15000 }], EXG, ATT: [], HALLS: { m: { n: 'Marassi Club', p: 25000, cap: 400 }, l: { n: 'Lamour', p: 15000, cap: 300 } },
    total: b => b.t, paid: b => b.pays.reduce((a, p) => a + p.a, 0), today: () => T, addD, wdOf: () => 'الخميس', money: a => (+a).toLocaleString('en-US') + ' ج', ntM: a => (+a || 0).toLocaleString('en-US'),
    esc: s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), pendOwn: b => !!b.discReq, toast() {}, go() {}, openBooking() {}, sv: async () => {}, lg() {},
    auditSummary, dc: b => b.c, trzTotal: () => 80000, chBal: c => ({ cash: 50000, insta: 30000 })[c] || 0, CH: ['cash', 'insta'], PAYM: { cash: 'نقدي', insta: 'إنستاباي' }, sbT: s => s.v, dueOf: b => addD(b.date, -20), P: b => b.pays,
    insAll: () => [], outsAll: () => [], auditIssues: () => [], perN: () => 'مسائي', tHM: () => '', revRows: () => [], ADS: [], loanBal: () => 0,
    navigator: { onLine: true, hardwareConcurrency: 4 }, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v) } }, document, window, setInterval() {}, setTimeout() {} };
  const k = Object.keys(env); new Function(...k, PXNOW + code)(...k.map(x => env[x])); return window.__brain;
}
const D = () => {
  const B = [bk({ no: 'MC-0018', date: '2026-12-24', t: 30000, c: 9000, pays: [{ d: '2026-11-02', a: 10000 }] }), bk({ no: 'LM-0007', hall: 'l', date: '2026-12-25', t: 17000, c: 4000, disc: 1500, pays: [{ d: '2026-12-02', a: 17000 }] }),
    bk({ no: 'MC-0030', date: '2027-01-07', t: 28000, c: 8000 }), bk({ no: 'MC-0031', date: '2027-01-21', t: 28000, c: 8000 }), bk({ no: 'MC-0040', date: '2027-03-25', t: 30000, c: 8000 })];
  const EXG = [{ d: '2026-12-05', a: 7000, cat: 'صيانة كهرباء' }, { d: '2026-12-10', a: 800, cat: 'البيت' }]; // HOMEPROF1: home now counts in the net, 800 keeps the sample margin off a coincidental 0%
  return { B, EXG };
};
test('P&L starts when the books start: no empty months before the system, no fake margin 0', () => {
  const br = load(D()); const f = br.feas();
  assert.equal(br.bookStart(), '2026-12');
  assert.deepEqual(f.A.map(r => r.ym), ['2026-12']);
  assert.equal(f.nW, 2); assert.ok(f.rev > 0); assert.equal(f.margin, Math.round(f.net * 100 / f.rev)); assert.ok(f.over < 64000, 'no months without books');
  const dec = f.A[0]; assert.equal(dec.kind, 'cur'); assert.equal(dec.home, 800); assert.equal(dec.est, true);
  assert.ok(f.F.some(r => r.ym == '2027-02' && r.n == 0), 'Feb forecast is empty');
});
test('cost of one day: its share of the month\'s fixed costs plus that day\'s weddings', () => {
  const br = load(D()); const x = br.dayCost('2026-12-24'); const dec = br.months().find(r => r.ym == '2026-12');
  assert.equal(x.per, Math.round(dec.fixed / 31)); assert.equal(x.dir, 9000); assert.equal(x.tot, x.per + 9000);
});
test('Ramadan is detected from the calendar (Feb 2027), and the empty month becomes a decision with money', () => {
  const br = load(D()); assert.equal(br.ramadanIn('2027-02'), true); assert.equal(br.ramadanIn('2027-06'), false);
  const I = br.insights(); assert.ok(I.some(x => x.k == 'رمضان' && /فبراير/.test(x.t)), JSON.stringify(I.map(x => x.t)));
  assert.ok(I.every(x => x.t && x.a && x.e && typeof x.v == 'number'));
});
test('every figure has a drill with its rows and a screen', () => {
  const br = load(D()); const k = br.KB(true);
  for (const x of Object.values(k.F)) { assert.ok(br.DR[x.d], 'drill for ' + x.id); }
  const net = k.F.m202612net; assert.ok(net); const d = br.DR[net.d]; assert.equal(d.r, 'audit'); assert.ok(d.rows.some(r => r.b), 'wedding rows open the booking');
  assert.match(d.note, /البيت/);
});
test('the AI sees no phone numbers or national IDs, only first names', () => {
  const br = load(D()); const c = br.ctx();
  assert.ok(!/01000000000|29901011234567/.test(c)); assert.ok(!/أحمد علي/.test(c)); assert.match(c, /MC-0018/); assert.match(c, /جدول الأرقام/);
});
test('answers become clickable: numbers to their source, bookings open, actions open the window only', () => {
  const br = load(D()); const k = br.KB(true);
  const h = br.rich('الصافي [[F:m202612net]] وأكبر حجز [[MC-0018]] و LM-0007\n[[ACT:exp:500:كهربا]]');
  assert.match(h, /data-brd="d\d+"/); assert.match(h, /data-brop="b/); assert.equal((h.match(/data-brop=/g) || []).length, 2); assert.match(h, /data-brgo="\d+"/);
  assert.ok(!/<script/i.test(br.rich('<script>x</script>')));
  assert.equal((br.rich('العريس (MC-0018) [[MC-0018]] والتاني [[MC-0018]] (MC-0018)').match(/data-brop=/g) || []).length, 1, 'a booking shows once per sentence');
  assert.ok(!/\[\[/.test(br.rich('للموردين [[sup: 157,350]]')));
  assert.ok(!/\[\[|\]\]/.test(br.rich('المتأخرات (285,100 ج) [[F:overdue], 18 تمام')), 'a broken tag never shows');
  { const n2 = Math.round(k.F.m202612net.v).toLocaleString('en-US'); const h3 = br.rich('(' + n2 + ' ج) [[F:m202612net]]'); assert.equal((h3.match(new RegExp(n2, 'g')) || []).length, 1, 'number in brackets shows once'); }
  assert.equal(br.pvScrub('فرح أحمد  على مع أحمد'), 'فرح أحمد مع أحمد', 'spacing and letter variants are caught too');
  assert.equal(br.pvScrub('أحمد علي اتصل من 01012345678 ورقمه 29901011234567'), 'أحمد اتصل من [رقم] ورقمه [رقم قومي]');
  const f = k.F.m202612net, n = Math.round(f.v).toLocaleString('en-US');
  const h2 = br.rich('الصافي ' + n + ' ج [[F:m202612net]] تمام');
  assert.equal((h2.match(new RegExp(n.replace(/,/g, ','), 'g')) || []).length, 1, 'the number shows once, as the chip');
  assert.match(br.rich('رقم تاني 5 ج [[F:m202612net]]'), /5 ج <button/);
  assert.equal(br.plain('**أ** [[F:x]] [[MC-0018]]'), 'أ  MC-0018');
});
test('model pick prefers the newest stable flash, then lite as fallback', async () => {
  const br = load(D()); globalThis.fetch = async () => ({ ok: true, json: async () => ({ models: [
    { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.6-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.8-flash-preview', supportedGenerationMethods: ['generateContent'] }, { name: 'models/gemini-3.1-flash-lite', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.6-flash-tts', supportedGenerationMethods: ['generateContent'] }, { name: 'models/text-embedding-004', supportedGenerationMethods: ['embedContent'] }] }) });
  const x = await br.aiModels('k'); assert.equal(x.m, 'gemini-3.6-flash'); assert.equal(x.ml, 'gemini-3.1-flash-lite');
});
test('owner only, never saves money or bookings, no local model or PowerShell', () => {
  assert.ok(/S&&S\.owner&&!S\.readonly/.test(code));
  assert.ok(!/\bput\(|\bdel\(|dbw\(|setCost\(/.test(code));
  assert.ok(!/ollama|psRun|childProcess|11434/i.test(code));
  assert.ok(!/requestAnimationFrame/.test(code), 'no per-frame JS');
  const br = load(D()); const p = br.change('سجل دفعة 3000 على حجز MC-0018'); assert.equal(p.k, 'pay'); assert.equal(p.a, 3000);
  assert.match(br.answer('سجل دفعة 3000 على حجز MC-0018').say, /مش بحفظ حاجة لوحدي/);
});
test('quick answers still work without a key', () => {
  const br = load(D());
  assert.match(br.answer('المكسب والخسارة').say, /الإيراد/); assert.doesNotMatch(br.answer('المكسب والخسارة').say, /هامش 0%/);
  assert.match(br.answer('الافراح الجايه').say, /فرح/);
});
test('profit questions still route to the P&L answer', () => {
  const br = load(D());
  for (const q of ['المكسب والخسارة', 'دراسة جدوى للقاعات', 'انا بصرف ايه كتير', 'اقلل ايه', 'كسبان ولا خسران', 'المفروض اعمل ايه']) assert.equal(br.route(q).k, 'feas', q);
});
test('voice: the recorder makes a real 16 kHz mono WAV for Gemini; no browser-only speech needed on the desktop program', () => {
  const br = load(D()); const sec = new Float32Array(48000).map((_, i) => Math.sin(i / 10) * 0.5);
  const u = br.wav([sec], 48000); const v = new DataView(u.buffer);
  assert.equal(String.fromCharCode(...u.slice(0, 4)), 'RIFF'); assert.equal(String.fromCharCode(...u.slice(8, 12)), 'WAVE');
  assert.equal(v.getUint32(24, true), 16000); assert.equal(v.getUint16(22, true), 1); assert.equal(u.length, 44 + 16000 * 2);
  assert.match(code, /getUserMedia/); assert.match(code, /mimeType:'audio\/wav'/); assert.match(code, /responseModalities:\['AUDIO'\]/);
  assert.match(code, /Marassi Club Brain/);
});
test('key: pasted text is cleaned, a plain text field (no iPhone password autofill), every refusal said in Arabic', () => {
  const br = load(D()); const k = 'AIzaSyA' + 'x'.repeat(32);
  assert.equal(br.keyClean(' \u200b' + k + ' \n'), k); assert.equal(br.keyClean('المفتاح: ' + k + '.'), k); assert.equal(br.keyClean('AQ.Ab8RN6abc_def-123456789'), 'AQ.Ab8RN6abc_def-123456789');
  assert.match(br.gErr(400, 'API key not valid. Please pass a valid API key.'), /مش صحيح/); assert.match(br.gErr(400, 'User location is not supported for the API use.'), /البلد/);
  assert.match(br.gErr(403, 'Generative Language API has not been used in project'), /مش مفعّل/); assert.match(br.gErr(429, 'quota'), /حد الاستخدام/);
  assert.match(code, /name="k" type="text"/); assert.ok(!/name="k" type="password"/.test(code)); assert.match(code, /diag\/brainkey/);
});

test('the brain button can be dragged, keeps its spot, a drag never opens the brain; the mic is alive', () => {
  const src = HTML;
  const a = src.indexOf('/*BRAIN1'), b = src.indexOf('/*BRAIN1-END*/'), x = src.slice(a, b);
  assert.match(x, /pointerdown/); assert.match(x, /mcBrainPos/); assert.match(x, /BR\.noTap/); assert.match(x, /touch-action:none/);
  assert.match(x, /mq-eq/); assert.match(x, /--lv/); assert.ok(!/requestAnimationFrame/.test(x));
});

test('spoken text: what the voice says is clean Egyptian Arabic, matching the start of the shown answer', () => {
  const br = load(D());
  const s = br.sayText('أكتر عريس متأخر هو حسين على حجز Marassi Club (MC-0049↗) وعليه 20,000 ج من 15/12/2026.\n• كلمه النهارده [[F:overdue]] والهامش 63%.');
  assert.ok(!/[↗•\[\]()]|MC-|Marassi/.test(s), s);
  assert.match(s, /حجز مراسي 49/); assert.match(s, /20000 جنيه/); assert.match(s, /15 ديسمبر/); assert.match(s, /63 في المية/); assert.match(s, /مراسي كلوب/);
  const rep = br.sayText('حسين في حجز MC-0049↗ وعليه 45,000 ج MC-0049↗ من إجمالي 50,000 ج MC-0049↗.'); assert.equal((rep.match(/حجز مراسي 49/g) || []).length, 1, 'a booking is said once');
  assert.equal((br.rich('حسين (MC-0018) عليه 5 ج [[MC-0018]] ومن 10 ج MC-0018.').match(/data-brop=/g) || []).length, 1, 'said once and shown once per sentence');
  assert.match(br.sayText('عليه 45,000 ج MC-0049↗ ومعدي MC-0049 خلاص'), /45000 جنيه حجز مراسي 49 ومعدي خلاص/, 'words never glued after a repeated booking is dropped');
  const long = br.sayText('جملة طويلة شوية فيها كلام كتير. '.repeat(30)); assert.ok(long.length < 380 && /مكتوب قدامك/.test(long));
});

test('system health card: errors on all devices today, printer from office PCs, WhatsApp sending; no customer data', () => {
  const src = HTML.slice(HTML.indexOf('/*BRAIN1'), HTML.indexOf('/*BRAIN1-END*/'));
  assert.match(src, /function sysHealth\(/); assert.match(src, /diag\/h_/); assert.match(src, /مفيش أعطال النهارده/); assert.match(src, /إرسال الواتساب/);
  const st = src.slice(src.indexOf('function hbState'), src.indexOf('let HBL'));
  assert.ok(!/\.gn\b|\.gp\b|\.gi\b|\.bn\b/.test(st), 'the shared state has no customer fields');
});
