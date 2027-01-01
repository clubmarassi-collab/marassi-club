// OPENALL1 + LOANPAIR1: a payment and its loan instalment are one pair, and the owner's lines open. Invented data only.
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const LN = cut('/*LOANPAIR1-BEGIN', '/*LOANPAIR1-END*/'), OA = cut('/*OPENALL1-BEGIN', '/*OPENALL1-END*/');
const bal = HTML.match(/const supLoan=s=>[^\n]*/)[0] + '\n' + HTML.match(/function loanBal\(e\)\{[^\n]*/)[0];
const K = new Function('S', `const money=a=>String(a),forM=x=>x.m||String(x.d||'').slice(0,7),eSal0=e=>e.r,esc=String,mNm=m=>m;${bal};${LN};return {lnPair,lnAt,lnLines,lnOf,salSay,salLines,lnB}`)({ owner: true });
const T = '2026-12-31T10:00:00Z', dj = () => ({ id: 's1', l: [{ d: '2026-11-02', k: 'p', a: 4000, ln: 1 }, { d: '2026-12-31', k: 'p', a: 2900, m: '2026-12', ts: T, no: 'V-1', pid: 'p1' }, { d: '2026-12-31', k: 'p', a: 600, mt: 'loan', lnd: 1, m: '2026-12', ts: T, pid: 'p1' }] });
test('new rows are tied by their mark, older ones by the same moment, and two in one moment are left alone', () => {
  const x = dj(); assert.equal(K.lnPair(x.l, x.l[1]), x.l[2]); assert.equal(K.lnPair(x.l, x.l[2]), x.l[1]); x.l.forEach(e => delete e.pid); assert.equal(K.lnPair(x.l, x.l[1]), x.l[2]);
  x.l.push({ d: '2026-12-31', k: 'p', a: 750, ts: T, no: 'V-2' }); assert.equal(K.lnPair(x.l, x.l[2]), null); assert.equal(K.lnPair(x.l, x.l[1]), null); assert.equal(K.lnPair(x.l, x.l[0]), null, 'a row with no moment has no pair');
  const e = { l: [{ d: 'a', k: 'day', a: 200, ts: T }, { d: 'a', k: 'day', a: 50, mt: 'loan', ts: T }] }; assert.equal(K.lnPair(e.l, e.l[0]), e.l[1]) });
test('before the deduction, the instalment, after it, and the loan before and after', () => {
  const x = dj(); assert.deepEqual(K.lnAt('sup', x, x.l[2]), { b0: 4000, b1: 3400 }); const L = K.lnOf('sup', x, x.l[1]).map(z => z[1]); assert.deepEqual(L, ['3500', '-600', '2900', '4000', '3400']);
  x.l.push({ d: '2027-01-31', k: 'p', a: 600, mt: 'loan', lnd: 1, ts: 'z' }); assert.deepEqual(K.lnAt('sup', x, x.l[2]), { b0: 4000, b1: 3400 }, 'an old receipt keeps its own figures'); assert.deepEqual(K.lnAt('sup', x, x.l[3]), { b0: 3400, b1: 2800 }) });
test("a monthly worker's advances come off the salary on the receipt", () => {
  const e = { id: 'e', t: 'm', r: 7000, l: [{ d: '2026-12-05', k: 'adv', a: 450, m: '2026-12' }, { d: '2026-12-12', k: 'adv', a: 350, m: '2026-12' }, { d: '2026-12-31', k: 'sal', a: 6200, m: '2026-12' }, { d: '2026-12-31', k: 'adv', a: 100, m: '2027-01' }] };
  assert.deepEqual(K.salSay(e, '2026-12', e.l[2]), { sal: 7000, adv: 800, pd: 0 }); assert.deepEqual(K.lnOf('emp', e, e.l[2]).map(z => z[1]), ['7000', '-800', '6200']) });
test('nobody but the owner gets an opener, a badge or a loan line', () => {
  const N = new Function('S', `const money=String,esc=String;${LN};return {lnB,lnOf}`)({ owner: false }); assert.equal(N.lnB(500), ''); assert.equal(N.lnOf('sup', dj(), dj().l[1]), null);
  assert.match(OA, /const oaA=\(k,\.\.\.v\)=>S\.owner\?/); assert.match(OA, /const oaL=\(key,ti,f\)=>\{if\(!S\.owner\)return ''/); assert.match(OA, /function oaGo\(s,back\)\{[^\n]*?if\(!S\.owner\)return;/); assert.match(OA, /function oaDeck\(root\)\{if\(!S\.owner/) });
test('every place that writes a payment with an instalment ties the two', () => { assert.equal((HTML.match(/o\.pid=z\.pid=uid\(\)/g) || []).length, 2); assert.match(HTML, /if\(dd>0\)o\.pid=pg;/) });
test('what was paid is one figure: the items paid with the wage are in it, advances and instalments never', () => {
  const P = cut('/*PAIDSAY1-BEGIN', '/*PAIDSAY1-END*/'), E = { id: 'e', n: 'x', t: 'm', stl: { '2026-12': {} }, l: [{ d: '2026-12-04', k: 'adv', a: 450, m: '2026-12' }, { d: '2026-12-11', k: 'adv', a: 350, m: '2026-12' }, { d: '2026-12-30', k: 'sal', a: 5900, m: '2026-12' }, { d: '2026-12-30', k: 'adv', a: 90, m: '2027-01' }] }, D = { id: 'd', n: 'y', t: 'd', l: [{ d: '2026-12-02', k: 'adv', a: 800, loan: 1, m: '2026-12' }, { d: '2026-12-03', k: 'day', a: 210, m: '2026-12' }, { d: '2026-12-03', k: 'day', a: 40, mt: 'loan', m: '2026-12' }] }, X = { id: 'f', n: 'بند', wk: 'e', l: [{ d: '2026-12-30', a: 650, m: '2026-12' }] };
  const F = S => new Function('S', 'FIX', `const money=String,esc=String,forM=x=>x.m||x.d.slice(0,7),lnRow=x=>x.mt=='loan',mslOf=(e,m)=>e.stl&&e.stl[m]||null,empFx=e=>FIX.filter(x=>x.wk==e.id),fixP=(x,m)=>x.l.reduce((t,z)=>t+(forM(z)==m?z.a:0),0),fixA=()=>700,fixLeft=()=>0,mNm=()=>'M',supMonAll=x=>x.v,supPayFor=(ps,o)=>ps.map(e=>{const c=Math.min(o,e.a);o-=c;return{e,cur:e.a-c}}),oaRw=(a,b)=>a+b;${P};return {pdEmp,pdSup,pdCell,pdOff,pdDone,pdEnd,pdFx}`)({ owner: S }, [X]), k = F(true);
  const z = k.pdEmp(E, '2026-12'); assert.equal(z.h, 6550); assert.equal(z.adv, 800); assert.equal(z.fx, 650); assert.deepEqual(z.D.map(g => [g.d, g.a]), [['2026-12-30', 6550]]);
  assert.equal(6700 - z.adv + k.pdFx(E, '2026-12')[0].a, z.h, 'wage, less advances, plus the item, is what was paid'); assert.doesNotMatch(k.pdCell(z, 'M'), /800|650</); assert.match(k.pdCell(z, ''), /سلف 800/);
  const w = k.pdEmp(D, '2026-12'); assert.deepEqual([w.h, w.adv, w.ins], [210, 0, 40]); assert.equal(k.pdEnd(E, '2026-12', 0), 'M خالص ✓'); assert.equal(F(false).pdEnd(E, '2026-12', 0), '');
  const s = { stl: null, v: { old: 300, ps: [{ d: '2026-12-05', a: 1100 }, { d: '2026-12-31', a: 600, mt: 'loan', lnd: 1 }, { d: '2026-12-31', a: 2900 }] } }, q = k.pdSup(s, '2026-12'); assert.deepEqual([q.h, q.ins], [3700, 600]); s.stl = { '2026-12': {} }; assert.equal(k.pdSup(s, '2026-12').h, 4000) });
test('no comparison stands beside the name of anybody who is settled', () => assert.doesNotMatch(HTML, /اتقفل بفرق|من غير فرق/));
