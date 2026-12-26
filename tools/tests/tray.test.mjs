// TRAY1 (26/12/2026): on the owner's PC X puts the window away and the program goes on beside the clock. Then «جارفيز» alone is not for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HTML } from './lib.mjs';
const SRC = fs.readFileSync(new URL('./jvfix.test.mjs', import.meta.url), 'utf8').split("\ntest('")[0].replace(/^import .*$/gm, '');
const { load, ask } = new Function('HTML', 'PXNOW', 'assert', SRC + ';return {load,ask}')(HTML, (await import('./lib.mjs')).PXNOW, assert);
const FOR_IT = ['جارفيز مراسي', 'جارفيس مراسي مين حضر النهارده؟', 'جارفيز فاضل كام على حجز سامي حسن؟', 'رصيد الخزنة كام؟', 'Jarvis, what is the balance?', 'جارفيز مراسي وريني الحجوزات'],
  NOT = ['جارفيز', 'جارفيز وريني كوشة مراسي', 'نهلة جت الساعة كام؟', 'مين خد الفلوس من على المكتب؟', 'افتح كاميرا المكتب', 'جارفيز كاميرات وريني الباب', 'جارفيز مين دخل المخزن؟', 'وريني فيديو حجز امبارح'];
test('window put away: only its full name, or the hall\'s own records', () => {
  for (const q of FOR_IT) { const x = load(); x.env.window.__mcHid = 1; x.LV.wk = Date.now() - 3000; x.LV.ans = 0; assert.equal(x.F.other(q), false, q) }
  for (const q of NOT) { const x = load(); x.env.window.__mcHid = 1; x.LV.wk = Date.now() - 3000; x.LV.ans = 0; assert.equal(x.F.other(q), true, q) } });
test('window put away: after an answer in the same talk he goes on without a name, but never for «جارفيز كاميرات»', () => {
  const x = load(); x.env.window.__mcHid = 1; x.LV.wk = Date.now() - 9000; x.LV.ans = Date.now() - 2000; assert.equal(x.F.other('طيب وبكرة؟'), false); assert.equal(x.F.other('جارفيز كاميرات وريني الباب'), true) });
test('window in front: nothing changes', () => { for (const h of [undefined, 0]) { const x = load(); x.env.window.__mcHid = h; for (const q of ['جارفيز', 'وريني الحجوزات', 'نهلة جت الساعة كام؟', 'الجو عامل ايه؟']) assert.equal(x.F.other(q), false, q) } });
test('a name still being written waits for its second word', () => {
  const x = load(); x.env.window.__mcHid = 1; x.LV.wk = Date.now(); x.LV.ans = 0; x.LV.auto = 1; const it = x.F.item(); it.q = it.q0 = 'جارفيز'; it.l = 'ar'; it.ai = 'تحت امرك'; x.LV.last = Date.now(); assert.equal(x.F.gate(it, 0), 'wait'); x.LV.last = Date.now() - 2000; assert.equal(x.F.gate(it, 1), 'other') });
test('the shell: every PC without the mark closes as before', () => {
  const y = fs.readFileSync(new URL('../../.github/workflows/build.yml', import.meta.url), 'utf8'), m = JSON.parse(Buffer.from(y.match(/files = json\.loads\(base64\.b64decode\("([A-Za-z0-9+/=]+)"\)/)[1], 'base64').toString('utf8'))['desktop/main.js'];
  assert.match(m, /w\.on\('close', e => \{ if \(leaving \|\| !keep\(\) \|\| !icon1\(\)\) return; e\.preventDefault\(\); w\.hide\(\) \}\)/); assert.match(m, /'tray\.on'/); assert.match(m, /app\.on\('window-all-closed', \(\) => app\.quit\(\)\)/); assert.match(m, /backgroundThrottling: false/) });
