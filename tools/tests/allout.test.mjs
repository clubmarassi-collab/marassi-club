/* The expenses page lists everything that went out in the month, day by day, and each line opens the owner edit window (owner 2026-12-28). */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const H = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i); assert.ok(i > 0 && j > i, a); return H.slice(i, j) };
const src = cut('const outPr=', 'function vExp()') + cut('function oedB(', '\n');
const rig = (owner, L) => new Function('L', 'owner', `const S={owner},outsSee=()=>L.filter(x=>owner||!x.hid),inM=(d,m)=>d.startsWith(m),byNew=(a,c)=>(c.d+(c.ts||'')).localeCompare(a.d+(a.ts||'')),MN=Array(12).fill('شهر'),money=x=>x+' ج',esc=x=>String(x??''),I=x=>'',wdOf=d=>'يوم',mtB=m=>m,tHM=t=>'',empty=(a,b)=>b,mLbl=m=>m,oaL=()=>'',oaD=a=>a,oaTo=()=>'';${src};return m=>allOut(m)`)(L, owner);
const L = [
  { _r: ['exg', '', 4], d: '2026-12-26', a: 100, mt: 'cash', who: 'بن', cat: 'إدارية', no: 'V-1' },
  { _r: ['emp', 'e1', 2], d: '2026-12-27', a: 200, mt: 'cash', who: 'محمد', cat: 'يومية', no: 'V-2' },
  { _r: ['sup', 's1', 0], d: '2026-12-27', a: 300, mt: 'wallet', who: 'مورد', cat: 'دفعة لمورد', no: 'V-3' },
  { d: '2026-12-25', a: 50, mt: 'cash', who: 'عميل', cat: 'رد مبلغ حجز ملغي' },
  { _r: ['exg', '', 1], d: '2026-11-30', a: 999, mt: 'cash', who: 'قديم', cat: 'x' }];
test('every outflow of the month is there once, newest day first, with day and month totals', () => {
  const h = rig(true, L)('2026-12');
  for (const w of ['بن', 'محمد', 'مورد', 'عميل']) assert.ok(h.includes('<b>' + w + '</b>'), w);
  assert.ok(!h.includes('قديم')); assert.ok(h.includes('650 ج')); assert.ok(h.includes('500 ج'), 'the 27th');
  assert.ok(h.indexOf('27/12') < h.indexOf('26/12') && h.indexOf('26/12') < h.indexOf('25/12'));
});
test('the pencil carries the exact line and only the owner sees it; a refund has none', () => {
  const h = rig(true, L)('2026-12');
  assert.ok(h.includes('data-k="emp" data-id="e1" data-i="2"')); assert.ok(h.includes('data-k="exg" data-id="" data-i="4"')); assert.equal(h.split('data-act="oed"').length - 1, 3);
  assert.equal(rig(false, L)('2026-12').split('data-act="oed"').length - 1, 0);
});
test('an empty month says so', () => assert.match(rig(true, L)('2026-10'), /مفيش حاجة اتصرفت/));
test('the date is on the face of the expense form; the chosen earlier day stays for the owner only', () => {
  const e = cut('function expModal(q){', '\nfunction fixModal(i)'); assert.ok(e.indexOf('name="d"') > 0 && e.indexOf('name="d"') < e.indexOf('<details class="fmore">'), 'before the details');
  assert.equal(e.split('name="d"').length - 1, 1);
  const f = new Function('owner', 'OUT', `const S={owner},today=()=>'2026-12-28',esc=x=>x,wdOf=()=>'أحد';${cut('let OUTD=null;', '\ndocument.addEventListener')};OUTD=OUT;return [outD(),outDH(outD())]`);
  const o = { d: '2026-12-27', on: '2026-12-28', t: Date.now() };
  assert.equal(f(true, o)[0], '2026-12-27'); assert.match(f(true, o)[1], /27\/12، مش النهارده/);
  assert.equal(f(false, o)[0], '2026-12-28'); assert.equal(f(true, { ...o, t: Date.now() - 21 * 60e3 })[0], '2026-12-28'); assert.equal(f(true, { ...o, on: '2026-12-27' })[0], '2026-12-28');
});
