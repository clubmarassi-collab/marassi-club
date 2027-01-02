// 28/12/2026: one button closes the day; a day left open closes by itself at 12:00 noon of the next day, uncounted. Made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
const biz = between('const HALLS={m:', 'const attDays=').slice(0, -'const attDays='.length);
const blk = between('let CLST=0,CLSFRESH=0', "setInterval(()=>{try{if(S&&S.owner&&S.ready&&!OBX.length)clsKick()").replace(/setInterval\(\(\)=>\{try[^]*$/, '');
const auto = between('/*CLSFIX1 owner', 'setInterval(()=>{clsAuto()},60e3);').replace('setInterval(()=>{clsAuto()},60e3);', '').replaceAll('Date.now()', 'st.now');
const save = between(" case 'clsf':{", 'money(Math.abs(n-v)));break}');
const D = '2026-12-15', N1 = '2026-12-16';
function rig(now, o = {}) {
  const st = { sv: 0, lg: [], toast: [], now: +new Date(now), ...o };
  return new Function('st', `const mLbl=m=>m,refW=x=>x,dmy=d=>String(d||'').split('-').reverse().join('/'),LS={get:(k,d)=>d,set(){}},S={owner:st.owner!==false,ready:true,acc:{trd:'${D}'}},db={},window={},me=()=>'المالك',meName=()=>'المالك',toast=(t)=>st.toast.push(t),sv=async()=>{st.sv++},lg=(a)=>st.lg.push(a),bellCheck=()=>{},awDiag=(a,b)=>{throw new Error(b)},setTimeout=()=>0,clearTimeout=()=>{},setInterval=()=>0,addEventListener=()=>{};let OBX=[],MREPSAVED=0;const clsTip=()=>true,renderView=()=>{},ask=async(h,p)=>{st.ask=p;if(st.during)st.during();return st.yes!==false};${biz}
${blk}
${auto}
CLSFRESH=st.now-120e3;CFG.open={cash:1000,cus:0};B=[{id:'b1',no:'LM-9001',hall:'l',date:'2027-04-16',gn:'س',pays:[]}];
return {st,S,sync:clsSync,moved:clsMoved,fix:clsFix,due:clsDue,auto:clsAuto,CLS:()=>CLS,B:()=>B,CFG,OBX,setFresh:v=>CLSFRESH=v,old:oldPayD,pre:prePayD,say:lateSay,cl:(d,x)=>CLS.push({d,v:2,c:{cash:chBal('cash',d)},sys:{cash:chBal('cash',d)},df:{cash:0},ts:d,h:[],...x}),save:async(o)=>{const fd=new Map(Object.entries(o)),btn={},f={};switch('clsf'){${save}}return CLS.find(x=>x.d==S.acc.trd)}}`)(st);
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
test('late owner payment: into its own day, counted or not; staff still refused', async () => {
  const a = rig(N1 + 'T13:00:00'); a.cl('2026-12-14'); await a.auto(); assert.equal(a.old(D), true, 'staff still refused'); assert.equal(a.pre(D), false); assert.equal(a.pre('2026-12-14'), false);
  await a.save({}); assert.equal(a.pre(D), false); assert.equal(a.old(D), true);
});

test('one button brings the closed days to the new figure; his own counted difference stays; uncounted days are left', async () => {
  const D3 = '2026-12-18', a = rig('2026-12-20T09:00:00'), H = v => [{ ts: '1', why: 'حفظ الإقفال', ch: { cash: [null, v] } }];
  a.cl('2026-12-14', { h: H(1000) }); a.cl(D, { c: { cash: 950 }, df: { cash: -50 }, h: H(950) }); a.cl(N1, { h: H(1000) }); a.cl(D3, { auto: 1 });
  assert.equal(a.moved().length, 0, 'a counted difference alone is not a change');
  a.B()[0].pays.push({ a: 500, mt: 'cash', d: D, no: 'R-1' });
  const want = [[D, 950, 1450], [N1, 1000, 1500]], got = () => a.moved().map(x => [x.d, x.m.cash.from, x.m.cash.to]);
  assert.deepEqual(got(), want, 'before the check has run'); await a.sync(); assert.deepEqual(got(), want, 'and after it');
  a.B()[0].pays.push({ a: 100, mt: 'cash', d: N1, no: 'R-2' }); await a.sync(); assert.deepEqual(got(), [[D, 950, 1450], [N1, 1000, 1600]], 'two changes add up');
  const n = a.st.sv; a.st.yes = false; await a.fix(); assert.equal(a.st.sv, n); assert.match(a.st.ask, /كان 950.*وهيبقى 1,450/);
  a.st.yes = true; a.st.during = () => { a.B()[0].pays.push({ a: 7, mt: 'cash', d: D, no: 'R-3' }); a.st.during = null }; await a.fix(); assert.equal(a.st.sv, n, 'changed while asking: nothing saved'); a.B()[0].pays.pop();
  await a.fix(); assert.equal(a.st.sv, n + 1); const c = d => a.CLS().find(x => x.d == d);
  assert.deepEqual([c(D).c.cash, c(D).df.cash, c(N1).c.cash, c(N1).df.cash, c('2026-12-14').c.cash], [1450, -50, 1600, 0, 1000]); assert.deepEqual(c(D).h.at(-1).ch.cash, [950, 1450]);
  assert.equal(a.moved().length, 0); const k = a.st.sv; await a.sync(); assert.equal(a.st.sv, k, 'the check finds nothing left');
  a.S.owner = false; await a.fix(); assert.equal(a.st.sv, k);
});
test('a late entry that explains the difference he counted leaves the count alone', async () => {
  const a = rig(N1 + 'T09:00:00'); a.cl(D, { c: { cash: 950 }, df: { cash: -50 }, h: [{ ts: '1', ch: { cash: [null, 950] } }] });
  a.B()[0].pays.push({ a: -50, mt: 'cash', d: D, no: 'R-1' }); assert.equal(a.moved().length, 0); await a.sync(); assert.equal(a.moved().length, 0); assert.equal(a.CLS()[0].df.cash, 0);
});

test('OWNDATE1: late cash enters its own day; the count stays, the difference shows there and on later days, with the cause', async () => {
  const a = rig('2026-12-20T09:00:00'); a.cl('2026-12-14'); a.cl('2026-12-16'); a.cl('2026-12-18'); await a.sync();
  assert.equal(a.pre('2026-12-15'), false); assert.equal(a.pre('2026-12-14'), false); assert.equal(a.pre('2026-11-20'), true, 'before the first closing: already in the opening balance'); assert.equal(a.pre('2026-12-20'), false);
  a.B()[0].pays.push({ a: 700, mt: 'cash', d: '2026-12-16', no: 'R-9', ts: '2026-12-20T07:00:00.000Z', u: 'المالك' }); await a.sync();
  assert.deepEqual(a.CLS().map(c => [c.c.cash, c.sys.cash, c.df.cash]), [[1000, 1000, 0], [1000, 1700, -700], [1000, 1700, -700]]);
  assert.match(a.say('2026-12-16', 'cash'), /خزنة يوم 16\/12\/2026.*الفرق هيظهر/); assert.doesNotMatch(a.say('2026-12-16', 'insta'), /الفرق/); assert.equal(a.say('2026-12-20', 'cash'), ''); assert.match(a.say('2026-11-20', 'cash'), /الرصيد الافتتاحي/);
});
test('OWNDATE1: correcting the date of a payment moves it in or out of the opening balance; other edits never do', () => {
  const ln = HTML.match(/if\(k=='pay'&&d!=o\.d\)\{[^\n]+\}/)[0], go = (o, d) => new Function('k', 'd', 'o', 'nw', 'prePayD', ln + 'return nw.pre')('pay', d, o, { ...o, d }, x => x < '2026-12-03');
  assert.equal(go({ d: '2026-11-20', pre: 1 }, '2026-12-28'), undefined); assert.equal(go({ d: '2026-12-28' }, '2026-11-20'), 1);
  assert.equal(go({ d: '2026-11-20' }, '2026-11-20'), undefined); assert.equal(go({ d: '2026-11-20' }, '2026-11-25'), undefined); assert.equal(go({ d: '2026-11-20', pre: 1 }, '2026-11-25'), 1);
});
