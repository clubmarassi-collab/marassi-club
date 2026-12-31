// SAVETXT1: «تم الحفظ» only when the document this screen wrote has left the queue. Runs the app's own dbw, lg and svTxt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, line } from './lib.mjs';
const sv = line('const svTxt=(ok,...ks)=>');
const i = HTML.indexOf('function dbw(c,d,v,del){'), dbwSrc = HTML.slice(i, HTML.indexOf('\n', HTML.indexOf('const p=new Promise', i)));
const j = HTML.indexOf('function lg(a,ref,ex,did){'), lgSrc = HTML.slice(j, HTML.indexOf('\n', j));
// obxFlush sends everything except the documents listed as stuck.
function rig(stuck) {
  const OBX = [];
  const f = new Function('OBX', 'stuck', `const SRV={},window={},navigator={onLine:true},db={},edaClr=()=>{},obxSave=()=>{},netBar=()=>{},meName=()=>'x',devId=()=>'d';let n=0;const uid=()=>'u'+(++n);
    const obxFlush=()=>{for(let k=OBX.length-1;k>=0;k--)if(!stuck.includes(OBX[k].c+'/'+OBX[k].d))OBX.splice(k,1)};
    ${sv}\n${dbwSrc}\n${lgSrc}\nreturn {svTxt,dbw,lg}`)(OBX, stuck);
  return { OBX, ...f };
}
test('a save that reached the server says «تم الحفظ», even with a log line written right after', async () => {
  const r = rig([]);
  await r.dbw('costs', 'sup', { j: '[]' }); r.lg('دفعة لمورد');
  assert.equal(r.svTxt('تم الحفظ', 'costs/sup'), 'تم الحفظ');
});
test('a save still waiting says so, even when a log line or another save went out after it', async () => {
  const r = rig(['costs/sup']);
  await r.dbw('costs', 'sup', { j: '[]' }); await r.dbw('costs', 'home', { j: '[]' }); r.lg('x');
  assert.equal(r.OBX.length, 1);
  assert.match(r.svTxt('تم الحفظ', 'costs/sup'), /هتتبعت لوحدها، ما تسجلهاش تاني/);
  assert.equal(r.svTxt('تم الحفظ', 'costs/home'), 'تم الحفظ');
  assert.match(r.svTxt('تم الحفظ', 'costs/cus', 0 && 'costs/stf', 'costs/sup'), /هتتبعت لوحدها/);
  assert.equal(r.svTxt('تم الحفظ', 'costs/cus', 0 && 'costs/stf'), 'تم الحفظ');
});
test('every «تم الحفظ» and «تم التسجيل» names the document it wrote', () => {
  assert.doesNotMatch(HTML, /toast\('تم (الحفظ|التسجيل)'\)/);
  const calls = HTML.match(/toast\(svTxt\('تم (الحفظ|التسجيل)',[^)]*\)\)/g);
  assert.equal(calls.length, 15);
  assert.match(HTML, /wst=1;await svStf\(\)\}[\s\S]{0,400}svTxt\('تم الحفظ','costs\/cus',wst&&'costs\/stf'\)/);
  assert.match(HTML, /svTxt\('تم التسجيل','bookings\/'\+b\.id\)/);
});
