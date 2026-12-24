// Pictures of the owner's «مراجعة الفلوس» screen with SAMPLE data (sample.mjs, all made up), PC and iPhone width. Runs the real index.html with no database and no sign-in.
import { chromium, webkit, devices } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync } from 'node:fs';
import { sample } from './sample.mjs';
const page = readFileSync(new URL('../../index.html', import.meta.url), 'utf8').replace('/*MREV1-END*/', '/*MREV1-END*/window.__T=c=>eval(c);');
const srv = createServer((q, r) => { if (q.url.split('?')[0] != '/') { r.writeHead(404); return r.end() } r.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(page) });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const U = 'http://127.0.0.1:' + srv.address().port + '/';
mkdirSync(new URL('./out', import.meta.url), { recursive: true }); const O = n => new URL('./out/' + n + '.jpg', import.meta.url).pathname;
const { logs, audit, T, S1, S2, ...L } = sample(); let bad = 0;
const run = async (dev, eng, opt) => {
  const br = await eng.launch(), ctx = await br.newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return u.startsWith(U) || /fonts\.(googleapis|gstatic)\.com/.test(u) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9'); localStorage.setItem('mcHello', new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10)) } catch (_) {} Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }); if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(L));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(U + '#moneyrev'); await p.waitForTimeout(4000);
  const T1 = c => p.evaluate(c => window.__T(c), c), shot = (n, o = {}) => p.screenshot({ path: O(dev + '-' + n), type: 'jpeg', quality: 80, ...o });
  await T1(`PCNM.TEST='الحجوزات';S.logs=${JSON.stringify(logs)};MR.aud=Object.fromEntries(${JSON.stringify(audit)}.map((e,i)=>[i,e]));renderView()`); await p.waitForTimeout(800);
  await shot('1-top');
  const over = () => p.evaluate(() => { const w = document.documentElement.clientWidth, x = [...document.querySelectorAll('#view *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 2 || r.left < -2) && !e.closest('.mrt') }); return x.slice(0, 5).map(e => e.className + ':' + e.textContent.slice(0, 30)) }); const wide = await over();
  const small = await p.evaluate(() => [...document.querySelectorAll('#view .mrb .btn')].filter(e => e.getBoundingClientRect().height < 30).length);
  for (const [g, n] of [['gift', '3-gifts'], ['disc', '4-discounts'], ['rc', '5-receipts'], ['due', '6-open'], ['oth', '2-other']]) { await T1(`S.mrg='${g}';renderView();scrollTo(0,0);0`); await p.waitForTimeout(400); await shot(n); wide.push(...await over()) }
  const n0 = await T1('mrOpen().length'); await p.locator('#view [data-act=mrok]').first().click(); await p.waitForTimeout(500); const n1 = await T1('mrOpen().length');
  await T1(`S.mrg='gift';renderView();0`); await p.locator('#view [data-open]').first().click(); await p.waitForTimeout(1200); const opened = await p.evaluate(() => !!document.querySelector('#drawer.on')); await shot('7-record');
  await T1(`(()=>{const b=B.find(x=>x.id=='b1');b.giftReq='سيشن هدية';openBooking('b1')})();0`); await p.waitForTimeout(700); await shot('8-gift-approval');
  await T1(`(()=>{const b=B.find(x=>x.id=='b1');delete b.giftReq;const c=B.find(x=>x.id=='b3');c.discReq=c.disc;openBooking('b3')})();0`); await p.waitForTimeout(700); await shot('9-discount-approval');
  const staff = await T1(`(()=>{const o=S.owner;S.owner=false;const h=vMoneyRev();S.owner=o;return h.includes('للمالك فقط')})()`);
  console.log(dev, JSON.stringify({ errors: errs.slice(0, 4), wide, small, done: [n0, n1], opened, staffLocked: staff })); if (errs.length || wide.length || n1 != n0 - 1 || !opened || !staff) bad = 1; await br.close();
};
await Promise.all([run('pc', chromium, { viewport: { width: 1440, height: 900 } }), run('iphone', webkit, devices['iPhone 13'])]);
srv.close(); process.exit(bad);
// layout: tiles first, each opens its own list
