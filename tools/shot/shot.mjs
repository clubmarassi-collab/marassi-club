// SAMPLE DATA ONLY (no database, no secret): pictures of the "cash buy from a shop" flow for the owner to look at before any deploy.
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import http from 'node:http';
const html0 = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), MK = '/*BOOTT1-END*/';
if (html0.indexOf(MK) < 0) throw new Error('marker missing');
const html = html0.replace(MK, 'window.__mcT=c=>eval(c);' + MK);
const E = (pg, c) => pg.evaluate((x) => window.__mcT(x), c);
const D = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), T = D(0);
const mc2 = { B: [{ id: 'w1', no: 'MC-9010', gn: 'عميل تجريبي 1', date: D(20), hall: 'm', st: 'مؤكد' }, { id: 'w2', no: 'LM-9003', gn: 'عميل تجريبي 2', date: D(20), hall: 'l', st: 'مؤكد' }, { id: 'w3', no: 'MC-9012', gn: 'عميل تجريبي 3', date: D(9), hall: 'm', st: 'مؤكد' }, { id: 'w4', no: 'MC-9018', gn: 'عميل تجريبي 4', date: D(1), hall: 'm', st: 'مؤكد' }],
  EMP: [{ id: 'e1', n: 'عامل مشتريات (تجريبي)', t: 'd', r: 200, c: 1, l: [] }, { id: 'e2', n: 'كابتن صالة (تجريبي)', t: 'd', r: 300, c: 1, h: 'm', l: [] }],
  CFG: {}, C: {}, TSK: {}, NTF: {}, SUP: [], EXG: [], ADJ: [] };
const srv = http.createServer((q, r) => { if (q.url == '/' || q.url.startsWith('/index.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) } else { r.writeHead(404); r.end() } }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const base = 'http://127.0.0.1:' + srv.address().port;
const br = await chromium.launch(); const ctx = await br.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ar-EG' });
await ctx.route('**/*', (rt) => (rt.request().url().startsWith(base) ? rt.continue() : rt.abort()));
await ctx.addInitScript((d) => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('mc2', d); sessionStorage.setItem('seeded', '1') } } catch (_) {} document.addEventListener('DOMContentLoaded', () => { const st = document.createElement('style'); st.textContent = '#mcweak{display:none!important}'; document.head.appendChild(st) }); Object.defineProperty(window, 'claude', { get() { return undefined }, set(_) {}, configurable: false }); window.print = () => {}; window.open = () => null }, JSON.stringify(mc2));
const pg = await ctx.newPage(); const ERR = []; pg.on('pageerror', (e) => ERR.push(String(e).slice(0, 200)));
await pg.goto(base + '/index.html'); await pg.waitForFunction(() => typeof window.__mcT == 'function' && window.__mcT('S.ready') && document.querySelector('#view'), null, { timeout: 45000 }).catch(() => {}); await pg.waitForTimeout(3000);
await pg.addStyleTag({ content: '#mcweak{display:none!important}' });
console.log('state', JSON.stringify(await E(pg, '({ mode: S.mode, owner: S.owner, ready: S.ready, hash: location.hash })')));
await E(pg, "wageBulk('w4')"); await pg.waitForTimeout(800); await pg.screenshot({ path: '1-day-wages.png' });
const before = await E(pg, "({ due: B.reduce((t,b)=>t+Math.max(0,empDayLeft(EMP[0],b)),0), cost: B.reduce((t,b)=>t+dc(b),0) })");
await E(pg, "closeModal();empClrModal(EMP[0])"); await pg.waitForTimeout(800); await pg.screenshot({ path: '2-owner-clear.png' });
await pg.evaluate(() => document.querySelector('[data-act="empclrgo"]').click()); await pg.waitForTimeout(1500);
const after = await E(pg, "({ due: B.reduce((t,b)=>t+Math.max(0,empDayLeft(EMP[0],b)),0), cost: B.reduce((t,b)=>t+dc(b),0), off: EMP[0].off })");
console.log(JSON.stringify({ before, after, ERR }));
await br.close(); srv.close();
