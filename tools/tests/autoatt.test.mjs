// Automatic attendance by PC (owner 20/12). Check-in on first open, check-out = last real use; hand edits are never overwritten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.lastIndexOf('<script>/*AUTOATT1'), j = HTML.indexOf('</script>', i);
const code = HTML.slice(i + 8, j);
function load({ pc = 'نسمة', owner = false, desk = {}, ATT = [] } = {}) {
  const store = {}, L = {};
  const env = { window: {}, DESK: desk, S: { owner, ready: true }, db: {}, myPcName: () => pc, EMP: [{ id: 'e1', n: 'نسمة محمد' }, { id: 'e2', n: 'غادة' }], ATT,
    sv: async () => {}, uid: () => 'r' + Math.random(), localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } },
    addEventListener: (k, f) => { L[k] = f }, setTimeout() {}, setInterval() {} };
  const k = Object.keys(env); new Function(...k, code)(...k.map(x => env[x]));
  return { api: env.window.__autoatt, ATT, store, L, env };
}
const day = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date());
test('first open on Nesma\'s PC checks her in, marked automatic; once a day only', async () => {
  const { api, ATT } = load();
  await api.checkIn(); await api.checkIn();
  assert.equal(ATT.length, 1); assert.equal(ATT[0].e, 'e1'); assert.equal(ATT[0].d, day()); assert.match(ATT[0].in, /^\d\d:\d\d$/); assert.match(ATT[0].inBy, /^تلقائي \(جهاز نسمة\)/);
});
test('Ghada\'s PC finds Ghada; owner PC / owner sign-in / browser (no desktop program) record nothing', async () => {
  const g = load({ pc: 'الأستاذة غادة' }); await g.api.checkIn(); assert.equal(g.ATT[0].e, 'e2');
  for (const o of [{ pc: 'المالك' }, { owner: true }, { desk: null }]) { const x = load(o); await x.api.checkIn(); assert.equal(x.ATT.length, 0) }
});
test('check-out = last use; later use moves it; a hand edit is never overwritten', async () => {
  const { api, ATT } = load(); await api.checkIn();
  const t1 = Date.now() - 30 * 60e3; assert.ok(api.setOut(day(), t1, 'قفل البرنامج')); assert.match(ATT[0].outBy, /^تلقائي/);
  assert.ok(api.setOut(day(), Date.now(), 'قفل البرنامج'));
  ATT[0].out = '23:05'; ATT[0].outBy = 'المالك';
  assert.equal(api.setOut(day(), Date.now() + 60e3, 'قفل البرنامج'), false); assert.equal(ATT[0].out, '23:05');
});
test('no check-out without a check-in', () => { const { api } = load(); assert.equal(api.setOut(day(), Date.now(), 'x'), false) });
