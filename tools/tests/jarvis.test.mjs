// Owner 23/12: the home screen looks like a command centre. Looks only: same figures, same taps, nothing saved.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*JV1 '), code = HTML.slice(i, HTML.indexOf('/*JV1-END*/', i)), hero = code.slice(code.indexOf('function jvHero'), code.indexOf("document.addEventListener('click'"));
const run = x => new Function('byH', 'B', 'act', 'today', 'addD', 'esc', 'wdOf', 'fD', 'S', 'HALLS', 'mn', 'couple', 'times', hero + '\nreturn jvHero')(
  (L, h) => h == 'all' ? L : L.filter(b => b.hall == h), x.B, b => b.st != 'ملغي', () => '2026-12-23', (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) },
  String, () => 'الأربعاء', String, { dv: 'all' }, { m: { n: 'Marassi Club' }, l: { n: 'Lamour' } }, n => Math.round(n).toLocaleString('en-US'), b => b.gn, () => ['6:00 م'])(x);
const b = { id: 'b1', no: 'MC-1', gn: 'أحمد', hall: 'm', date: '2026-12-26', per: 'n' };
test('hero shows the figures it is given, the next wedding with hall and date, and the same hall filter', () => {
  const h = run({ B: [b], T: 100000, Pd: 69900, out: 30100, pct: 69.9, K: 40000, in30: [b], mth: 1, pend: 0, next: b });
  for (const s of ['100,000', '69,900', '30,100', '60,000', 'التكلفة المباشرة 40,000', '>69<u>%', 'data-open="b1"', 'Marassi Club · الأربعاء 2026-12-26', 'data-act="dv" data-v="l"', 'data-act="calday" data-d="2026-12-26"']) assert.ok(h.includes(s), s);
  assert.ok(!/undefined|NaN/.test(h));
});
test('no coming wedding: still draws', () => assert.ok(!run({ B: [], T: 0, Pd: 0, out: 0, pct: 0, K: 0, in30: [], mth: 0, pend: 0 }).includes('jvnx')));
test('looks only: nothing saved from here, and the styles never reach paper', () => {
  assert.ok(!/\bput\(|\bsv\(|dbw\(|\.set\(\{|delete /.test(code));
  const css = HTML.slice(HTML.indexOf('<style id="jv1">')); assert.match(css.slice(0, 400), /@media screen\{/); assert.ok(!css.slice(0, css.indexOf('</style>')).includes('#pr'));
});
