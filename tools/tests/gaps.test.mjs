// GAPFIX1 / GAPS1: lines added to the money review, a chat opened by hand, a day closed without counting. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
process.env.TZ = 'Africa/Cairo';
const pick = re => { const m = re.exec(HTML); assert.ok(m, String(re)); return m[0] }, U = 'موظفة', O = 'المالك', iso = n => new Date(Date.now() + n * 864e5).toISOString(), day = n => iso(n).slice(0, 10);
const run = d => { const c = { B: [], CLS: [], LOC: [], HOME: [], SUP: [], outs: [], aud: {}, SEQ: {}, tail: {}, ...d }, set = {};
  const f = new Function('c', 'set', `const {B,CLS,LOC,HOME,SUP,SEQ}=c,MRGONE={},today=()=>new Date().toISOString().slice(0,10),P=b=>b.pays||[],LS={get:()=>c.tail,set:(k,v)=>Object.assign(set,v)},dmy=d=>String(d).split('-').reverse().join('/'),money=n=>String(n),devNm=()=>'',mrDay=t=>String(t).slice(0,10),outsAll=()=>c.outs,locPaid=l=>(l.pays||[]).reduce((t,p)=>t+p.a,0),L=[],MR={aud:c.aud,ext:{push:f=>L.push(f)}};${pick(/^const mrN=.*$/m)}\n` + between('/*GAPS1-BEGIN', '/*GAPS1-END*/') + `\nreturn L[0]({inR:t=>!!t&&String(t)>=new Date(Date.now()-30*864e5).toISOString()})`); return { R: f(c, set), set } };
const bk = (id, x) => ({ id, no: id, st: 'مؤكد', hall: 'm', per: 'e', date: day(20), cts: iso(-3), cu: U, pays: [], ...x });
test('free lines, cancelled weddings, locations', () => {
  const { R } = run({ B: [bk('a', { extras: [{ t: 'كراسي', p: 0 }, { t: 'ستارة', p: 5 }] }), bk('b', { cu: O, extras: [{ t: 'كراسي', p: 0 }] }), bk('c', { st: 'ملغي', date: day(-3), cx: { keep: 5 } }), bk('d', { st: 'ملغي', date: day(-4) }), bk('e', { date: day(-4) }), bk('f', { st: 'ملغي' })], LOC: [{ id: 'l', date: day(-2), a: 10, pays: [{ a: 4 }] }, { id: 'm', date: day(-2), a: 10, pays: [{ a: 10 }] }, { id: 'n', date: day(30), a: 10 }] }), k = R.map(r => r.k + (r.f === 0 ? '|0' : ''));
  assert.deepEqual(k.sort(), ['cd|c', 'lc|l|6', 'zr|a|1', 'zr|b|1|0'].sort());
});
test('a number used twice; the newest number with no paper only after half an hour; the same paper seen from two lists is one', () => {
  const p = (no, a, n) => ({ no, a, ts: iso(n) }), t = iso(-1), B = [bk('a', { pays: [p('R-00001', 5, -2), p('R-00002', 5, -2)] }), bk('b', { pays: [p('R-00002', 7, -1)] })], outs = [{ no: 'V-00001', a: 9, ts: t }], HOME = [{ no: 'V-00001', a: 9, ts: t }];
  const x = run({ B, outs, HOME, SEQ: { i: 3, o: 1 } }); assert.deepEqual(x.R.map(r => r.k), ['tw|R-00002|2']); assert.ok(x.set['R-00003']);
  assert.ok(run({ B, outs, HOME, SEQ: { i: 3, o: 1 }, tail: { 'R-00003': Date.now() - 31 * 60e3 } }).R.some(r => r.k == 'tail|R|1|R-00003'));
});
test('days nobody counted: one line, open only for the ones closed by the clock', () => {
  const c = (n, x) => ({ d: day(n), c: { cash: 1 }, ...x }); let { R } = run({ CLS: [c(-3, { auto: 1 }), c(-2, { nc: 1 }), c(-1)] }); assert.equal(R.length, 1); assert.equal(R[0].f, 1);
  ({ R } = run({ CLS: [c(-2, { nc: 1 }), c(-1)] })); assert.equal(R[0].f, 0);
});
test('new suppliers and staff, a monthly amount changed; not the owner’s own', () => {
  const e = (d, ch, x) => ({ t: iso(-1), c: 'costs', d, un: U, ch: [ch], ...x }), nw = { p: '[id:x]', o: null, n: '{"n":"ج"}' }, { R } = run({ aud: { 1: e('sup', nw), 2: e('emp', nw, { role: 'owner' }), 3: e('sup', { p: '[id:x].mf', o: '1', n: '2' }), 4: e('sup', { p: '[id:x].l[no:V-1]', o: null, n: '{}' }) } });
  assert.equal(R.length, 2);
});
test('a chat opened by hand never counts as sent', () => {
  const walS = new Function(pick(/^const walS=.*$/m) + 'return walS')(); assert.ok(walS({ k: 'receipt' }, 'receipt')); assert.ok(!walS({ k: 'receipt', h: 1 }, 'receipt'));
  assert.match(line('function waSend('), /waRecord\(b,kind,1\)/); assert.ok(!/WL\.some\(w=>w&&w\.k==/.test(HTML)); assert.match(HTML, /waRecord\(b,j\.needC\?'contract':'receipt'\)/);
});
test('lowered after full payment, after the wedding', () => {
  const cw = new Function('P', 'mrDay', pick(/^const cutWhen=.*$/m) + 'return cutWhen')(b => b.pays, t => t.slice(0, 10)), b = { date: '2026-12-20', pays: [{ a: 100, ts: '2026-12-10' }, { a: 50, ts: '2026-12-22' }] };
  assert.equal(cw(b, { ts: '2026-12-15T10', oldT: 150, newT: 100 }).length, 0); assert.equal(cw(b, { ts: '2026-12-15T10', oldT: 100, newT: 90 }).length, 1); assert.equal(cw(b, { ts: '2026-12-23T10', oldT: 150, newT: 90 }).length, 2); assert.equal(cw(b, { ts: '2026-12-23T10', oldT: 150, newT: 160 }).length, 0);
});
