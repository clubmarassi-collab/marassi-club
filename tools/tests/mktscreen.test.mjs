// Gold and dollar move to their own owner-only screen (owner 24/12): nothing on the home screen, no opening message, pending transfers kept in the bell.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const fnBody = n => { const i = HTML.indexOf('function ' + n + '('); assert.ok(i > 0, n); return HTML.slice(i, HTML.indexOf('\nfunction ', i + 10)) };
test('home screen draws no gold/dollar card, both layouts', () => {
  assert.ok(!/mktBox\(\)/.test(fnBody('vDashboard')), 'no mktBox on the dashboard');
  const calls = HTML.match(/mktBox\(\)/g) || []; assert.equal(calls.length, 1, 'only the new screen calls it');
  assert.match(HTML, /function vMkt\(\)\{if\(!S\.owner\)return lockView\('الدهب والدولار'\);return head\('الدهب والدولار',[^)]*\)\+mktBox\(\)\}/);
});
test('own screen, owner only, in the menu (desktop sidebar and «المزيد»)', () => {
  assert.match(HTML, /\['market','chart','الدهب والدولار','o'\]/);
  assert.match(HTML, /electricity:vElc,market:vMkt\}\[S\.route\]/);
  assert.match(HTML, /const PERM=\{[^}]*o:\(\)=>S\.owner/);
});
test('no opening message about gold/dollar', () => {
  assert.ok(!/setTimeout\(function hl\(\)\{ownHello\(\)/.test(HTML), 'ownHello is not scheduled');
  assert.ok(!/ownHello\(\)/.test(HTML.replace(/function ownHello\(\)/, '')), 'nothing calls ownHello');
});
test('pending transfers still reach the owner in the bell, never staff', () => {
  const t = fnBody('tasks');
  assert.match(t, /try\{if\(S\.owner\)\{const n=trfPend\(\)\.length;if\(n\)out\.push\(\{k:'trf\|'\+T\+'\|'\+n,[^}]*go:'trf'\}\)\}\}catch\(_\)\{\}/);
  assert.match(HTML, /const GO=\{elc:'electricity',fls:'flash',trf:'treasury'\};/);
  assert.match(HTML, /pendCard\(\)\+trfCard\(\)/, 'the card in «خزنة المكتب» stays');
});
