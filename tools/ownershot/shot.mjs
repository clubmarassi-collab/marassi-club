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
const BALL = () => { const b = document.getElementById('brainbtn'); if (!b || !b.getClientRects().length || b.style.display == 'none') return 'no ball'; const r = b.getBoundingClientRect(), top = [...document.querySelectorAll('#drawer.on,#modal.on')].pop() || document;
  const hit = [...top.querySelectorAll('button,a,input,select,[data-act],[data-open],.jvr,.jvin')].filter(e => { if (b.contains(e) || e.closest('#brainbtn')) return false; const q = e.getBoundingClientRect(); if (!q.width || !q.height) return false; const cs = getComputedStyle(e); if (cs.visibility == 'hidden' || cs.pointerEvents == 'none') return false;
    const ix = Math.min(r.right, q.right) - Math.max(r.left, q.left), iy = Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top); return ix > 6 && iy > 6 });
  return (hit.length ? 'COVERS ' + hit.slice(0, 3).map(e => (e.textContent || e.getAttribute('data-act') || e.tagName).trim().slice(0, 24)).join(' / ') : 'clear') + ' @' + Math.round(r.left) + ',' + Math.round(r.top) };
const shots = [['dashboard', '#dashboard'], ['bookings', '#bookings'], ['calendar', '#calendar'], ['payments', '#payments'], ['reports', '#reports'], ['treasury', '#treasury'], ['market', '#market'], ['tasks', '#tasks'], ['clients', '#clients'], ['expenses', '#expenses'], ['suppliers', '#suppliers'], ['employees', '#employees'], ['inventory', '#inventory'], ['dayrep', '#dayrep']];
mkdirSync(join(ROOT, 'tools/ownershot/out'), { recursive: true }); const O = n => join(ROOT, 'tools/ownershot/out', TAG + '-' + n + '.png');
// HOME: the owner home in both ways (bare numbers on the ring / the core alone), first view, PC and iPhone.
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) for (const mode of ['nums', 'core']) {
  const HD = JSON.parse(JSON.stringify(DATA)); HD.B[0].date = T; HD.B[1].date = T;
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(([d, m]) => { try { sessionStorage.setItem('mchangn', '9'); localStorage.setItem('mcHome', m); localStorage.setItem('mcHello', new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10)) } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, [JSON.stringify(HD), mode]);
  const p = await ctx.newPage(); await p.goto(URL0 + '#dashboard'); await p.waitForTimeout(7000); await p.screenshot({ path: O(dev + '-home-' + mode) });
  console.log(dev, 'HOME', mode, await p.evaluate(() => { const c = document.querySelector('#view .jvcore'), r = c && c.getBoundingClientRect(); return JSON.stringify({ core: r ? [Math.round(r.width), Math.round(r.top), Math.round(r.bottom)] : null, view: [innerWidth, innerHeight], ring: document.querySelectorAll('#view .jvo').length, nums: [...document.querySelectorAll('#view .jvo b')].map(b => b.textContent) }) }).catch(e => e.message));
  await ctx.close();
}

// LIVEDEMO: a sample payment arrives while the owner is on «المدفوعات»; the figure cards that change count up and light (sample data, this device only).
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9'); localStorage.setItem('mcHello', new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10)) } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(DATA));
  const p = await ctx.newPage(); await p.goto(URL0 + '#payments'); await p.waitForTimeout(4000);
  const before = await p.evaluate(() => [...document.querySelectorAll('#view .kpi .v')].map(e => e.textContent.trim()).join(' | ')).catch(e => e.message);
  /* the app keeps its data private, so the demo redraws the screen the way a new payment would: same screen, the first figure 5,000 higher */
  await p.evaluate(() => { const v = document.getElementById('view'), h = v.innerHTML, el = v.querySelector('.kpi .v'); const t = el.textContent.match(/[\d,]+/)[0], n = (+t.replace(/,/g, '') + 5000).toLocaleString('en-US'); v.innerHTML = h.replace(t, n) }).catch(e => console.log('demo err', e.message));
  await p.waitForTimeout(450); await p.screenshot({ path: O(dev + '-live-demo') });
  await p.waitForTimeout(1500); const after = await p.evaluate(() => ({ v: [...document.querySelectorAll('#view .kpi .v')].map(e => e.textContent.trim()).join(' | '), lit: document.querySelectorAll('#view .kpi.jvl-hit').length })).catch(e => ({ err: e.message }));
  console.log(dev, 'LIVEDEMO before', before, '| after', JSON.stringify(after)); await ctx.close();
}
if (process.env.QUICK) { await br.chromium.close(); await br.webkit.close(); srv.close(); process.exit(0) }
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9') } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(DATA));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  const balls = []; for (const [name, h] of shots) { await p.goto(URL0 + h); await p.waitForTimeout(name == 'dashboard' ? 5000 : 2500); await p.screenshot({ path: O(dev + '-' + name) }); balls.push(name + ' ' + await p.evaluate(BALL).catch(e => 'eval')); for (const y of [600, 1400]) { await p.evaluate(y => scrollTo(0, y), y).catch(() => {}); await p.waitForTimeout(900); balls.push(name + '@' + y + ' ' + await p.evaluate(BALL).catch(e => 'eval')) } await p.evaluate(() => scrollTo(0, 0)).catch(() => {}); await p.waitForTimeout(500); if (name == 'dashboard') { for (let y = 0; y < 4000; y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(250) } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(800); await p.screenshot({ path: O(dev + '-dashboard-full'), fullPage: true }) } }
  await p.goto(URL0 + '#bookings'); await p.waitForTimeout(2000); const o = await p.$('#view [data-open]'); if (o) { await o.click({ force: true }).catch(e => errs.push('click ' + e.message.slice(0, 80))); await p.waitForTimeout(1800); await p.screenshot({ path: O(dev + '-window') }); balls.push('window ' + await p.evaluate(BALL).catch(e => 'eval')); if (dev == 'pc') console.log('MODAL', await p.evaluate(() => { const m = document.querySelector('#modal'); const z = document.querySelector('[role=dialog],#modal.on,.modal.on,#modal-root>*') || m; return z ? z.outerHTML.slice(0, 900) + ' || ' + [...z.querySelectorAll('*')].slice(0, 25).map(e => e.tagName + '.' + [...e.classList].join('.')).join(' ') : 'none' })) }
  await p.goto(URL0 + '#bookings'); await p.waitForTimeout(1500); console.log(dev, 'SEARCHROW', await p.evaluate(() => { const a = document.querySelector('#view .toolbar.tsearch'), b = document.querySelector('#view details.bfilt>summary'); if (!a || !b) return 'missing'; const r = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return 'search ' + Math.round(r.top) + '-' + Math.round(r.bottom) + ' x' + Math.round(r.left) + '-' + Math.round(r.right) + ' | filter ' + Math.round(q.top) + '-' + Math.round(q.bottom) + ' x' + Math.round(q.left) + '-' + Math.round(q.right) }).catch(e => 'eval'));
  if (dev == 'iphone') { await p.evaluate(() => { const s = document.createElement('style'); s.id = 'mock'; s.textContent = '[data-act=olock],[data-act=login]{display:none!important}'; document.head.appendChild(s) }).catch(() => {}); await p.waitForTimeout(400); await p.screenshot({ path: O(dev + '-mock-topbar'), clip: { x: 0, y: 0, width: 390, height: 120 } }); await p.evaluate(() => { const s = document.getElementById('mock'); s && s.remove() }).catch(() => {}); await p.screenshot({ path: O(dev + '-now-topbar'), clip: { x: 0, y: 0, width: 390, height: 120 } }) }
  await p.goto(URL0 + '#expenses'); await p.waitForTimeout(2500); await p.screenshot({ path: O(dev + '-expenses') }); balls.push('expenses ' + await p.evaluate(BALL).catch(e => 'eval'));
  const oe = await p.$('#view [data-act=oed]'); if (oe) { await oe.click({ force: true }).catch(e => errs.push('oed ' + e.message.slice(0, 80))); await p.waitForTimeout(3000); await p.evaluate(() => { const b = document.querySelector('#modal button.btn-p,#modal button[type=submit]'); b && b.scrollIntoView({ block: 'center' }) }).catch(() => {}); await p.waitForTimeout(600); await p.screenshot({ path: O(dev + '-expenses-edit') }); balls.push('expense-edit ' + await p.evaluate(BALL).catch(e => 'eval'));
    console.log(dev, 'owner edit window:', await p.evaluate(() => { const m = document.querySelector('#modal'); const f = m && m.querySelector('input,select,textarea'), b = m && m.querySelector('button.btn-p,button[type=submit]'); if (!f || !b) return 'no form'; const cs = e => getComputedStyle(e), r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return 'field text ' + cs(f).color + ' on ' + cs(f).backgroundColor + ' | save btn ' + cs(b).color + ' clickable=' + (!!hit && (hit === b || b.contains(hit))) }).catch(e => 'eval ' + e.message.slice(0, 60))); await p.keyboard.press('Escape') }
  else console.log(dev, 'owner edit button: not found');
  await p.goto(URL0 + '#dashboard'); await p.waitForTimeout(3000);
  const ok = await p.waitForTimeout(500).then(() => p.evaluate(() => { try { window.__brain && window.__brain.open(); return !!window.__brain } catch (e) { return String(e) } })).catch(e => 'eval ' + e.message.slice(0, 60)); await p.waitForTimeout(3500); await p.screenshot({ path: O(dev + '-brain') });
  await p.evaluate(() => { const b = document.getElementById('brain'); if (b) b.scrollTop = 900 }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: O(dev + '-brain2') });
  const fps = await p.evaluate(() => new Promise(ok => { let n = 0; const t0 = performance.now(), f = () => { n++; performance.now() - t0 < 3000 ? requestAnimationFrame(f) : ok(Math.round(n / 3)) }; requestAnimationFrame(f) })).catch(() => -1);
  await p.goto(URL0 + '#bookings'); await p.waitForTimeout(2000);
  const paper = [];
  for (const word of ['العقد', 'كارت الدعوة', 'إذن صرف']) {
    await p.goto(URL0 + '#bookings'); await p.waitForTimeout(1800); const o2 = await p.$('#view [data-open]'); if (!o2) { paper.push(word + ': no booking'); break }
    await o2.click({ force: true }).catch(() => {}); await p.waitForTimeout(1500);
    paper.push(await p.evaluate(async w => { const bt = [...document.querySelectorAll('#drawer button,#drawer a,#modal button')].find(e => e.textContent.includes(w)); if (!bt) return w + ': button not found'; bt.click(); await new Promise(r => setTimeout(r, 2500));
      const pr = document.getElementById('pr'), sh = document.getElementById('jv4'), n = pr.querySelectorAll('*').length; if (!n) return w + ': paper did not open';
      const snap = () => [...pr.querySelectorAll('*')].map(e => { const c = getComputedStyle(e); return [c.color, c.backgroundColor, c.backgroundImage, c.borderTopColor, c.borderBottomStyle, c.fontFamily, c.boxShadow, c.filter, getComputedStyle(e, '::before').backgroundImage, getComputedStyle(e, '::after').backgroundImage].join('|') }).join('\n');
      const A = snap(); sh.media = 'not all'; const B2 = snap(); sh.media = 'all'; return w + ': ' + n + ' parts, ' + (A === B2 ? 'identical with and without the new look' : 'DIFFERENT') }, word).catch(e => word + ': eval ' + e.message.slice(0, 60)));
    if (word == 'العقد') await p.screenshot({ path: O(dev + '-paper-contract') });
  }
  console.log(dev, 'PAPER', paper.join('; '));
  const fp = () => p.evaluate(() => { const q = s => document.querySelector(s), cs = (e, k) => e ? getComputedStyle(e)[k] : '-', c = q('#view .card'), th = q('#view table.tb th');
    return JSON.stringify({ ownerLock: !!document.querySelector('[data-act=olock]'), jvx: document.documentElement.classList.contains('jvx'), sheet: !!(q('#jvsheet') && q('#jvsheet').media == 'all'), jvParts: document.querySelectorAll('.jvga,.jvh,.jvgs,#jvbg,.jvgl').length, brainBall: !!(q('#brainbtn') && q('#brainbtn').offsetParent), body: cs(document.body, 'backgroundColor'), card: [cs(c, 'backgroundImage').slice(0, 60), cs(c, 'borderTopColor')], th: [cs(th, 'color'), cs(th, 'fontFamily').slice(0, 30)] }) }).catch(e => 'eval ' + e.message.slice(0, 60));
  await p.goto(URL0 + '#dashboard'); await p.waitForTimeout(1500); const lock = await p.evaluate(() => { const l = document.querySelector('[data-act=olock]'); if (l) l.click(); return !!l }).catch(() => false); await p.waitForTimeout(2000);
  for (const [k, h] of [['dashboard', '#calendar'], ['bookings', '#bookings']]) { await p.goto(URL0 + h).catch(() => {}); await p.waitForTimeout(2000); await p.screenshot({ path: O(dev + '-switched-staff-' + k) }) }
  console.log(dev, 'SWITCHED owner->staff (lock button ' + (lock ? 'pressed' : 'missing') + '):', await fp());
  console.log(dev, 'BALL', balls.join(' | '));
  console.log(dev, 'brain:', ok, 'fps(brain open):', fps, 'errors:', errs.length, errs.slice(0, 5).join(' | '));
}
for (const look of ['on', 'off']) { const ctx = await br.chromium.newContext({ viewport: { width: 1366, height: 768 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(([d, lk]) => { try { sessionStorage.setItem('mchangn', '9') } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} localStorage.setItem('mc2', d); if (lk == 'off') localStorage.setItem('mcjv', '0'); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, [JSON.stringify(DATA), look]);
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await cdp.send('Performance.enable');
  const opens = []; for (let k = 0; k < 3; k++) { const t0 = Date.now(); await p.goto(URL0 + '#dashboard'); await p.waitForFunction(() => document.querySelector('#view .jvh,#view .kpis,#view .card'), null, { timeout: 60000, polling: 50 }); opens.push(Date.now() - t0) }
  await p.waitForTimeout(4000); const busyMs = async ms => { const m0 = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name == 'TaskDuration').value; await p.waitForTimeout(ms); const m1 = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name == 'TaskDuration').value; return Math.round((m1 - m0) * 1000 / (ms / 1000)) };
  const ev = await p.evaluate(() => new Promise(ok => { const n = {}; const ks = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']; const f = e => { n[e.type] = (n[e.type] || 0) + 1 }; ks.forEach(k => addEventListener(k, f, { capture: true, passive: true })); setTimeout(() => { ks.forEach(k => removeEventListener(k, f, { capture: true })); ok(JSON.stringify(n) + ' jv ' + JSON.stringify(window.__jv && window.__jv.stat())) }, 4000) }));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); const raw = await busyMs(5000); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const awake = await busyMs(10000); await p.evaluate(() => { window.__jvIdleMs = 1500 }); await p.waitForTimeout(3000); const asleep = await busyMs(10000);
  const anims = await p.evaluate(() => { const m = {}; for (const a of document.getAnimations()) { const t = a.effect && a.effect.target; const k = (t ? (t.id ? '#' + t.id : (t.className && t.className.baseVal != null ? t.className.baseVal : t.className) || t.tagName) : '?') + (a.animationName ? ':' + a.animationName : ''); m[k] = (m[k] || 0) + 1 } return JSON.stringify(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 14)) });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); await p.waitForTimeout(3000); const { profile } = await cdp.send('Profiler.stop'); const self = {}; const byId = {}; profile.nodes.forEach(n => byId[n.id] = n); const dt = profile.timeDeltas; profile.samples.forEach((id, i) => { const n = byId[id], f = n.callFrame, k = (f.functionName || '(anon)') + ':' + f.lineNumber + ':' + f.columnNumber; self[k] = (self[k] || 0) + (dt[i] || 0) });
  const top = Object.entries(self).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => k + '=' + Math.round(v / 1000) + 'ms').join(', ');
  const ab = []; const tryOff = async (k, css, js) => { await p.evaluate(([css, js]) => { const st = document.createElement('style'); st.id = 'abx'; st.textContent = css; document.head.appendChild(st); if (js) (0, eval)(js) }, [css, js || '']); await p.waitForTimeout(800); ab.push(k + ' ' + await busyMs(4000)); await p.evaluate(() => { const st = document.getElementById('abx'); st && st.remove() }) };
  ab.push('as is ' + await busyMs(4000));
  await tryOff('no CSS animations', '*,*::before,*::after{animation:none!important}');
  await tryOff('no backdrop blur', '*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}');
  await tryOff('no ball', '#brainbtn{display:none!important}');
  await tryOff('no sky+core canvases', '#jvbg,.jvgl,.jvcv,canvas{display:none!important}');
  await tryOff('no hero', '#view .jvh{display:none!important}');
  await tryOff('no filters/shadows', '*,*::before,*::after{filter:none!important;box-shadow:none!important;text-shadow:none!important}');
  await tryOff('all svg stopped', '', "document.querySelectorAll('svg').forEach(s=>s.pauseAnimations&&s.pauseAnimations())");
  await tryOff('empty view', '#view{display:none!important}');
  console.log('SLOWPC look ' + look + ' asleep home, busy ms/s when one thing is switched off: ' + ab.join(' | '));
  console.log('SLOWPC look ' + look + ' asleep on home: animations ' + anims + ' | profile ' + top); const slept = await p.evaluate(() => [!!(window.__jvSleep && window.__jvSleep()), document.documentElement.classList.contains('jvidle'), (document.getElementById('jvclk') || {}).textContent || '']);
  await p.mouse.move(400, 300); await p.waitForTimeout(500); await p.goto(URL0 + '#bookings'); await p.waitForTimeout(3000); await p.evaluate(() => { window.__jvIdleMs = 0 }); const list = await busyMs(8000);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false }).catch(() => {}); await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')) }); await p.waitForTimeout(1500); const hid = await busyMs(8000);
  await p.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')) }); await p.mouse.move(420, 320); await p.waitForTimeout(1500); const woke = await p.evaluate(() => !(window.__jvSleep && window.__jvSleep()));
  console.log('SLOWPC look ' + look + ': open ms ' + opens.join('/') + ' | busy ms per second, someone at the screen ' + awake + ', nobody for a while ' + asleep + ' | asleep ' + slept[0] + ' clock ' + slept[2] + ' | bookings screen ' + list + ' | hidden ' + hid + ' | wakes on mouse ' + woke + ' | unthrottled busy ' + raw + ' | events ' + ev);
  await ctx.close() }
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9') } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} const D = JSON.parse(d); window.__SNAP = { b: D.B, x: D.EXG, e: D.EMP, s: D.SUP, c: {} }; window.__SNAPT = 'sample';
    sessionStorage.setItem('mc2me', JSON.stringify({ n: 'موظفة الحجوزات', role: 'book' })); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(DATA));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  for (const h of ['#calendar', '#bookings']) { await p.goto(URL0 + h); await p.waitForTimeout(3000); await p.screenshot({ path: O(dev + '-staff-' + h.slice(1)) }) }
  const o = await p.$('#view [data-open]'); if (o) { await o.click({ force: true }).catch(() => {}); await p.waitForTimeout(1500); await p.screenshot({ path: O(dev + '-staff-window') }) }
  console.log(dev, 'STAFF DEVICE:', await p.evaluate(() => { const q = s => document.querySelector(s), cs = (e, k) => e ? getComputedStyle(e)[k] : '-', c = q('#view .card'), th = q('#view table.tb th');
    return JSON.stringify({ ownerLock: !!document.querySelector('[data-act=olock]'), staffName: (document.querySelector('.trybd,.own') || {}).textContent || (document.body.innerText.includes('موظفة الحجوزات') ? 'موظفة الحجوزات' : ''), jvx: document.documentElement.classList.contains('jvx'), sheet: !!(q('#jvsheet') && q('#jvsheet').media == 'all'), jvParts: document.querySelectorAll('.jvga,.jvh,.jvgs,#jvbg,.jvgl').length, brainBall: !!(q('#brainbtn') && q('#brainbtn').offsetParent), body: cs(document.body, 'backgroundColor'), card: [cs(c, 'backgroundImage').slice(0, 60), cs(c, 'borderTopColor')], th: [cs(th, 'color'), cs(th, 'fontFamily').slice(0, 30)] }) }).catch(e => 'eval ' + e.message.slice(0, 60)), 'errors:', errs.length, errs.slice(0, 3).join(' | '));
}


// HELLO: the owner's welcome panel (first open of the day), sample data with two weddings today. __jvHelloTest stands in for "data came from the server".
for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
  const HD = JSON.parse(JSON.stringify(DATA)); HD.B[0].date = T; HD.B[1].date = T; HD.B[1].per = 'd'; HD.B[2].date = add(T, 2);
  const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9') } catch (_) {} window.__jvHelloTest = true; window.__jvHelloOn = true; try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} if (!localStorage.getItem('mc2')) localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(HD));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e && e.message || e)));
  await p.goto(URL0 + '#dashboard'); await p.waitForTimeout(4800); await p.screenshot({ path: O(dev + '-greet-lit') }); await p.waitForTimeout(4200);
  const st = await p.evaluate(() => ({ shown: !!document.getElementById('jvhello'), speaker: !!document.querySelector('#view .jvspk'), waiting: true, lit: document.querySelectorAll('#view .jvlit').length, words: window.__jvHello ? window.__jvHello.words(window.__jvHello.data()) : 'none', key: localStorage.getItem('mcHello'), skey: sessionStorage.getItem('mcHello'), ls: (() => { try { localStorage.setItem('zzt', '1'); const v = localStorage.getItem('zzt'); localStorage.removeItem('zzt'); return v + '/' + localStorage.length } catch (e) { return 'ERR ' + e.name } })() })).catch(e => ({ err: e.message }));
  await p.screenshot({ path: O(dev + '-hello') });
  await p.reload(); await p.waitForTimeout(8000); const again = await p.evaluate(() => !!document.getElementById('jvhello')).catch(() => 'eval');
  console.log(dev, 'HELLO', JSON.stringify(st), 'after reload shown again:', again, 'errors:', errs.length, errs.slice(0, 2).join(' | '));
  await ctx.close();
}


// CONT: processor on the owner home with the motion running, live version (index-main.html) vs this branch. Unthrottled busy ms per second (1000 = one full core).
if (existsSync(join(ROOT, 'index-main.html'))) for (const file of ['index-main.html', 'index.html']) {
  const HD = JSON.parse(JSON.stringify(DATA)); HD.B[0].date = T; HD.B[1].date = T;
  const ctx = await br.chromium.newContext({ viewport: { width: 1366, height: 768 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
  await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9'); localStorage.setItem('mcHello', new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10)) } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} localStorage.setItem('mc2', d); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(HD));
  const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  const busy = async ms => { const m0 = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name == 'TaskDuration').value; await p.waitForTimeout(ms); const m1 = (await cdp.send('Performance.getMetrics')).metrics.find(m => m.name == 'TaskDuration').value; return Math.round((m1 - m0) * 1000 / (ms / 1000)) };
  await p.goto(URL0 + file + '#dashboard'); await p.waitForTimeout(6000);
  const mv = setInterval(() => p.mouse.move(300 + Math.random() * 400, 300 + Math.random() * 200).catch(() => {}), 700); const awake = await busy(10000); clearInterval(mv);
  await p.evaluate(() => { window.__jvIdleMs = 1500 }); await p.waitForTimeout(4000);
  const fps = await p.evaluate(() => new Promise(ok => { let n = 0; const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else ok(Math.round(n / 3)) }; const t0 = performance.now(); requestAnimationFrame(f) }));
  const st = await p.evaluate(() => ({ sleep: !!(window.__jvSleep && window.__jvSleep()), calm: !!(window.__jvCalm && window.__jvCalm()), board: !!document.querySelector('#view .jvd') }));
  const idle = []; for (let k = 0; k < 2; k++) idle.push(await busy(30000));
  const ab = []; if (file == 'index.html') { const off = async (k, css, js) => { await p.evaluate(([css, js]) => { const st = document.createElement('style'); st.id = 'abx'; st.textContent = css; document.head.appendChild(st); if (js) (0, eval)(js) }, [css, js || '']); await p.waitForTimeout(800); ab.push(k + ' ' + await busy(8000)); await p.evaluate(() => { const st = document.getElementById('abx'); st && st.remove(); document.querySelectorAll('svg').forEach(s => s.unpauseAnimations && s.unpauseAnimations()) }) };
    await off('no canvases', '#jvbg,.jvgl,.jvcv,canvas{display:none!important}'); await off('no sky', '#jvbg{display:none!important}'); await off('svg paused', '', "document.querySelectorAll('svg').forEach(s=>s.pauseAnimations&&s.pauseAnimations())"); await off('no CSS animations', '*,*::before,*::after{animation:none!important}'); await off('no board', '#view .jvd{display:none!important}') }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 }); const slow = await busy(15000); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  console.log('CONT', file, 'awake', awake, '| nobody at the screen, 2 x 30 s', idle.join('/'), '| same at 6x slower CPU', slow, '| state', JSON.stringify(st), '| rAF per s', fps, '| one part off:', ab.join(' / '), file == 'index.html' ? '| LIMIT nobody-at-screen 450 ms/s on this runner (software drawing): ' + (Math.max(...idle) <= 450 ? 'PASS' : 'FAIL') : '');
  if (file == 'index.html') await p.screenshot({ path: O('pc-dash-board') });
  await ctx.close();
}
// STAFFCMP: the staff device on the live version (main's index.html) and on this branch must lay out the same: every visible element's place, size, font and colours.
if (existsSync(join(ROOT, 'index-main.html'))) {
  const SIG = () => [...document.querySelectorAll('body *')].filter(e => e.id != 'jvbg' && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return e.tagName + (e.id ? '#' + e.id : '') + (e.className && typeof e.className == 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' ' + [r.left, r.top, r.width, r.height].map(Math.round).join(',') + ' ' + c.fontSize + ' ' + c.color + ' ' + c.backgroundColor + ' ' + c.display + (e.childElementCount ? '' : ' «' + (e.textContent || '').trim().slice(0, 18) + '»') }).join('\n');
  for (const [dev, eng, opt] of [['pc', 'chromium', { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }], ['iphone', 'webkit', devices['iPhone 13']]]) {
    const got = {};
    for (const file0 of ['index-main.html', 'index-main.html?again', 'index.html']) { const file = file0;
      const ctx = await br[eng].newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
      await ctx.route('**/*', r => { const u = r.request().url(); return (u.startsWith(URL0) || /fonts\.(googleapis|gstatic)\.com/.test(u)) ? r.continue() : r.abort() });
      await ctx.addInitScript(d => { try { sessionStorage.setItem('mchangn', '9') } catch (_) {} try { Object.defineProperty(window, 'claude', { configurable: false, get: () => undefined, set: () => {} }) } catch (_) {} const D = JSON.parse(d); window.__SNAP = { b: D.B, x: D.EXG, e: D.EMP, s: D.SUP, c: {} }; window.__SNAPT = 'sample';
        sessionStorage.setItem('mc2me', JSON.stringify({ n: 'موظفة الحجوزات', role: 'book' })); setInterval(() => { const w = document.getElementById('mcweak'); if (w) w.style.display = 'none' }, 100) }, JSON.stringify(DATA));
      const p = await ctx.newPage();
      for (const h of ['#calendar', '#bookings', '#bookings+open']) {
        await p.goto(URL0 + file.split('?')[0] + h.replace('+open', '')); await p.waitForTimeout(2500);
        if (h.endsWith('+open')) { const o = await p.$('#view details.bfilt>summary'); if (o) { await o.click({ force: true }).catch(() => {}); await p.waitForTimeout(800) } }
        let g1 = '', g2 = '-'; for (let k = 0; k < 8 && g1 !== g2; k++) { g1 = await p.evaluate(SIG).catch(e => 'eval ' + e.message); await p.waitForTimeout(600); g2 = await p.evaluate(SIG).catch(e => 'eval ' + e.message) } got[file + h] = g2; // settled: two reads 0.6 s apart agree
        if (file == 'index.html') await p.screenshot({ path: O(dev + '-staffcmp-' + h.replace(/[#+]/g, '')) });
      }
      await ctx.close();
    }
    for (const h of ['#calendar', '#bookings', '#bookings+open']) { const cmp = (x, y) => { const a = got[x + h].split('\n'), b = got[y + h].split('\n'); const d = a.map((v, i) => v !== b[i] ? v + ' → ' + b[i] : null).filter(Boolean); return a.length == b.length && !d.length ? 'SAME (' + a.length + ' parts)' : 'DIFF ' + a.length + '/' + b.length + ' ' + d.slice(0, 3).join(' || ') };
      console.log(dev, 'STAFFCMP', h, 'live vs this update:', cmp('index-main.html', 'index.html'), '| live vs live again (noise check):', cmp('index-main.html', 'index-main.html?again')) }
  }
}
await br.chromium.close(); await br.webkit.close(); srv.close();
