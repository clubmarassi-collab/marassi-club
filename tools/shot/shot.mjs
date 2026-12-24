// SAMPLE DATA ONLY (no database, no secret): pictures of the "cash buy from a shop" flow for the owner to look at before any deploy.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const T = new Date().toISOString().slice(0, 10);
const mc2 = { B: [{ id: 'b1', no: 'MC-9001', gn: 'عميل تجريبي', date: T, hall: 'm', st: 'مؤكد', mq: { m3: 600 }, pays: [] }],
  CFG: { platesOwned: 400, plateP: 75, forkPack: 850, forkQty: 3000 }, C: {}, TSK: {}, NTF: {},
  SUP: [{ id: 's1', n: 'مورد تجريبي للشوك', its: ['fork', 'plate'], mode: 'buy', l: [{ d: T, k: 'b', it: 'fork', q: 3000, a: 850 }] }], EXG: [], ADJ: [] };
const srv = http.createServer((q, r) => { if (q.url == '/' || q.url.startsWith('/index.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) } else { r.writeHead(404); r.end() } }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const base = 'http://127.0.0.1:' + srv.address().port;
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG' });
await ctx.route('**/*', (rt) => (rt.request().url().startsWith(base) ? rt.continue() : rt.abort()));
await ctx.addInitScript((d) => { try { localStorage.setItem('mc2', d) } catch (_) {} Object.defineProperty(window, 'claude', { get() { return undefined }, set(_) {}, configurable: false }); window.print = () => {}; window.open = () => null }, JSON.stringify(mc2));
const pg = await ctx.newPage(); const ERR = []; pg.on('pageerror', (e) => ERR.push(String(e).slice(0, 200)));
await pg.goto(base + '/index.html'); await pg.waitForTimeout(6000);
await pg.evaluate(() => expModal(null)); await pg.waitForTimeout(500);
await pg.click('#expf [data-it="plate"]'); await pg.fill('#expf [name=sq]', '1000'); await pg.dispatchEvent('#expf [name=sq]', 'input'); await pg.waitForTimeout(300);
await pg.screenshot({ path: '1-expense-form.png' });
const before = await pg.evaluate(() => ({ stock: stock('plate').bal, bought: bought('plate'), cash: Math.round(chBal('cash')) }));
await pg.click('#expf [type=submit]'); await pg.waitForTimeout(1500);
const after = await pg.evaluate(() => ({ stock: stock('plate').bal, bought: bought('plate'), cash: Math.round(chBal('cash')), last: EXG[EXG.length - 1], gx: gexM(today().slice(0, 7)), sup: SUP.map((x) => sbT(x)) }));
await pg.evaluate(() => { location.hash = '#inventory' }); await pg.waitForTimeout(1500); await pg.screenshot({ path: '2-stock.png', fullPage: true });
await pg.evaluate(() => { location.hash = '#expenses' }); await pg.waitForTimeout(1500); await pg.screenshot({ path: '3-expenses.png', fullPage: true });
writeFileSync('result.json', JSON.stringify({ before, after, ERR }, null, 1)); console.log(JSON.stringify({ before, after, ERR }));
await br.close(); srv.close();
