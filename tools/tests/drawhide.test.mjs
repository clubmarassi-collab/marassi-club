// DRAWHIDE1 (owner 29/12/2026): what the owner takes for himself is not shown to staff; home, charity and the hall's own lines stay. Invented data only.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML, line } from './lib.mjs';
const env = owner => new Function('S', 'FIX', [line('const isHomeFx='), line('const ownDraw='), line('const accFix='), line('const FIXL=')].join('\n') + '\nreturn {accFix,FIXL}')({ owner }, L);
const L = [{ n: 'بند خاص', k: 'draw' }, { n: 'مصاريف البيت', k: 'draw' }, { n: 'صدقة', k: 'draw' }, { n: 'إيجار', k: 'exp' }, { n: 'بند خاص ٢', k: 'draw', acc: true }, { n: 'غسيل', k: 'exp', acc: false }, { n: 'رد فلوس حجز تجربة', k: 'draw' }];
test('staff see home, charity and hall lines; not the owner\'s own; his tick decides line by line', () => {
  assert.deepEqual(env(false).FIXL().map(z => z.i), [1, 2, 3, 4, 6]); assert.equal(env(true).FIXL().length, 7);
});
test('a payment carries the hidden mark and the place its cash left from', () => {
  assert.match(HTML, /cat:x\.k=='draw'\?'البيت وبنود المالك':'بند شهري ثابت'[^}]*hid:!accFix\(x\),fs:e\.fs\?1:0/);
  const f = new Function('EMP', 'FIX', HTML.slice(HTML.indexOf('const empFs='), HTML.indexOf(';', HTML.indexOf('const empFs=')) + 1) + 'return empFs()');
  assert.deepEqual(f([], [{ n: 'x', l: [{ a: 5, fs: 1 }, { a: 7 }, { a: 9, fs: 1, mt: 'insta' }] }]).map(x => x.a), [5]);
});
test('no staff press opens, pays or prints a hidden line, and paying it prints nothing by itself', () => {
  assert.match(HTML, /function fixPayModal\(i\)\{const x=FIX\[i\],hd=!accFix\(x\);if\(hd&&!S\.owner\)/); assert.match(HTML, /hd=!accFix\(x\);if\(hd&&!S\.owner\)break;/);
  assert.match(HTML, /case 'fixv':\{const x=FIX\[i\],o=x\.l\[\+a\.dataset\.z\];if\(!S\.owner&&!accFix\(x\)\)break;/); assert.match(HTML, /toast\(svTxt\('تم التسجيل','costs\/fix'\)\);if\(!hd\|\|f\.querySelector\('\[data-pr\]'\)\)printV\(/);
});
test('a hidden payment from the accountant\'s own cash is one unnamed row in her day; from the office safe or by transfer it is nothing', () => {
  const O = [{ d: '2026-12-11', mt: 'cash', a: 5, who: 'س', no: 'V-1', ts: 't', _r: ['fix', '0', 0] }, { d: '2026-12-11', mt: 'cash', a: 7, who: 'بند خاص', no: 'V-2', ts: 't', u: 'ي', i: 'استلمها ي', cat: 'ك', hid: true, _r: ['fix', '1', 0] }, { mt: 'cash', a: 8, hid: true, fs: 1, _r: ['fix', '1', 1] }, { mt: 'insta', a: 9, hid: true, _r: ['fix', '1', 2] }, { mt: 'cash', a: 10, hid: true, _r: ['emp', 'h', 0] }];
  const f = owner => new Function('S', 'outsAll', line('const outsDay=') + '\nreturn outsDay()')({ owner }, () => O);
  assert.equal(f(true).length, 5); assert.deepEqual(f(false), [O[0], { d: '2026-12-11', mt: 'cash', a: 7, who: 'حركة خاصة بالمالك', cat: '', no: '', ts: '', u: '', i: '' }]);
  assert.match(HTML, /const DRAWSRC='(fs)?';/); assert.match(HTML, /O=outsDay\(\)/);
});
