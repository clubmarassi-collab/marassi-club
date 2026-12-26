// HANGLOG1 (2026-12-26): the desktop program notes a hang on this PC only. Fake clock, nothing real.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*HANGLOG1'), CODE = HTML.slice(i, HTML.indexOf('\n}\n</script>', i));
function rig({ ua = 'x MarassiClub/1 Electron/33', files = {} } = {}) {
  let now = 1e12, obs = null, tick = null; const on = {}, r = { files, exec: 0, mem: 100, b: 0 };
  class D extends Date { constructor(...a) { a.length ? super(...a) : super(now) } static now() { return now } }
  class PO { constructor(f) { obs = f } observe() {} static get supportedEntryTypes() { return ['long-animation-frame'] } }
  const document = { hidden: false, addEventListener: (k, f) => { on[k] = f }, getElementsByTagName: () => [], querySelectorAll: () => [] };
  const env = { navigator: { userAgent: ua, connection: { effectiveType: '4g', rtt: 100, downlink: 2 } }, window: { PerformanceObserver: PO, __jv: { stat: () => ({ q: 1 }) } }, PerformanceObserver: PO, performance: { now: () => now - 1e12, memory: { get usedJSHeapSize() { return r.mem * 1048576 } } }, document, Date: D, addEventListener: (k, f) => { on[k] = f }, setInterval: f => { tick = f }, APPV: 7, S: { route: 'bookings' }, OBX: [1], DESK: { fs: { mkdir: async () => {}, readFile: async f => { if (!files[f]) throw 1; return files[f] }, writeFile: async (f, x) => { files[f] = x } } }, psRun: async () => { r.exec++; return { stdout: 'renderer 90% 900MB' } } };
  new Function(...Object.keys(env), CODE)(...Object.values(env)); r.on = on; r.doc = document; r.started = !!tick;
  r.run = async (n, { busy = 0, late = 0 } = {}) => { for (let k = 0; k < n; k++) { now += 5000 + late; if (busy) obs({ getEntries: () => [{ duration: busy * 50, scripts: [{ invokerType: 'user-callback', sourceFunctionName: 'slow', sourceCharPosition: 9, duration: busy * 50 }] }] }); tick(); for (let j = 0; j < 12; j++) await null } };
  r.log = () => JSON.parse(Object.values(files)[0] || '[]'); return r }
test('quiet program: nothing written', async () => { const r = rig(); await r.run(200, { busy: 10 }); assert.equal(r.log().length, 0); assert.equal(r.exec, 0) });
test('busy for 20 s: one entry with the function that took the time, then silent for 10 minutes', async () => { const r = rig(); await r.run(13); await r.run(3, { busy: 80 }); assert.equal(r.log().length, 0); await r.run(1, { busy: 80 }); const [o] = r.log(); assert.equal(o.why, 'busy'); assert.match(o.top[0], /slow:9/); assert.equal(o.cpu, 'renderer 90% 900MB'); await r.run(100, { busy: 80 }); assert.equal(r.log().length, 1); await r.run(60, { busy: 80 }); assert.equal(r.log().length, 2) });
test('stopped answering, memory jump, graphics lost, network change', async () => {
  let r = rig(); await r.run(13); await r.run(1, { late: 3000 }); assert.equal(r.log()[0].why, 'stuck');
  r = rig(); await r.run(13); r.mem = 400; await r.run(1); assert.equal(r.log()[0].why, 'memory');
  r = rig(); await r.run(13); r.on.webglcontextlost(); await r.run(1); assert.equal(r.log()[0].why, 'gl');
  r = rig(); await r.run(13); r.on.offline(); r.on.online(); await r.run(8); assert.equal(r.log().length, 0); await r.run(2); assert.equal(r.log()[0].why, 'net'); assert.equal(r.log()[0].ev.length, 2) });
test('hidden or asleep is not a hang; the first minute is left out', async () => { const r = rig(); await r.run(10, { busy: 90 }); r.doc.hidden = true; await r.run(20, { busy: 90, late: 4000 }); assert.equal(r.log().length, 0) });
test('the last 20 are kept, a broken file is replaced', async () => { const f = '~/AppData/Local/MarassiWatch/hang.json'; let r = rig({ files: { [f]: JSON.stringify(Array(20).fill({ why: 'old' })) } }); await r.run(13); await r.run(4, { busy: 80 }); assert.equal(r.log().length, 20); assert.equal(r.log()[19].why, 'busy'); r = rig({ files: { [f]: '{bad' } }); await r.run(13); await r.run(4, { busy: 80 }); assert.equal(r.log().length, 1) });
test('desktop program only, and it never touches the server, the accounts or a client', () => { assert.equal(rig({ ua: 'iPhone Safari' }).started, false); assert.doesNotMatch(CODE.replace(/\/\*[\s\S]*?\*\//g, ''), /\bdb\b|fetch\(|dbw|diagPut|\bB\b|\.gn|\.pays|localStorage/) });
