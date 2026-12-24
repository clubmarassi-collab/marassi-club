// 25/12/2026: a closed day that changes names the money entry that moved it, never whoever happened to use the system last. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between } from './lib.mjs';
const biz = between('const HALLS={m:', 'const attDays=').slice(0, -'const attDays='.length);
const blk = between('let CLST=0,CLSFRESH=0', "setInterval(()=>{try{if(S&&S.owner&&S.ready&&!OBX.length)clsKick()").replace(/setInterval[^]*$/, '');
const [D1, D2] = ['2026-12-15', '2026-12-16'];
function rig(ls = {}) {
  const st = { ls, sv: 0, lg: [] };
  const api = new Function('st', `const mLbl=m=>m,refW=x=>x,dmy=d=>String(d||'').split('-').reverse().join('/'),LS={get:(k,d)=>k in st.ls?JSON.parse(st.ls[k]):d,set(k,v){st.ls[k]=JSON.stringify(v)}},S={owner:true,ready:true,logs:[{t:new Date().toISOString(),un:'موظفة',a:'📲 اتبعت للعميل على واتساب العقد'}]},db={},OBX=[],window={},sv=async()=>{st.sv++},lg=(a)=>st.lg.push(a),bellCheck=()=>{},awDiag=(a,b)=>{throw new Error(b)},setTimeout=()=>0,clearTimeout=()=>{},setInterval=()=>0,addEventListener=()=>{};${biz}
${blk}
CLSFRESH=1;CFG.open={cash:1000,cus:0};B=[{id:'b1',no:'LM-9001',hall:'l',date:'2027-04-16',gn:'س',pays:[]}];
return {sync:clsSync,why:clsWhy,cause:clsCause,CFG,B:()=>B,EXG:()=>EXG,close:d=>{const v=chBal('cash',d);CLS.push({d,v:2,c:{cash:v},sys:{cash:v},df:{cash:0},ts:d+'T21:00:00Z',h:[{ts:d+'T21:00:00Z',by:'المالك',why:'حفظ الإقفال'}]})},CLS:()=>CLS,bal:d=>chBal('cash',d)};`)(st);
  return { ...api, st };
}
const last = (a, d) => a.CLS().find(c => c.d == d).h.at(-1);
const old = { a: 5000, mt: 'cash', d: '2026-11-20', no: 'R-9001', ts: '2026-12-23T18:45:00Z', u: 'المالك' };
test('the real case: a backdated deposit, then the opening balance corrected', async () => {
  const a = rig(); a.close(D1); a.close(D2); await a.sync(); assert.equal(a.st.sv, 0);
  a.B()[0].pays.push({ ...old }); await a.sync();
  for (const d of [D1, D2]) { const h = last(a, d); assert.match(h.why, /السبب: اتسجل: دفعة حجز LM-9001 \(Lamour 16\/04\/2027\)، إيصال R-9001 5,000 ج، بتاريخ 20\/11\/2026/); assert.equal(h.by, 'المالك'); assert.deepEqual(h.sys.cash, [1000, 6000]) }
  a.CFG.open.cash = -4000; await a.sync();
  const h = last(a, D1); assert.match(h.why, /اتعدّل: الرصيد الافتتاحي من 1,000 لـ -4,000 ج/); assert.equal(h.by, ''); assert.equal(a.CLS()[0].df.cash, 0); assert.equal(a.CLS()[0].c.cash, 1000);
  assert.ok(!JSON.stringify(a.CLS()).includes('موظفة') && !a.st.lg.join().includes('موظفة'), 'the last user of the system is never named');
});
test('a removed or corrected entry says what, not who', async () => {
  const a = rig(); a.B()[0].pays.push({ ...old, d: D1, u: 'موظفة' }); a.close(D2); await a.sync();
  a.B()[0].pays[0].a = 3000; await a.sync(); assert.match(last(a, D2).why, /اتعدّل: .* من 5,000 لـ 3,000/); assert.equal(last(a, D2).by, '');
  a.B()[0].pays = []; await a.sync(); assert.match(last(a, D2).why, /اتشال: /); assert.equal(last(a, D2).by, '');
});
test('nothing remembered: a late entry is found by its time; what cannot be proved names nobody', async () => {
  const a = rig(); a.close(D2); a.B()[0].pays.push({ ...old }); await a.sync(); assert.match(last(a, D2).why, /R-9001/);
  const b = rig(); b.close(D2); b.CFG.open.cash = 0; await b.sync(); assert.match(last(b, D2).why, /السبب مش باين/); assert.equal(last(b, D2).by, '');
});
test('an entry dated after the closed day is not a reason, and the memory survives a restart', async () => {
  const ls = {}; const a = rig(ls); await a.sync();
  const b = rig(ls); b.close(D1); b.B()[0].pays.push({ ...old }, { ...old, no: 'R-9002', d: '2026-12-20', a: 700 }); await b.sync();
  assert.match(last(b, D1).why, /R-9001/); assert.doesNotMatch(last(b, D1).why, /R-9002/);
});
test('an expense paid from the owner pocket moves nothing and explains nothing', async () => {
  const a = rig(); a.close(D2); await a.sync(); a.EXG().push({ id: 'e', d: D1, a: 100, mt: 'cash', own: 1, no: 'V-9', ts: '2026-12-23T10:00:00Z', cat: 'x' }); await a.sync(); assert.equal(a.st.sv, 0);
});
test('lines saved before the fix lose the name; other history lines stay', () => {
  const { why } = rig(), z = why({ why: 'المحسوب اتغيّر لوحده بعد: 📲 رسالة', by: 'موظفة' }); assert.equal(z.by, ''); assert.match(z.why, /مش هي السبب بالضرورة/);
  assert.deepEqual(why({ why: 'حفظ الإقفال', by: 'المالك' }), { why: 'حفظ الإقفال', by: 'المالك' });
});
