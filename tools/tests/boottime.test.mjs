// Start-up timing watcher: reads only, writes one diag note after 40 s, never touches the start-up path.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*BOOTT1'), code = HTML.slice(i, HTML.indexOf('/*BOOTT1-END*/', i));
test('inside the main block, one diag write after 40 s, no other writes', () => {
  const s = HTML.indexOf("const S={route:'dashboard'"), e = HTML.indexOf('</script>', s); assert.ok(i > s && i < e);
  assert.equal((code.match(/diagPut\(/g) || []).length, 1); assert.match(code, /,40000\)/);
  assert.ok(!/\bput\(|dbw\(|\bsv\(|localStorage\.setItem/.test(code));
});
test('records stages and first bookings', async () => {
  let wrote = null; const S = { mode: 'db', slow: false }, B = [];
  const timers = []; const win = { __mcStage: 'init' };
  new Function('window', 'performance', 'S', 'B', 'setInterval', 'clearInterval', 'setTimeout', 'diagPut', 'localStorage', 'navigator', 'myPcName', 'DESK', code)(
    win, { timeOrigin: Date.now() - 500, getEntriesByType: () => [{ domContentLoadedEventEnd: 300, loadEventEnd: 400 }] }, S, B, (f) => (timers.push(f), 1), () => {}, (f) => timers.push(f), (id, o) => wrote = [id, o],
    { getItem: () => 'DESKTOP-TEHV4CL' }, { onLine: true }, () => 'نسمة', null);
  timers[0](); win.__mcStage = 'signed'; timers[0](); B.push({}); timers[0](); timers[1]();
  assert.equal(wrote[0], 'boot_DESKTOP-TEHV4CL'); assert.ok(wrote[1].stages.init >= 500); assert.ok(wrote[1].stages.signed >= 500); assert.ok(wrote[1].firstBookings >= 500); assert.equal(wrote[1].firstFromCache, false); assert.equal(wrote[1].pc, 'نسمة');
});
