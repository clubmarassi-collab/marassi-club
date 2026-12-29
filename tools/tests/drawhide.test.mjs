// DRAWHIDE1 (owner 29/12/2026): what the owner takes for himself is not shown to staff; home, charity and the hall's own lines stay. Invented data only.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML, line } from './lib.mjs';
const env = owner => new Function('S', 'FIX', [line('const isHomeFx='), line('const ownDraw='), line('const accFix='), line('const FIXL=')].join('\n') + '\nreturn {accFix,FIXL}')({ owner }, L);
const L = [{ n: 'بند خاص', k: 'draw' }, { n: 'مصاريف البيت', k: 'draw' }, { n: 'صدقة', k: 'draw' }, { n: 'إيجار', k: 'exp' }, { n: 'بند خاص ٢', k: 'draw', acc: true }, { n: 'غسيل', k: 'exp', acc: false }];
test('staff see home, charity and hall lines; not the owner\'s own; his tick decides line by line', () => {
  assert.deepEqual(env(false).FIXL().map(z => z.i), [1, 2, 3, 4]); assert.equal(env(true).FIXL().length, 6);
});
test('a payment carries the hidden mark and the place its cash left from', () => {
  assert.match(HTML, /cat:x\.k=='draw'\?'البيت وبنود المالك':'بند شهري ثابت'[^}]*hid:!accFix\(x\),fs:e\.fs\?1:0/);
  const f = new Function('EMP', 'FIX', HTML.slice(HTML.indexOf('const empFs='), HTML.indexOf(';', HTML.indexOf('const empFs=')) + 1) + 'return empFs()');
  assert.deepEqual(f([], [{ n: 'x', l: [{ a: 5, fs: 1 }, { a: 7 }, { a: 9, fs: 1, mt: 'insta' }] }]).map(x => x.a), [5]);
});
test('no staff press opens, pays or prints a hidden line, and paying it prints nothing by itself', () => {
  assert.match(HTML, /function fixPayModal\(i\)\{const x=FIX\[i\],hd=!accFix\(x\);if\(hd&&!S\.owner\)/); assert.match(HTML, /hd=!accFix\(x\);if\(hd&&!S\.owner\)break;/);
  assert.match(HTML, /case 'fixv':\{const x=FIX\[i\],o=x\.l\[\+a\.dataset\.z\];if\(!S\.owner&&!accFix\(x\)\)break;/); assert.match(HTML, /if\(hd\)toast\(svTxt\('تم التسجيل','costs\/fix'\)\);else printV\(/);
});
