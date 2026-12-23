// RELOADCLEAN1: 🔄 closes the database line cleanly before reopening; several presses = one reopen; a save being sent gets up to 3 s.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('let RLD=0;async function appReload(){'), j = HTML.indexOf('\ndocument.addEventListener(\'click\',e=>{const a=e.target.closest(\'[data-act=reload]\')', i);
const CODE = HTML.slice(i, j);
function make(busyMs) {
  const ev = []; let busy = busyMs > 0; if (busy) setTimeout(() => { busy = false; ev.push('sent') }, busyMs);
  const env = { toast: () => {}, obxSave: () => ev.push('kept'), get obxBusy() { return busy },
    firebase: { apps: [1], firestore: () => ({ terminate: async () => { ev.push('closed') } }) }, location: { reload: () => ev.push('reload') } };
  const f = new Function('env', `with(env){${CODE};return appReload}`)(env); env.window = env; return { f, ev };
}
test('three presses → the line is closed once, then one reopen', async () => {
  const { f, ev } = make(0); await Promise.all([f(), f(), f()]);
  assert.deepEqual(ev, ['kept', 'closed', 'reload']);
});
test('a save being sent finishes before the reopen', async () => {
  const { f, ev } = make(400); await f();
  assert.deepEqual(ev, ['sent', 'kept', 'closed', 'reload']);
});
test('a database line that does not close in 2 s still reopens', async () => {
  const { f, ev } = make(0);
  const env2 = null; void env2; const t0 = Date.now();
  const g = new Function('env', `with(env){${CODE};return appReload}`)({ toast() {}, obxSave() {}, obxBusy: false, window: { firebase: 1 }, firebase: { apps: [1], firestore: () => ({ terminate: () => new Promise(() => {}) }) }, location: { reload: () => ev.push('reload') } });
  await g(); assert.ok(Date.now() - t0 >= 1900); assert.deepEqual(ev, ['reload']); void f;
});
test('the bar says the sign-in is still finishing (not «not connected») while it is', () => {
  assert.match(HTML, /authp\|authwait\|early\)\$\/\.test\(window\.__mcStage/);
});
