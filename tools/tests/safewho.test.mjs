// SAFEWHO1: cash given from the office safe is named in every part of the safe's page, and no total moves.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const h = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const a = h.indexOf('const outWho='), b = h.indexOf('\n/* توريد المحاسبة اللي', a), code = h.slice(a, b);
const run = (owner, outs, n = 'موظف تجربة') => new Function('S', 'outs', `
 const EMP=[{id:'e1',n:'${n}'}],CUS=[],HOME=[],EXG=outs.filter(x=>x._r[0]=='exg'),TRF=[],HALLS={m:{n:'M'}},PAYM={};
 const esc=x=>String(x),money=x=>String(x),addD=()=>'2027-01-00',nD=x=>x,empW=e=>'اسم ('+e.n+')',oaA=()=>'',oaTo=()=>'',oaBal=()=>'',oaNo=()=>'',refW=x=>x,I=()=>'';
 const drawerCash=d=>d=='2027-01-01'?900:1000,cusBal=()=>50,outsAll=()=>outs,insAll=()=>[],cxRef=()=>[];
 ${code}
 return safeBook('2027-01-01')`)({ owner }, outs).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const sal = { _r: ['emp', 'e1', 0], d: '2027-01-01', mt: 'cash', a: 100, who: 'موظف تجربة', cat: 'مرتب شهري', i: 'مرتب عن شهر ديسمبر', fs: 1, no: 'V-9' };
test('the safe card and the accountant card both name it, with what it was for', () => {
  const t = run(true, [sal]), [safe, acc] = t.split('كاش المحاسبة — وارد ومنصرف');
  assert.match(safe, /صرف لـاسم \(موظف تجربة\) · مرتب عن شهر ديسمبر V-9 −100/);
  assert.match(acc, /معاها آخر اليوم 50 .*خرج من خزنة المكتب، مش من كاش المحاسبة: اسم \(موظف تجربة\) · مرتب عن شهر ديسمبر 100/);
});
test('money paid back reads as paid back; cash of the accountant adds no note; nobody but the owner sees it', () => {
  assert.match(run(true, [{ ...sal, a: -100, i: 'رد سلفة' }]), /رد سلفة من اسم \(موظف تجربة\).*\+100/);
  assert.doesNotMatch(run(true, [{ ...sal, fs: 0 }]), /مش من كاش المحاسبة/);
  assert.doesNotMatch(run(false, [sal]), /مش من كاش المحاسبة/);
});
test('a payment to the accountant herself from the safe is not taken for a handover of cash', () => {
  assert.doesNotMatch(run(true, [sal], 'المحاسبة'), /استلام من الخزنة/);
});
