// Pictures of the OWNER's screens with SAMPLE data (made-up names and money, nothing real), PC and iPhone width, for review before release.
// Runs the real index.html in "this device only" mode (no database, no sign-in) as the owner. Nothing is saved anywhere.
//   node shot.mjs [tag]     -> out/<tag>-<device>-<screen>.png
import { chromium, webkit, devices } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync, statSync } from 'node:fs';
import { join, extname, resolve } from 'node:path';
const ROOT = resolve(new URL('../..', import.meta.url).pathname), TAG = process.argv[2] || 'now';
const srv = createServer((q, r) => { let p = decodeURIComponent((q.url || '/').split('?')[0]); if (p === '/') p = '/index.html'; const f = join(ROOT, p);
  if (!f.startsWith(ROOT) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return }
  r.writeHead(200, { 'Content-Type': ({ '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' })[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)) });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok)); const URL0 = 'http://127.0.0.1:' + srv.address().port + '/';
const T = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10), add = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const N = ['أحمد', 'محمد', 'كريم', 'يوسف', 'عمر', 'مصطفى', 'حسن', 'علي', 'طارق', 'خالد', 'سامح', 'وليد', 'هاني', 'شريف'], W = ['منى', 'سارة', 'هبة', 'نور', 'ريم', 'دينا', 'مريم', 'آية', 'ياسمين', 'إسراء', 'رنا', 'شيماء', 'نهى', 'ندى'];
const B = []; for (let i = 0; i < 28; i++) { const d = add(T, i < 22 ? Math.round(i * 2.3) - 8 : 40 + i * 6), h = i % 3 == 1 ? 'l' : 'm', st = i % 5 == 2 ? 'مبدئي' : 'مؤكد', t0 = h == 'l' ? 20000 : 30000, pd = i % 4 == 0 ? t0 : i % 4 == 1 ? t0 / 2 : i % 4 == 2 ? 5000 : t0 * .7;
  B.push({ id: 'b' + i, no: (h == 'l' ? 'LM-' : 'MC-') + String(9000 + i).padStart(4, '0'), gn: N[i % N.length], bn: W[i % W.length], ph: '', hall: h, per: i % 6 == 3 ? 'd' : 'e', st, date: d, disc: 0, ts: add(T, -30 + i) + 'T10:00:00Z',
    pays: [{ no: 'R-' + (9000 + i), d: add(d, -40 > -1 ? -40 : -40), a: Math.round(pd / 2), mt: 'cash' }, { no: 'R-' + (9100 + i), d: add(T, -(i % 9)), a: Math.round(pd / 2), mt: i % 2 ? 'insta' : 'cash' }] }) }
const EXG = [{ id: 'x1', d: T, cat: 'مصروف عام', i: 'كهربا', a: 3500, mt: 'cash' }, { id: 'x2', d: add(T, -2), cat: 'دفعة لمورد', i: 'المصور', a: 4500, mt: 'cash' }, { id: 'x3', d: add(T, -5), cat: 'مرتب شهري', i: 'مرتبات', a: 16500, mt: 'cash' }];
const EMP = [{ id: 'e1', n: 'المحاسبة', t: 'm', r: 6000 }, { id: 'e2', n: 'موظفة الحجوزات', t: 'm', r: 7000 }, { id: 'e3', n: 'عامل', t: 'd', r: 300 }];
const DATA = { B, EXG, EMP, SUP: [{ id: 's1', n: 'المصور' }, { id: 's2', n: 'الدي جي' }], CFG: {}, SEQ: {}, C: {} };
const br = { chromium: await chromium.launch(), webkit: await webkit.launch() };
const shots = [['dashboard', '#dashboard'], ['bookings', '#bookings'], ['calendar', '#calendar'], ['payments', '#payments'], ['reports', '#reports'], ['treasury', '#treasury']];
mkdirSync(join(ROOT, 'tools/ownershot/out'), { recursive: true }); const O = n => join(ROOT, 'tools/ownershot/out', TAG + '-' + n + '.png');
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.remove() }, 200) }, JSON.stringify(DATA));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  for (const [name, h] of shots) { await p.goto(URL0 + h); await p.waitForTimeout(name == 'dashboard' ? 5000 : 2500); await p.screenshot({ path: O(dev + '-' + name) }); if (name == 'dashboard') { for (let y = 0; y < 4000; y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250) } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); await p.screenshot({ path: O(dev + '-dashboard-full'), fullPage: true }) } }
  await p.goto(URL0 + '#bookings'); await p.waitForTimeout(2000); const o = await p.$('#view [data-open]'); if (o) { await o.click({ force: true }).catch(e => errs.push('click ' + e.message.slice(0, 80))); await p.waitForTimeout(1800); await p.screenshot({ path: O(dev + '-window') }); if (dev == 'pc') console.log('MODAL', await p.evaluate(() => { const m = document.querySelector('#modal'); const z = document.querySelector('[role=dialog],#modal.on,.modal.on,#modal-root>*') || m; return z ? z.outerHTML.slice(0, 900) + ' || ' + [...z.querySelectorAll('*')].slice(0, 25).map(e => e.tagName + '.' + [...e.classList].join('.')).join(' ') : 'none' })) }
  await p.goto(URL0 + '#dashboard'); await p.waitForTimeout(3000);
  const ok = await p.waitForTimeout(500).then(() => p.evaluate(() => { try { window.__brain && window.__brain.open(); return !!window.__brain } catch (e) { return String(e) } })).catch(e => 'eval ' + e.message.slice(0, 60)); await p.waitForTimeout(3500); await p.screenshot({ path: O(dev + '-brain') });
  await p.evaluate(() => { const b = document.getElementById('brain'); if (b) b.scrollTop = 900 }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: O(dev + '-brain2') });
  const fps = await p.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : ok(Math.round(n / 3)) }; requestAnimationFrame(f) })).catch(() => -1);
  console.log(dev, 'brain:', ok, 'fps(brain open):', fps, 'errors:', errs.length, errs.slice(0, 5).join(' | '));
}
await br.chromium.close(); await br.webkit.close(); srv.close();
