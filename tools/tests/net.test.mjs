// NET1: one PC opening must not flood the shared office internet for the others.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { HTML } from './lib.mjs';
const SW = readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
test('Windows PCs keep an on-device copy: mode 2 is left at most once a day, the 40 s watchdog stops at mode 1', () => {
  assert.ok(HTML.includes("WINPC && fsfix >= 2 && Date.now() - (+localStorage.getItem('mcfswin') || 0) > 864e5"));
  assert.ok(HTML.includes("localStorage.setItem('mcfswin', String(Date.now())); await tmo(fs.clearPersistence(), 6000); fsfix = 1;"));
  assert.ok(HTML.indexOf('const WINPC') > HTML.indexOf('if (IOS) fsfix = 2;') && HTML.indexOf('const WINPC') < HTML.indexOf('if (fsfix >= 1) { try { fs.settings('));
  assert.ok(HTML.includes("if (fsfix < (window.__mcWinPc ? 1 : 2))"));
});
test('owner dashboard pulls the 12 MB of scans only when a transfer waits', () => {
  assert.ok(HTML.includes("const L=trfPend();if(!L.length)return '';try{scanSub()}catch(_){}"));
});
test('reloads after an update are spread over up to 2 minutes per device', () => {
  assert.ok(HTML.includes('window.__mcRlJ=Date.now()+Math.round(Math.random()*120e3)'));
});
test('printer red bar: only after a real failed print here or a manual re-check; a good print clears it', () => {
  assert.ok(HTML.includes('if(force||(PRNH.miss>=2&&prnqGet().length)){'));
  assert.ok(!HTML.includes('if(PRNH.miss>=2||force){'));
  assert.ok(HTML.includes('PRNH.miss=0;if(PRNH.down){PRNH.down=0;prnBar(0)}'));
});
async function runSw({ old, delay, ok = true }) {
  const store = {}; if (old) store['/'] = old;
  const caches = { open: async () => ({ match: async k => store[k], put: async (k, v) => { store[k] = v } }) };
  class Resp { constructor(b, o) { this.b = b; this.o = o; this.ok = true; this.headers = { get: () => 'text/html' } } clone() { return this } async blob() { return this.b } }
  const fetch = () => new Promise(r => setTimeout(() => r(ok ? new Resp('NEW', {}) : { ok: false }), delay));
  const self = { addEventListener() {}, location: { origin: 'https://x' } };
  const f = new Function('self', 'caches', 'fetch', 'Response', SW + '\nreturn page;')(self, caches, fetch, Resp);
  const t0 = Date.now(); const r = await f({ url: 'https://x/' }); await new Promise(r => setTimeout(r, delay + 20));
  return { body: r && r.b, ms: Date.now() - t0, cached: store['/'] && store['/'].b };
}
test('service worker: whole new page within 4 s is used; a slow one opens the last copy and saves the new one', async () => {
  const a = await runSw({ old: { b: 'OLD' }, delay: 50 }); assert.equal(a.body, 'NEW'); assert.equal(a.cached, 'NEW');
  const b = await runSw({ old: { b: 'OLD' }, delay: 4300 }); assert.equal(b.body, 'OLD'); assert.equal(b.cached, 'NEW');
  const c = await runSw({ old: { b: 'OLD' }, delay: 30, ok: false }); assert.equal(c.body, 'OLD');
  const d = await runSw({ old: null, delay: 30 }); assert.equal(d.body, 'NEW');
});
