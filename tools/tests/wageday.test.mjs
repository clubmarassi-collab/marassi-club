// WAGEDAY1: the date of a day wage says what it is for: that day's wedding, or an ordinary working day. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const SRC = PXNOW + '\n' + cut('const empOff=', '\n') + '\n' + cut('function empDayAlloc(e,out){', '/*WAGEDAY1-END*/') + '\nconst forM=x=>x.m||String(x.d||"").slice(0,7);\n' + cut('function empSum(e,ym){', '\nconst empDayLeft') + '\n' + cut('function empPayModal(', '\n');
const w = (id, date, hall = 'm', x = {}) => ({ id, no: (hall == 'm' ? 'MC-' : 'LM-') + id, gn: 'تجربة ' + id, date, hall, st: 'مؤكد', ...x });
function load(B, EMP, T = '2026-12-31', O = T) {
  const o = {}; new Function('B', 'EMP', 'o', 'today', 'outD', `const esc=x=>String(x==null?'':x),money=a=>a+' ج',wdOf=()=>'يوم',document={addEventListener(){}},outDH=()=>'',mtSel=()=>'',mInp=()=>'',mDef=()=>'',toast=()=>{},seeEmp=()=>true,empW=e=>e.n,loanBal=e=>e.loan||0,sxBox=()=>'',sxSync=()=>{},lnBx='',mNm=m=>m,S={owner:true},$=()=>null;let html='';const modal=h=>{html=h};
${SRC};Object.assign(o,{empDayAlloc,empSum,empDayLeft,wgPlace,wgVal,wgLeft,wgWhy,wgTell,wgHint,wgOpts,empPayModal,html:()=>html})`)(B, EMP, o, () => T, () => O); return o }
const emp = (l = [], x = {}) => ({ id: 'e', n: 'عامل تجربة', t: 'd', r: 250, c: 1, h: 'm', l, ...x });
const sel = h => (h.match(/<option value="([^"]*)" selected>/g) || []).map(x => x.match(/"([^"]*)"/)[1]).filter(v => v !== 'day' && v !== 'cash').pop();
const old = w('26', '2026-12-26');

test('a wedding that day with his wage left: that wedding, even when an older one is still owed', () => {
  const o = load([old, w('29', '2026-12-29')], [emp()]), p = o.wgPlace(emp(), '2026-12-29');
  assert.equal(p.at, 'wed'); assert.equal(p.b.id, '29'); assert.equal(p.left, 250);
});
test('no wedding that day: an ordinary working day by itself, never the older wedding', () => {
  const o = load([old, w('x', '2026-12-29', 'm', { st: 'ملغي' }), w('l', '2026-12-29', 'l')], [emp()]);
  assert.equal(o.wgVal(o.wgPlace(emp(), '2026-12-29')), 'wd', 'a cancelled wedding and the other hall do not count');
  assert.match(o.wgHint(emp(), '2026-12-29', 'wd'), /مفيش فرح/);
});
test('that day already paid: it asks, and offers the days still owed', () => {
  const e = emp([{ d: '2026-12-29', a: 250, k: 'day', bid: '29' }]), o = load([old, w('29', '2026-12-29')], [e]), p = o.wgPlace(e, '2026-12-29');
  assert.equal(p.at, 'ask'); assert.equal(p.why, 'paid'); assert.equal(o.wgVal(p), '');
  const h = o.wgOpts(e, '2026-12-29', ''); assert.match(h, /value="" selected/); assert.match(h, /value="26"/); assert.match(h, /value="wd"/);
  assert.match(o.wgHint(e, '2026-12-29', '26'), /⚠️.*26\/12.*29\/12/, 'another day is said in one clear line');
});
test('one who serves both halls: two weddings that day ask; one wage paid closes the day', () => {
  const B = [w('a', '2026-12-29'), w('b', '2026-12-29', 'l')], e = emp([], { h: '' }), o = load(B, [e]);
  assert.equal(o.wgPlace(e, '2026-12-29').why, 'two');
  const e2 = emp([{ d: '2026-12-29', a: 250, k: 'day', bid: 'b' }], { h: '' }), o2 = load(B, [e2]);
  assert.equal(o2.wgPlace(e2, '2026-12-29').why, 'paid'); assert.equal(o2.wgLeft(e2, B[0]), 0);
  const o3 = load([B[1]], [e]); assert.equal(o3.wgPlace(e, '2026-12-29').b.id, 'b');
});
test('marked absent that day: it asks', () => { const e = emp([], { off: [{ d: '2026-12-29' }] }); assert.equal(load([w('29', '2026-12-29')], [e]).wgPlace(e, '2026-12-29').why, 'off') });
test('an ordinary day closes no wedding, is owed and paid on its own day, and an old entry counts as before', () => {
  const e = emp([{ d: '2026-12-29', a: 250, k: 'day', wd: 1 }]), o = load([old], [e]), out = [];
  assert.equal(o.empDayAlloc(e, out)['26'], 0); assert.equal(o.empDayLeft(e, old), 250); assert.deepEqual(out.map(x => x.a), [250]);
  const s = o.empSum(e, '2026-12'); assert.deepEqual([s.due, s.paid, s.left, s.wd], [500, 250, 250, 250]);
  const e0 = emp([{ d: '2026-12-29', a: 250, k: 'day' }]), o0 = load([old], [e0]);
  assert.equal(o0.empDayAlloc(e0)['26'], 250); assert.deepEqual([o0.empSum(e0, '2026-12').due, o0.empSum(e0, '2026-12').left], [250, 0]);
  assert.match(o.wgWhy(e, e.l[0]), /يوم شغل عادي/); assert.match(o0.wgWhy(e0, e0.l[0]), /من غير فرح محدد.*26\/12.*أقدم يوم/);
});
test('the form and the assistant: same worker, date and amount give the same place', () => {
  const B = [old, w('29', '2026-12-29'), w('30a', '2026-12-30'), w('30b', '2026-12-30', 'l')];
  for (const e of [emp(), emp([], { h: '' }), emp([{ d: '2026-12-29', a: 250, k: 'day', bid: '29' }])]) for (const d of ['2026-12-26', '2026-12-28', '2026-12-29', '2026-12-30']) {
    const o = load(B, [e], '2026-12-31', d), v = o.wgVal(o.wgPlace(e, d));
    o.empPayModal('e'); const f = o.html(); o.empPayModal('e', 250, null, d); const j = o.html();       // the button on that date / the assistant's opening
    assert.equal(sel(f), v); assert.equal(sel(j), v); assert.match(f, new RegExp('name="d" value="' + d)); assert.match(j, new RegExp('name="d" value="' + d));
    const t = o.wgTell(e, d, 250); assert.ok(v == 'wd' ? /مفيش فرح اليوم ده/.test(t) : v ? /عن فرح يوم/.test(t) : /محتاج تختار/.test(t), t);
  }
  assert.match(HTML, /c\.k=='wage'\)\{empPayModal\(c\.e\.id,c\.a\|\|'',null,c\.d\)\}/, 'the assistant opens the same form');
});
test('nothing is saved without a choice, and the pencil can mark or clear an ordinary day', () => {
  const sv = cut(" case 'emppf':{const x=EMP.find(", '\n'); assert.match(sv, /kd=='day'&&!bv&&f\.querySelector\('\[data-wg\]'\)\)\{toast/); assert.match(sv, /else if\(bv=='wd'&&kd=='day'\)o\.wd=1/);
  const ed = cut('async function oedSave(f){', 'const ch=OED_F'); assert.match(ed, /if\(v=='wd'&&R\.e\.t=='d'\)nw\.wd=1;else delete nw\.wd/);
});
test('several days at once: it says which days it closes before saving, as it will be counted', () => {
  const B = [w('20', '2026-12-20'), old, w('29', '2026-12-29')], e = emp(), o = load(B, [e]);
  const t = o.wgHint(e, '2026-12-28', 'sp', 400); assert.match(t, /هتقفل: فرح يوم 20\/12 \(250 ج\)، فرح يوم 26\/12 \(150 ج من 250 ج\)/); assert.doesNotMatch(t, /29\/12 \(/);
  assert.match(o.wgHint(e, '2026-12-28', 'sp', 600), /وباقي 100 ج زيادة/); assert.match(o.wgHint(e, '2026-12-28', 'sp', 0), /اكتب المبلغ/);
  const e2 = emp([{ d: '2026-12-28', a: 400, k: 'day' }]), m = load(B, [e2]).empDayAlloc(e2); assert.deepEqual([m['20'], m['26'], m['29']], [250, 150, 0]);
});
