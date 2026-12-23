// BRWBLOCK1 owner 23/12/2026: office PCs open the system only from the Marassi Club program, never from a browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*BRWBLOCK1'), a = HTML.indexOf('(()=>{', i), b = HTML.indexOf('</script>', a);
const code = HTML.slice(a, b);
const run = (ua, extra = {}) => {
  const wrote = []; const ev = {};
  const doc = { write: (h) => wrote.push(h), addEventListener: (k, f) => { ev[k] = f }, querySelectorAll: () => [], title: '' };
  const win = { ...extra };
  new Function('window', 'navigator', 'document', code)(win, { userAgent: ua, maxTouchPoints: extra.touch || 0 }, doc);
  return { blocked: !!win.__mcBrowserBlocked, page: wrote.join(''), dcl: ev.DOMContentLoaded };
};
const WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
test('it is the very first script on the page (nothing of the system runs before it)', () => {
  assert.ok(HTML.indexOf('<head><script>/*BRWBLOCK1') >= 0);
  assert.ok(i < HTML.indexOf('<script', HTML.indexOf('<head><script>') + 10));
});
test('a Windows or Mac browser gets only the block page; the rest of the page never runs', () => {
  for (const ua of [WIN, WIN.replace('Safari/537.36', 'Safari/537.36 Edg/131.0'), 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15']) {
    const r = run(ua); assert.equal(r.blocked, true, ua); assert.match(r.page, /برنامج Marassi Club بس/); assert.ok(r.page.endsWith('<plaintext style="display:none">'), 'the rest of the page is read as hidden text'); assert.equal(typeof r.dcl, 'function');
  }
});
test('the Marassi Club program, the Claude app, phones and iPads open as before', () => {
  const keep = [
    [WIN.replace('Safari/537.36', 'marassi-club/1.0.300 Electron/33.2.1 Safari/537.36')],
    [WIN, { __mcDesk: {} }],
    [WIN, { claude: { use: () => null } }],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/17.0 Safari/605.1.15', { touch: 5 }],
    ['Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'],
  ];
  for (const [ua, ex] of keep) { const r = run(ua, ex); assert.equal(r.blocked, false, ua); assert.equal(r.page, ''); }
});
