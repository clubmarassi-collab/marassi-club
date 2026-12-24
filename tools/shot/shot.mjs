// SAMPLE DATA ONLY (no database, no secret): pictures of the "cash buy from a shop" flow for the owner to look at before any deploy.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
const html0 = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), MK = '/*BOOTT1-END*/';
if (html0.indexOf(MK) < 0) throw new Error('marker missing');
const html = html0.replace(MK, 'window.__mcT=c=>eval(c);' + MK);
const E = (pg, c) => pg.evaluate((x) => window.__mcT(x), c);
const T = new Date().toISOString().slice(0, 10);
const mc2 = { B: [{ id: 'b1', no: 'MC-9001', gn: 'عميل تجريبي', date: T, hall: 'm', st: 'مؤكد', mq: { m3: 600 }, pays: [] }],
  CFG: { platesOwned: 400, plateP: 75, forkPack: 850, forkQty: 3000 }, C: {}, TSK: {}, NTF: {},
  SUP: [{ id: 's1', n: 'مورد تجريبي للشوك', its: ['fork', 'plate'], mode: 'buy', l: [{ d: T, k: 'b', it: 'fork', q: 3000, a: 850 }] }], EXG: [], ADJ: [] };
const srv = http.createServer((q, r) => { if (q.url == '/' || q.url.startsWith('/index.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) } else { r.writeHead(404); r.end() } }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const base = 'http://127.0.0.1:' + srv.address().port;
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG' });
await ctx.route('**/*', (rt) => (rt.request().url().startsWith(base) ? rt.continue() : rt.abort()));
await ctx.addInitScript((d) => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mc2', d); sessionStorage.setItem('seeded', '1') } } catch (_) {} document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#mcweak{display:none!important}'; document.head.appendChild(st) }); Object.defineProperty(window, 'claude', { get() { return undefined }, set(_) {}, configurable: false }); window.print = () => {}; window.open = () => null }, JSON.stringify(mc2));
const pg = await ctx.newPage(); const ERR = []; pg.on('pageerror', (e) => ERR.push(String(e).slice(0, 200)));
await pg.goto(base + '/index.html'); await pg.waitForFunction(() => typeof window.__mcT == 'function' && window.__mcT('S.ready') && document.querySelector('#view'), null, { timeout: 45000 }).catch(() => {}); await pg.waitForTimeout(3000);
await pg.addStyleTag({ content: '#mcweak{display:none!important}' });
console.log('state', JSON.stringify(await E(pg, '({ mode: S.mode, owner: S.owner, ready: S.ready, hash: location.hash })')));
await E(pg, 'expModal(null)'); await pg.waitForTimeout(500);
const st0 = await pg.evaluate(() => { const b = document.querySelector('#expf [data-it="plate"]'); if (!b) return 'no plates button: ' + [...document.querySelectorAll('#expf [data-qx]')].map((x) => x.textContent).join(','); b.click(); const q = document.querySelector('#expf [name=sq]'); q.value = '1000'; q.dispatchEvent(new Event('input', { bubbles: true })); return 'ok' }); console.log('form', st0); await pg.waitForTimeout(300);
await pg.screenshot({ path: '1-expense-form.png' });
const before = await E(pg, "({ stock: stock('plate').bal, bought: bought('plate'), cash: Math.round(chBal('cash')) })");
await pg.evaluate(() => document.querySelector('#expf').requestSubmit()); await pg.waitForTimeout(1500);
const after = await E(pg, "({ stock: stock('plate').bal, bought: bought('plate'), cash: Math.round(chBal('cash')), last: EXG[EXG.length - 1], gx: gexM(today().slice(0, 7)), sup: SUP.map((x) => sbT(x)) })");
await pg.evaluate(() => { location.hash = '#inventory' }); await pg.waitForTimeout(9000); await pg.screenshot({ path: '2-stock.png' });
await pg.evaluate(() => { location.hash = '#expenses' }); await pg.waitForTimeout(9000); await pg.screenshot({ path: '3-expenses.png' });
writeFileSync('result.json', JSON.stringify({ before, after, ERR }, null, 1)); console.log(JSON.stringify({ before, after, ERR }));
await br.close(); srv.close();
