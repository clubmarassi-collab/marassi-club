// Owner home command board (JVDASH): owner home only, every figure from an existing function, reads only, nothing about gold or the dollar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const c = HTML.slice(HTML.indexOf('/*JVDASH '), HTML.indexOf('/*JVDASH-END*/'));
test('owner home: big core with its four lines and the percentage; bare numbers on the ring only on the PC (mcHome)', () => {
  const i = HTML.indexOf("<div class=\"jv jvbig jvm-${typeof jvMode=='function'?jvMode():'nums'}\">"), line = HTML.slice(HTML.lastIndexOf('\n', i), i + 200);
  assert.ok(i > 0); assert.match(line, /if\(S\.owner&&B\.length\)return/);
  assert.match(HTML, /\.replace\('<div class="jvcore"><\/div>','<div class="jvcore"><\/div>'\+\(typeof jvRing=='function'\?jvRing\(\):''\)\)/);
  const g = HTML.slice(HTML.indexOf('/*JVBIG '), HTML.indexOf('/*JVBIG-END*/')).replace(/\/\*[\s\S]*?\*\//g, '');
  for (const k of ['H.data()', 'chBal(c)', 'W.months()']) assert.ok(g.includes(k), k);
  assert.ok(!/\b(put|sv|lg|fetch)\(/.test(g) && !/mkt|الدهب/.test(g));
  const css = HTML.slice(HTML.indexOf('<style id="jvbig">'), HTML.indexOf('</style>', HTML.indexOf('<style id="jvbig">')));
  assert.ok(!/\.jvr(?![a-z])[^{]*\{display:none|\.jvin[^{]*\{display:none|:not\(\.jvg\)\{display:none/.test(css), 'the four lines, the percentage and the rows stay'); assert.ok(!/#pr\b|@media print/.test(css));
  assert.match(css, /@media \(max-width:760px\)\{html\.jvx #view \.jv\.jvbig \.jvring\{display:none!important\}/, 'no ring on the phone');
});
test('figures come from the functions behind the brain, the welcome panel and the balances', () => {
  for (const k of ['H.data()', 'chBal(c)', 'W.months()', 'W.upcoming(7)', 'W.freeDays(30)', 'remOf(b)']) assert.ok(c.includes(k), k); // the board itself is kept for later; the home now shows the ring
  assert.ok(!/mkt|الدهب|الدولار/.test(c), 'nothing about gold or the dollar');
  assert.ok(!/\b(put|sv|svStf|lg|fetch|waLink|db\.collection)\(/.test(c.replace(/\/\*[\s\S]*?\*\//g, '')), 'reads only');
});
test('every tile opens its own screen; numbers move to new values; reduced motion respected', () => {
  for (const g of ['calendar', 'payments', 'tasks', 'treasury', 'reports']) assert.ok(c.includes(`'${g}'`), g);
  assert.match(c, /function jvdAnim\(\)\{const RM=matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);
  assert.match(c, /classList\.add\('jvd-hit'\)/);
  const css = HTML.slice(HTML.indexOf('<style id="jvdash">'), HTML.indexOf('</style>', HTML.indexOf('<style id="jvdash">')));
  assert.ok(!/#pr\b|@media print/.test(css)); assert.match(css, /@media \(prefers-reduced-motion:no-preference\)\{\s*html\.jvx:not\(\.mlite\) #view \.jvd-t:after/);
  assert.ok(!/backdrop-filter|blur\(/.test(css), 'no large blurs');
});
test('owner screens light up what changed (JVLIVE): owner look only, reads the screen only', () => {
  const l = HTML.slice(HTML.indexOf('/*JVLIVE '), HTML.indexOf('/*JVLIVE-END*/')), code = l.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.match(code, /if\(!v\|\|!own\(\)\)return/); assert.match(code, /classList\.contains\('jvx'\)/);
  assert.ok(!/localStorage|sessionStorage|\b(put|sv|lg|fetch)\(/.test(code), 'saves nothing');
  assert.match(code, /mo\.observe\(v,\{childList:true\}\)/, 'one observer on the screen, no loop');
});
