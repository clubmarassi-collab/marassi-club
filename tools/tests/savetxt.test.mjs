// SAVETXT1: «تم الحفظ» shows only when the save left the queue; a save still waiting says so. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const head = between('let SVK={k:\'\',t:0};', 'function dbw(c,d,v,del){').replace('function dbw(c,d,v,del){', '');
const body = between('function dbw(c,d,v,del){', 'netBar()}catch(_){}},2600);return p}');
const rig = (online) => new Function('window', 'navigator', 'let OBX=[],SRV={};const obxSave=()=>{},obxFlush=()=>{},netBar=()=>{};' + head + body + ';return {dbw,svTxt,OBX:()=>OBX}')({}, { onLine: online });
test('offline: the save waits in the queue and the message says so', async () => {
  const r = rig(false); await r.dbw('costs', 'cus', { j: '[]' });
  assert.equal(r.OBX().length, 1); assert.match(r.svTxt('تم الحفظ'), /مستني يتبعت/);
});
test('when the queue has sent it, the message is the normal one', async () => {
  const r = rig(true); const p = r.dbw('costs', 'cus', { j: '[]' }); r.OBX().splice(0); await p;
  assert.equal(r.svTxt('تم الحفظ'), 'تم الحفظ');
});
test('every plain «تم الحفظ» / «تم التسجيل» toast goes through the check', () => {
  assert.ok(!/toast\('تم الحفظ'\)|toast\('تم التسجيل'\)/.test(HTML));
  assert.ok((HTML.match(/toast\(svTxt\('تم الحفظ'\)\)/g) || []).length >= 10);
});
