// Stage 3: an action that crashes right after a tap must say so on screen (once per 20 s), background errors stay quiet.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*DQG3*/'), j = HTML.indexOf('/* drawer */', i);
const code = HTML.slice(i, j);
function load() {
  const L = {}, toasts = [];
  const add = (k, f) => (L[k] = L[k] || []).push(f);
  let now = 1e6; const D = { now: () => now };
  new Function('addEventListener', 'toast', 'Date', code)(add, m => toasts.push(m), D);
  return { fire: (k, e) => L[k].forEach(f => f(e)), toasts, at: t => { now = t } };
}
test('crash 1 s after a tap: one clear message; a second crash within 20 s: no repeat', () => {
  const s = load(); s.at(1e6); s.fire('click'); s.at(1e6 + 1000);
  s.fire('unhandledrejection', { reason: new Error('permission-denied') });
  s.fire('unhandledrejection', { reason: new Error('again') });
  assert.equal(s.toasts.length, 1); assert.match(s.toasts[0], /ممكن ما تكونش اتحفظت/); assert.match(s.toasts[0], /permission-denied/);
});
test('no tap in the last 6 s: quiet', () => {
  const s = load(); s.at(1e6); s.fire('click'); s.at(1e6 + 9000);
  s.fire('error', { message: 'x is not defined' }); assert.equal(s.toasts.length, 0);
});
test('cancelled print / declined dialog: quiet', () => {
  const s = load(); s.at(1e6); s.fire('click'); s.at(1e6 + 500);
  s.fire('unhandledrejection', { reason: { code: 'declined' } }); assert.equal(s.toasts.length, 0);
});
test('problem messages stay 8 s', () => { assert.ok(HTML.includes('setTimeout(()=>el.remove(),bad?8000:3800)}')) });
