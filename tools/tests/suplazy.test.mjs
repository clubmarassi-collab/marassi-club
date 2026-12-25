// SUPLAZY1: on the suppliers screen the linked weddings and the transactions list are built only when opened.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const k = HTML.indexOf('const LZ=new Map();'), src = HTML.slice(k, HTML.indexOf('\nfunction vSup(', k));
test('a closed list carries no rows; opening it builds them once', () => {
  let listener = null, built = 0;
  const document = { addEventListener: (n, f) => { if (n === 'toggle') listener = f } };
  const f = new Function('document', 'esc', src + ';return {lzDet,LZ}')(document, String);
  const html = f.lzDet('الحركات (2)', () => { built++; return '<div>صف</div>' }, 'margin-top:12px');
  assert.doesNotMatch(html, /صف/); assert.match(html, /data-lz="lz1"/); assert.equal(built, 0);
  const body = { dataset: {}, innerHTML: '' }, det = { dataset: { lz: 'lz1' }, open: true, querySelector: () => body };
  listener({ target: det }); listener({ target: det });
  assert.equal(built, 1); assert.equal(body.innerHTML, '<div>صف</div>');
});
test('the suppliers screen uses it for the two long lists, and each draw drops the old builders', () => {
  const i = HTML.indexOf('function vSup('), v = HTML.slice(i, HTML.indexOf('\nfunction ', i + 20));
  assert.match(v, /lzDet\('الأفراح المرتبطة بيه \('\+L\.length\+'\)',\(\)=>L\.map/); assert.match(v, /lzDet\('الحركات \('\+x\.l\.length\+'\)',\(\)=>x\.l\.map/);
  assert.ok(!/<summary>الحركات/.test(v)); assert.match(HTML, /function renderView\(soft\)\{try\{LZ\.clear\(\)\}catch\(_\)\{\}/);
});
