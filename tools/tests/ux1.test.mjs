// Display round 1 (owner 24/12): phone page heads take less height; bookings filter beside search. Sizes and spacing only, phones only, owner only, never paper.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('<style id="ux1">'), raw = HTML.slice(i, HTML.indexOf('</style>', i));
const css = raw.replace(/\/\*[\s\S]*?\*\//g, '').replace('<style id="ux1">', '');
const rules = css.split('}').map(s => s.split('{')[0].trim()).filter(s => s && !s.startsWith('@'));
test('phone-only, screen-only, scoped to the page head and the bookings search row, no paper and no hidden buttons', () => {
  assert.ok(i > 0); assert.match(css, /@media screen and \(max-width:760px\)\{/);
  assert.ok(!/#pr\b|@media print/.test(css));
  assert.ok(rules.length >= 9, 'all rules found: ' + rules.length);
  for (const r of rules)
    assert.ok(/#view \.ph|html\.jvx \.jvph|#view \.toolbar\.tsearch|#view details\.bfilt>summary/.test(r), 'only the page head and the bookings search row: ' + r);
  assert.ok(!/display:none|visibility:hidden|order:/.test(css), 'nothing hidden or moved');
});
test('owner only: every rule needs the owner look (html.jvx), so staff screens stay exactly as live', () => {
  for (const r of rules) for (const sel of r.replace(/\([^)]*\)/g, '()').split(',')) assert.ok(sel.trim().startsWith('html.jvx '), 'owner-only: ' + sel);
});
test('ball re-check after a screen change does nothing without the owner ball', () => {
  const b = HTML.slice(HTML.indexOf('/*BALLFREE'), HTML.indexOf('BALLFREE-END'));
  assert.match(b, /addEventListener\('hashchange'/);
  assert.match(b, /function place\(\)\{tm=0;const b=ball\(\);if\(!b\)return;/);
});
