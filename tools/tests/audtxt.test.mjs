/* The change history reads as plain Arabic: who, when, what, before and after (owner 2026-12-31). Made-up data only. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const H = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const i = H.indexOf('/*AUDTXT-BEGIN'), j = H.indexOf('/*AUDTXT-END*/', i); assert.ok(i > 0 && j > i);
const A = new Function(`const bk={id:'b1',no:'LM-0001',gn:'عريس تجربة',erq:[],pays:[]},B=[bk],EMP=[],ADS=[{id:'a1',n:'بند تجربة'}],SUP=[{id:'s1',n:'مورد تجربة',l:[]}],LISTS={sup:()=>SUP},DRAK={sup:'الموردين',cfg:'الإعدادات'},
 PAYM={cash:'نقدي',insta:'إنستاباي'},METERS={},ITN={},LKN={},sesN={},perN=x=>x=='e'?'مسائي':'نهاري',supN=()=>'مورد تجربة',wdOf=()=>'أحد',dmy=d=>d.split('-').reverse().join('/'),mLbl=m=>m,fmtq=q=>String(+q),devNm=d=>d,bWhen=()=>'لامور 28/03/2027',drBkT=b=>b.no+' — لامور 28/03/2027',
 esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;');${H.slice(i, j)};return {auRead,auSafe,auRowsHtml,auLines,auBd}`)();
const E = (ch, x) => ({ t: '2026-12-29T10:00:00Z', c: 'bookings', d: 'b1', ref: 'LM-0001', un: 'موظفة تجربة', role: 'book', dv: 'جهاز تجربة', ch, ...x });
const words = r => r.rows.map(x => [x.l, x.o, x.n, x.v].join(' ')).concat(r.info).join(' ');
const clean = r => assert.doesNotMatch(words(r), /[{}\[\]]|undefined|NaN|[a-z]{2,}/);
test('a number changed through an amendment shows quantity × price = total, before and after, once', () => {
  const amd = JSON.stringify({ ts: 'x', n: 3, oldT: 20020, newT: 28000, chg: [['كانزات إضافية', 1, 20, 20, 400, 20, 8000]], add: [], rem: [] });
  const r = A.auRead(E([{ p: 'cans', o: '1', n: '400' }, { p: 'amd[#2]', o: null, n: amd }])); clean(r);
  const c = r.rows.filter(x => x.l == 'كانزات إضافية'); assert.equal(c.length, 1);
  assert.equal(c[0].o, '1 × 20 ج = 20 ج'); assert.equal(c[0].n, '400 × 20 ج = 8,000 ج');
  const t = r.rows.find(x => x.l == 'إجمالي الحجز'); assert.equal(t.o, '20,020 ج'); assert.equal(t.n, '28,000 ج');
});
test('it says who, when and from where', () => {
  const r = A.auRead(E([{ p: 'st', o: 'مبدئي', n: 'مؤكد' }]));
  assert.equal(r.who, 'موظفة تجربة'); assert.match(r.when, /2026 الساعة/); assert.equal(r.dev, 'جهاز تجربة');
  assert.deepEqual({ ...r.rows[0] }, { l: 'حالة الحجز', o: 'مبدئي', n: 'مؤكد' });
});
test('a value stored cut in the middle still reads', () => {
  const s = '{"d":"2026-12-29","a":3000,"mt":"insta","no":"R-00001","i":"بيان طويل';
  const r = A.auRead(E([{ p: 'pays[no:R-00001]', o: null, n: s + '…(420)' }])); assert.match(words(r), /3,000 ج/); assert.match(words(r), /إنستاباي/); assert.doesNotMatch(words(r), /[{}\[\]]|undefined/);
});
test('a field nobody named is counted, never printed by its code name', () => {
  const r = A.auRead(E([{ p: 'zzNew', o: 'foo_a', n: 'foo_b' }])); clean(r); assert.equal(r.rows.length, 0); assert.equal(r.info.length, 1);
});
test('the screen has «قبل» and «بعد», escapes what was typed, and a broken entry never breaks it', () => {
  const h = A.auRowsHtml(A.auRead(E([{ p: 'notes', o: null, n: 'ملاحظة <b>' }]))); assert.match(h, /قبل/); assert.match(h, /بعد/); assert.ok(!h.includes('ملاحظة <b>'));
  for (const ch of [null, [null], [{}], [{ p: 'pays[no:', n: '[' }]]) assert.ok(A.auSafe(E(ch)).info);
});
test('all three places read through the same reader', () => {
  assert.ok(H.split('auSafe(').length > 3); assert.match(H, /auLines\(e\)/); assert.doesNotMatch(H, /const drPath=|const aPath=/);
});
