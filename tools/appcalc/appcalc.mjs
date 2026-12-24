// READ-ONLY: runs the app's own money functions on a copy of today's data, inside a browser that can reach nothing but this runner
// (every other address is blocked, so the page cannot save, send or print anything). Output is encrypted (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
const encOut = (obj) => { const key = crypto.randomBytes(32), iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(obj))), c.final()]); const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key); console.log('ENC:' + [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')) };
process.on('uncaughtException', (e) => { encOut({ fatal: String(e && e.stack || e).slice(0, 1500) }); process.exit(0) }); process.on('unhandledRejection', (e) => { encOut({ fatal: String(e && e.stack || e).slice(0, 1500) }); process.exit(0) });
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const L = {}; let CFG = {}; const C = {};
(await db.collection('costs').get()).docs.forEach((d) => { const x = d.data() || {}; if (x.j == null) { if (x.c != null) C[d.id] = +x.c || 0; return } let j = null; try { j = JSON.parse(x.j) } catch {} if (j == null) return; if (d.id === 'cfg') CFG = j; else L[d.id] = j; });
const mc2 = { B, CFG, C, TSK: {}, NTF: {} }; ['home', 'ads', 'sup', 'emp', 'bsv', 'usr', 'fix', 'exg', 'elc', 'adj', 'att', 'trf', 'cls', 'cus', 'loc'].forEach((k) => { if (Array.isArray(L[k])) mc2[k.toUpperCase()] = L[k] });
const CALC = "window.__mcCalc=()=>{   const R = { mode: S.mode, owner: !!S.owner, n: B.length };   R.bk = B.map((b) => { let t = null, p = null, r = null, dc0 = null; try { t = total(b) } catch (_) {} try { p = paid(b) } catch (_) {} try { r = remOf(b) } catch (_) {} try { dc0 = dc(b) } catch (_) {} return { no: b.no, st: b.st, date: b.date, t, p, r, disc: +b.disc || 0, free: !!b.free, dc: dc0 } });   R.sup = SUP.map((x) => { let v = null, soon = null; try { v = sbT(x) } catch (_) {} try { soon = supSoon(x) } catch (_) {} return { n: x.n, mode: x.mode, sbT: v, soon } });   try { R.issues = auditIssues().map((x) => ({ lv: x.lv, area: x.area, t: x.t, d: x.d })) } catch (e) { R.issuesErr = String(e).slice(0, 200) }   try { R.cash = { cus: cusBal(), drawer: drawerCash(), home: homeBal(), chCash: chBal('cash'), wallet: chBal('wallet'), insta: chBal('insta') } } catch (e) { R.cashErr = String(e).slice(0, 200) }   try { const s = auditSummary('2026-12'); R.dec = { rv: s.rv, dd: s.dd, sal: s.sal, gx: s.gx, el: s.el, fx: s.fx, ck: s.ck, oi: s.oi, smf: s.smf, net: s.net, recv: s.recv, pay: s.pay } } catch (e) { R.decErr = String(e).slice(0, 200) }   try { R.home = typeof homeRep == 'function' ? String(homeRep()).replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').slice(0, 1500) : null } catch (e) { R.homeErr = String(e).slice(0, 200) }   try { R.empLeft = EMP.filter((e) => e.t == 'd').map((e) => { const M = empDayAlloc(e); const left = B.filter((b) => b.id in M).map((b) => ({ no: b.no, date: b.date, left: empDayLeft(e, b) })).filter((x) => x.left > 0.5); return { n: e.n, r: e.r, c: e.c, left: left.reduce((t, x) => t + x.left, 0), items: left.slice(0, 8) } }) } catch (e) { R.empErr = String(e).slice(0, 200) }   try { const fb = B.filter((b) => Math.abs(total(b) - Math.round(total(b))) > 0.001); R.frac = fb.map((b) => ({ no: b.no, disc: b.disc, free: b.free, rows: revRows(b).map((x) => [x[0], x[2], x[3]]) })) } catch (e) { R.fracErr = String(e).slice(0, 200) }   return R; };";
const html0 = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), MK = '/*BOOTT1-END*/';
if (html0.indexOf(MK) < 0) throw new Error('marker missing');
const html = html0.replace(MK, CALC + 'window.__mcSetOth=o=>{try{setList("oth",o)}catch(_){}};' + MK);
const srv = http.createServer((q, r) => { if (q.url == '/' || q.url.startsWith('/index.html')) { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(html) } else { r.writeHead(404); r.end() } }).listen(0, '127.0.0.1');
await new Promise((r) => srv.once('listening', r)); const base = 'http://127.0.0.1:' + srv.address().port;
const br = await chromium.launch(); const ctx = await br.newContext();
await ctx.route('**/*', (rt) => (rt.request().url().startsWith(base) ? rt.continue() : rt.abort()));
await ctx.addInitScript((d) => { try { localStorage.setItem('mc2', d) } catch (_) {} Object.defineProperty(window, 'claude', { get() { return undefined }, set(_) {}, configurable: false }); window.print = () => {}; window.open = () => null }, JSON.stringify(mc2));
const pg = await ctx.newPage(); let errs = 0; const ERR = []; pg.on('pageerror', (e) => { errs++; if (ERR.length < 8) ERR.push(String(e && e.stack || e).slice(0, 300)) });
await pg.goto(base + '/index.html');
try { await pg.waitForFunction(() => typeof window.__mcCalc == 'function' && document.querySelector('#view') && window.__mcStage, null, { timeout: 45000 }); await pg.waitForTimeout(4000) } catch (_) { const st = await pg.evaluate(() => { try { return { S: typeof S != 'undefined' ? { ready: S.ready, mode: S.mode, authReady: S.authReady, owner: S.owner } : 'noS', claude: typeof window.claude, stage: window.__mcStage, hasB: typeof B != 'undefined' ? B.length : 'noB', title: document.title, body: document.body ? document.body.innerText.slice(0, 200) : '' } } catch (e) { return String(e) } }); encOut({ fatal: 'not ready', st, ERR }); process.exit(0) }
await pg.evaluate((o) => window.__mcSetOth(o), L.oth || []);
const res = await pg.evaluate(() => window.__mcCalc());
res.pageErrors = errs; await br.close(); srv.close();
encOut(res);
