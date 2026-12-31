// STLSHEET1 (31/12/2026): the settlement sheet adds up like the booking's own screen, and is the owner's on the owner's PC only. All data invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return HTML.slice(i, j) };
const one = a => HTML.slice(HTML.indexOf(a), HTML.indexOf('\n', HTML.indexOf(a)));
const mk = B => new Function('B', 'revRows', 'gross', 'total', 'money', `const P=b=>b.pays||[],paid=b=>P(b).reduce((s,x)=>s+(+x.a||0),0);${one('const cxBks=')}\n${cut('function payPair(b)', '\n')}\n${cut('function rPair(b,i)', 'const rKey=')}\n${one('const rKey=')}\n${cut('const stlBks=', 'function stlHTML(')}return {stlData,stlBks}`)(B, b => b.rows, b => b.rows.reduce((s, x) => s + x[2] * x[3], 0), b => b.rows.reduce((s, x) => s + x[2] * x[3], 0) - (+b.disc || 0), String);
const bk = (id, no, hall, o) => ({ id, no, hall, date: '2027-01-05', st: 'مؤكد', rows: [['قاعة', '', 1, 20000], ['هدية', '', 1, 0], ['وجبات', '', 100, 35]], pays: [], ...o });
test('price, discount, gift, payments on different days: the lines give the same total, paid and left', () => {
  const b = bk('b1', 'MC-9001', 'm', { disc: 1000, pays: [{ d: '2026-12-20', a: 5000, no: 'R-2' }, { d: '2026-11-01', a: 7000, no: 'R-1' }] }), D = mk([b]).stlData([b]);
  assert.deepEqual([D.t, D.pd, D.left], [22500, 12000, 10500]); assert.deepEqual(D.pays.map(p => p.no), ['R-1', 'R-2']); assert.equal(D.H[0].rows.reduce((s, x) => s + x.a, 0) - D.H[0].disc, D.t); assert.equal(D.H[0].rows[1].g, true);
});
test('a cancelled booking shows what was returned and what was kept', () => {
  const b = bk('b1', 'LM-9001', 'l', { st: 'ملغي', pays: [{ d: '2026-12-01', a: 7500, no: 'R-1' }], cx: { d: '2026-12-10', keep: 4000, back: 3500, bks: [{ d: '2026-12-10', a: 2000, no: 'V-1' }, { d: '2026-12-12', a: 1500, no: 'V-2' }] } }), D = mk([b]).stlData([b]);
  assert.ok(D.off); assert.deepEqual([D.pd, D.bk, D.keep], [7500, 3500, 4000]); assert.equal(D.back.length, 2);
});
test('both halls: one sheet, and a payment split over them is one line with both numbers', () => {
  const a = bk('b1', 'MC-9001', 'm', { pair: 'b2', pays: [{ d: '2026-12-01', a: 6000, no: 'R-1', sp: 'b2', tot: 10000, spn: 'R-2' }, { d: '2026-12-02', a: 100, no: 'R-3' }] }), c = bk('b2', 'LM-9001', 'l', { pair: 'b1', pays: [{ d: '2026-12-01', a: 4000, no: 'R-2', sp: 'b1', tot: 10000, spn: 'R-1' }] }), M = mk([a, c]);
  for (const s of [a, c]) { const D = M.stlData(M.stlBks(s)); assert.deepEqual(D.pays.map(p => [p.no, p.a]), [['R-1 / R-2', 10000], ['R-3', 100]]); assert.equal(D.pays.reduce((t, p) => t + p.a, 0), D.pd) }
});
test("only the owner's sign-in on his own PC; nothing is saved, counted, logged or printed later by itself", async () => {
  const c = cut('/*STLSHEET1-BEGIN', '/*STLSHEET1-END*/'); for (const w of ['lg(', 'sv(', 'put(', 'dbw(', 'prnCount', 'db.']) assert.ok(!c.includes(w), w);
  const go = (owner, name, real) => new Function('S', 'OFF', 'wkOwnPc', 'WKPC', 'DESK', c.slice(c.indexOf('const stlSee='), c.indexOf('/* both halls for one client')) + 'return stlPc()')({ owner }, () => false, () => name == 'OWN', 'OWN', { childProcess: { exec: async () => ({ stdout: real + '\r\n' }) } });
  assert.equal(await go(true, 'OWN', 'OWN'), true); assert.equal(await go(false, 'OWN', 'OWN'), false); assert.equal(await go(true, 'X', 'OWN'), false); assert.equal(await go(true, 'OWN', 'X'), false);
  assert.ok(HTML.includes("if(!own)prnqAdd(names,nm)")); assert.ok(HTML.includes('async function prnFail(){if(PRN.own){'));
});
