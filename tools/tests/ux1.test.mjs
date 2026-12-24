// Display round 1 (owner 24/12): phone page heads take less height. Sizes and spacing only, phones only, never paper.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('phone-only, screen-only, scoped to the page head, no paper and no hidden buttons', () => {
  const i = HTML.indexOf('<style id="ux1">'), css = HTML.slice(i, HTML.indexOf('</style>', i));
  assert.ok(i > 0); assert.match(css, /@media screen and \(max-width:760px\)\{/);
  assert.ok(!/#pr\b|@media print/.test(css));
  for (const r of css.split('}').map(s => s.split('{')[0].trim()).filter(s => s && !s.startsWith('@') && !s.startsWith('/*') && !s.startsWith('<')))
    assert.ok(/#view \.ph|html\.jvx \.jvph|#view \.toolbar\.tsearch|#view details\.bfilt>summary/.test(r), 'only the page head and the bookings search row: ' + r);
  assert.ok(!/display:none|visibility:hidden|order:/.test(css), 'nothing hidden or moved');
});
