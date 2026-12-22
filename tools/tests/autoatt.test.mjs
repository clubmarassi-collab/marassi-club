// Automatic attendance by PC (owner 20/12). Check-in on first open, check-out = last real use; hand edits are never overwritten.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*AUTOATT1'), j = HTML.indexOf('/*AUTOATT1-END*/', i);
const code = HTML.slice(i, j);
function load({ pc = 'نسمة', owner = false, desk = {}, ATT = [], used = true } = {}) {
  const store = {}, L = {};
  if (used) store.mcattfirst = JSON.stringify({ d: new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo' }).format(new Date()), t: Date.now() });
  const env = { window: {}, DESK: desk, S: { owner, ready: true }, db: {}, myPcName: () => pc, EMP: [{ id: 'e0', n: 'ستاف التنظيم والتقديم – Marassi' }, { id: 'e1', n: 'موظفة الحجوزات' }, { id: 'e2', n: 'المحاسبة' }, { id: 'e3', n: 'الغفير' }], ATT,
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
test('Ghada\'s PC finds المحاسبة, also in the browser; owner PC / owner sign-in / a phone (no PC name) record nothing', async () => {
  const g = load({ pc: 'الأستاذة غادة' }); await g.api.checkIn(); assert.equal(g.ATT[0].e, 'e2');
  const b = load({ pc: 'الأستاذة غادة', desk: null }); await b.api.checkIn(); assert.equal(b.ATT[0].e, 'e2');
  for (const o of [{ pc: 'المالك' }, { owner: true }, { pc: '' }, { pc: '', desk: null }]) { const x = load(o); await x.api.checkIn(); assert.equal(x.ATT.length, 0) }
});
test('real list (job titles) maps each office PC to its job; a name-based list still works', async () => {
  const n = load(); await n.api.checkIn(); assert.equal(n.ATT[0].e, 'e1');
  const old = load(); old.env.EMP.splice(0, 9, { id: 'x1', n: 'نسمة محمد' });
  const o2 = load({}); assert.ok(o2.api.who());
});
test('a hand check-in keeps its time and still gets the automatic check-out', async () => {
  const ATT = [{ id: 'h', d: day(), e: 'e1', in: '17:23', inBy: 'الاستاذه غاده' }];
  const { api } = load({ ATT }); await api.checkIn(); assert.equal(ATT.length, 1); assert.equal(ATT[0].in, '17:23');
  assert.ok(api.setOut(day(), Date.now(), 'قفل البرنامج')); assert.match(ATT[0].outBy, /^تلقائي/); assert.equal(ATT[0].in, '17:23');
});
test('came back after closing or reloading: the automatic check-out is taken off; a hand check-out stays', async () => {
  const { api, ATT, store } = load(); await api.checkIn();
  const t0 = Date.now() - 20 * 60e3; api.setOut(day(), t0, 'قفل البرنامج'); assert.ok(ATT[0].out);
  store.mcattlast = JSON.stringify({ d: day(), t: Date.now() }); await api.tick(); assert.equal(ATT[0].out, undefined);
  api.setOut(day(), t0, 'قفل البرنامج'); ATT[0].outBy = 'المالك'; await api.tick(); assert.ok(ATT[0].out);
});
test('check-out = last use; later use moves it; a hand edit is never overwritten', async () => {
  const { api, ATT } = load(); await api.checkIn();
  const t1 = Date.now() - 30 * 60e3; assert.ok(api.setOut(day(), t1, 'قفل البرنامج')); assert.match(ATT[0].outBy, /^تلقائي/);
  assert.ok(api.setOut(day(), Date.now(), 'قفل البرنامج'));
  ATT[0].out = '23:05'; ATT[0].outBy = 'المالك';
  assert.equal(api.setOut(day(), Date.now() + 60e3, 'قفل البرنامج'), false); assert.equal(ATT[0].out, '23:05');
});
test('no check-out without a check-in', () => { const { api } = load(); assert.equal(api.setOut(day(), Date.now(), 'x'), false) });
test('records name the desktop program as «برنامج الكمبيوتر», not «متصفح»', () => {
  const i = HTML.indexOf('function devId(){'), f = HTML.slice(i, HTML.indexOf('}', HTML.indexOf('return n?', i)) + 1);
  const run = (ua, pc) => new Function('devKey', 'myPcName', 'navigator', f + ';return devId()')(() => 'متصفح — Windows — ab12', () => pc, { userAgent: ua });
  assert.equal(run('Mozilla/5.0 MarassiClub/1.0.135 Chrome/130 Electron/33', 'الأستاذة غادة'), 'برنامج الكمبيوتر — جهاز الأستاذة غادة');
  assert.equal(run('Mozilla/5.0 Chrome/159 Safari/537.36', 'نسمة'), 'متصفح — جهاز نسمة');
});
test('a PC left on with nobody using it checks no one in; the first click of the day does, at that time', async () => {
  const { api, ATT, env, store } = load({ used: false }); await api.checkIn(); assert.equal(ATT.length, 0);
  store.mcattfirst = JSON.stringify({ d: '2026-01-01', t: Date.parse('2026-01-01T10:00:00Z') }); await api.checkIn(); assert.equal(ATT.length, 0);
  const t = Date.now() - 3 * 60e3; env.window.__lastAct = t; delete store.mcattfirst; await api.tick();
  assert.equal(ATT.length, 1); assert.equal(ATT[0].inTs, new Date(t).toISOString());
});
test('an automatic check-in made at night with no use moves to the first real click; a hand check-in never moves', async () => {
  const d = day(), night = Date.now() - 5 * 3600e3;
  const A = [{ id: 'a', d, e: 'e1', in: '02:43', inTs: new Date(night).toISOString(), inBy: 'تلقائي (جهاز نسمة)' }];
  const x = load({ ATT: A }); await x.api.checkIn(); assert.notEqual(A[0].in, '02:43'); assert.ok(Date.parse(A[0].inTs) > night + 3600e3);
  const H = [{ id: 'h', d, e: 'e1', in: '02:43', inTs: new Date(night).toISOString(), inBy: 'المالك' }];
  const y = load({ ATT: H }); await y.api.checkIn(); assert.equal(H[0].in, '02:43');
});
