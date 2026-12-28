// 28/12/2026: one button closes the day; a day left open closes by itself at 12:00 noon of the next day, uncounted. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
const biz = between('const HALLS={m:', 'const attDays=').slice(0, -'const attDays='.length);
const blk = between('let CLST=0,CLSFRESH=0', "setInterval(()=>{try{if(S&&S.owner&&S.ready&&!OBX.length)clsKick()").replace(/setInterval\(\(\)=>\{try[^]*$/, '');
const auto = between('/* EASYCLOSE owner', 'setInterval(()=>{clsAuto()},60e3);').replace('setInterval(()=>{clsAuto()},60e3);', '').replaceAll('Date.now()', 'st.now');
const save = between(" case 'clsf':{", 'money(Math.abs(n-v)));break}');
const D = '2026-12-15', N1 = '2026-12-16';
function rig(now, o = {}) {
  const st = { sv: 0, lg: [], toast: [], now: +new Date(now), ...o };
  return new Function('st', `const mLbl=m=>m,refW=x=>x,dmy=d=>String(d||'').split('-').reverse().join('/'),LS={get:(k,d)=>d,set(){}},S={owner:st.owner!==false,ready:true,acc:{trd:'${D}'}},db={},window={},me=()=>'المالك',meName=()=>'المالك',toast=(t)=>st.toast.push(t),sv=async()=>{st.sv++},lg=(a)=>st.lg.push(a),bellCheck=()=>{},awDiag=(a,b)=>{throw new Error(b)},setTimeout=()=>0,clearTimeout=()=>{},setInterval=()=>0,addEventListener=()=>{};let OBX=[],MREPSAVED=0;${biz}
${blk}
${auto}
CLSFRESH=st.now-120e3;CFG.open={cash:1000,cus:0};B=[{id:'b1',no:'LM-9001',hall:'l',date:'2027-04-16',gn:'س',pays:[]}];
return {st,S,sync:clsSync,due:clsDue,auto:clsAuto,CLS:()=>CLS,B:()=>B,CFG,OBX,setFresh:v=>CLSFRESH=v,old:oldPayD,pre:prePayD,cl:(d,x)=>CLS.push({d,v:2,c:{cash:chBal('cash',d)},sys:{cash:chBal('cash',d)},df:{cash:0},ts:d,h:[],...x}),save:async(o)=>{const fd=new Map(Object.entries(o)),btn={};switch('clsf'){${save}}return CLS.find(x=>x.d==S.acc.trd)}}`)(st);
}
test('nothing closes before noon of the next day; at noon it does, once', async () => {
  let a = rig(N1 + 'T11:59:00'); a.cl('2026-12-14'); await a.auto(); assert.equal(a.CLS().length, 1);
  a = rig(N1 + 'T12:00:00'); a.cl('2026-12-14'); await a.auto(); await a.auto(); assert.equal(a.CLS().length, 2); assert.equal(a.st.sv, 1);
  const c = a.CLS()[1]; assert.equal(c.d, D); assert.equal(c.auto, 1); assert.equal(c.id, 'auto-' + D); assert.equal(c.c.cash, 1000);
});
test('a program opened days later closes every day in between, never today and never an old gap', async () => {
  const a = rig('2026-12-20T13:00:00'); a.cl('2026-12-10'); a.cl('2026-12-16'); await a.auto();
  assert.deepEqual(a.CLS().filter(c => c.auto).map(c => c.d), ['2026-12-17', '2026-12-18', '2026-12-19']);
  assert.deepEqual(rig('2026-12-20T13:00:00').due(+new Date('2026-12-20T13:00:00')), [], 'no closing at all yet: nothing');
});
test('not on a staff device, with waiting saves, or before the server copy settled', async () => {
  let a = rig(N1 + 'T13:00:00', { owner: false }); a.cl('2026-12-14'); await a.auto(); assert.equal(a.st.sv, 0);
  a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); a.OBX.push(1); await a.auto(); assert.equal(a.st.sv, 0);
  a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); a.setFresh(a.st.now - 5e3); await a.auto(); assert.equal(a.st.sv, 0); a.setFresh(0); await a.auto(); assert.equal(a.st.sv, 0);
});
test('an uncounted day follows late entries without a difference; a counted one still shows it', async () => {
  const a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); await a.auto(); a.B()[0].pays.push({ a: 500, mt: 'cash', d: '2026-12-14', no: 'R-1' }); await a.sync();
  const [x, y] = a.CLS(); assert.equal(x.c.cash, 1000); assert.equal(x.df.cash, -500); assert.equal(y.c.cash, 1500); assert.equal(y.df.cash, 0);
});
test('one press = matching; a typed count = the difference; bad text saves nothing', async () => {
  const a = rig(D + 'T22:00:00'); let r = await a.save({}); assert.deepEqual([r.c.cash, r.df.cash, r.auto], [1000, 0, undefined]); assert.deepEqual(Object.keys(r.c), ['cash']);
  r = await a.save({ cnt: '٩٥٠' }); assert.deepEqual([r.c.cash, r.df.cash], [950, -50]); r = await a.save({ cnt: '1,200' }); assert.equal(r.df.cash, 200); assert.equal(a.CLS().length, 1);
  const n = a.st.sv; await a.save({ cnt: 'abc' }); assert.equal(a.st.sv, n); a.S.acc.trd = '2099-01-01'; await a.save({}); assert.equal(a.st.sv, n);
});
test('saving never touches the opening balance; an old count of another channel stays', async () => {
  const a = rig(D + 'T22:00:00'); a.cl(D, { c: { cash: 1000, wallet: 70 }, sys: { cash: 1000, wallet: 0 }, df: { cash: 0, wallet: 70 } }); const r = await a.save({ cnt: '900' });
  assert.equal(r.c.wallet, 70); assert.equal(r.df.wallet, 70); assert.deepEqual(a.CFG.open, { cash: 1000, cus: 0 });
  assert.equal(HTML.includes('mtchf'), false); assert.equal(HTML.includes('data-act="match"'), false);
});
test('closing an auto day by hand makes it counted', async () => {
  const a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); await a.auto(); const r = await a.save({ cnt: '1000' }); assert.equal(r.auto, undefined); assert.equal(a.CLS().length, 2); assert.equal(r.h.length, 2);
});
test('late owner payment: into its own day when nobody counted, into the opening balance when somebody did', async () => {
  const a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); await a.auto(); assert.equal(a.old(D), true, 'staff still refused'); assert.equal(a.pre(D), false); assert.equal(a.pre('2026-12-14'), true);
  await a.save({}); assert.equal(a.pre(D), true);
});
