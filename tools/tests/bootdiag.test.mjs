// BOOTDIAG1: the start-up note also carries the storage size and how long the sign-in waited on it; nothing in the opening itself waits for it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('sign-in wait on the device storage is timed (still 8 s at most)', () => {
  assert.match(HTML, /const t0 = Date\.now\(\); let r = 'ok'; try \{ await tmo\(firebase\.auth\(\)\.setPersistence\(firebase\.auth\.Auth\.Persistence\.LOCAL\), 8000\) \}/);
});
test('the 40 s note adds storage size, local data size and waiting saves, each with its own time limit', () => {
  const i = HTML.indexOf('/*BOOTT1 start-up timing'), j = HTML.indexOf('/*BOOTT1-END*/', i); const b = HTML.slice(i, j);
  assert.match(b, /setTimeout\(async\(\)=>\{clearInterval\(iv\)/); assert.match(b, /navigator\.storage\.estimate\(\),new Promise\(r=>setTimeout\(\(\)=>r\(null\),5000\)\)/);
  assert.match(b, /o\.lsKB=/); assert.match(b, /o\.obxN=/); assert.match(b, /persA:window\.__mcPersA/); assert.match(b, /\},40000\)/);
});
test('main-thread blocks are timed from the first script, and a busy sample is taken at minute 4-5', () => {
  assert.match(HTML, /new PerformanceObserver\(l => \{ for \(const e of l\.getEntries\(\)\) \{ if \(LT\.length < 400\)/);
  assert.match(HTML, /diagPut\('busy_'\+String\(k\)/); assert.match(HTML, /\},240000\)\}catch\(_\)\{\}\}\)\(\);/);
});
