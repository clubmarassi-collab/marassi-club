// WARCV1 owner 2026-12-23 «المهم رقم علي الاقل يكون عليه واتس اب»: saving needs one ✓ number (any of the three), and the contract goes to a number that showed ✓.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('function awPhone(b)'), src = HTML.slice(i, HTML.indexOf('\n', i));
const mk = (waks = {}, ntf = {}) => new Function('NTF', 'WAKS', 'phK', 'AW_HALLNO', src + '\nreturn awPhone;')(ntf, (d) => waks[d], (x) => String(x || '').replace(/\D/g, ''), () => '01000577739');
const G = '01011111145', W = '01222222233', BR = '01033333344', ok = { ok: true };
test('only the bride is ✓ → the contract goes to the bride, not to the unchecked groom', () => {
  assert.equal(mk({ [BR]: ok })({ gp: G, bp: BR }), BR);
});
test('WhatsApp field typed but not ✓, groom ✓ → the groom', () => {
  assert.equal(mk({ [G]: ok })({ wano: W, gp: G, bp: BR }), G);
});
test('several ✓ → WhatsApp field first, then the groom, then the bride', () => {
  assert.equal(mk({ [W]: ok, [G]: ok, [BR]: ok })({ wano: W, gp: G, bp: BR }), W);
  assert.equal(mk({ [G]: ok, [BR]: ok })({ gp: G, bp: BR }), G);
});
test('a number that already received from us counts as ✓', () => {
  assert.equal(mk()({ gp: G, bp: BR, wal: [{ k: 'contract', ph: BR }] }), BR);
});
test('nothing ever confirmed (old booking) → the old order, never the bride', () => {
  assert.equal(mk()({ wano: W, gp: G, bp: BR }), W); assert.equal(mk()({ gp: G, bp: BR }), G); assert.equal(mk()({ bp: BR }), '');
});
test('a number known bad is never chosen, even if it is first', () => {
  assert.equal(mk({ [BR]: ok }, { ['wak|' + G]: { ok: false } })({ gp: G, bp: BR }), BR);
});
test('the save rule stays: one ✓ on any of the three numbers', () => {
  const a = HTML.indexOf('async function wizSubmit'), body = HTML.slice(a, a + 20000);
  assert.match(body, /L=\[\.\.\.new Set\(\[x0\.gp,x0\.bp,x0\.wano\]\.map\(wakNum\)/); assert.match(body, /if\(L\.length&&!st\.includes\('ok'\)\)/);
});
