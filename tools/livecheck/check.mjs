// READ-ONLY check of the live site on the real data: opens every owner screen (PC + iPhone), prints documents to a stub, compares the
// brain's figures with the system's own, asks the brain's built-in answers. All writes and sends are blocked at the network.
// Public repo: output is encrypted with pub.pem.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { chromium, webkit, devices } from 'playwright';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const tok = await getAuth().createCustomToken((await getAuth().getUserByEmail('clubmarassi@gmail.com')).uid);
const URL0 = 'https://marassi-app.web.app/', out = { at: new Date().toISOString(), runs: {} };
const QS = ['إقفال وتسليم النقدية النهارده', 'نسمة ليها كام اخر الشهر', 'كام فرح في يناير', 'كام فرح الشهر ده', 'فيه فرح بكره؟', 'فيه فرح يوم 5 يناير؟', 'دخل كام في نوفمبر', 'دفعنا كام على الضيافة الشهر ده', 'اتصرف كام على البيت الشهر ده', 'حجوزات متأخرة في لامور', 'نسمة عدلت ايه امبارح', 'غادة عدلت ايه امبارح', 'أفراح السنة الجاية', 'نسمة ليها كام آخر الشهر؟', 'غادة قبضت كام؟', 'مرتبات الموظفين', 'مين حضر النهارده؟', 'مصاريف البيت', 'الأيام الفاضية', 'أفراح الأسبوع', 'مين متأخر في الدفع', 'فيه إيه مستني موافقتي؟', 'اتصرف كام امبارح؟', 'دخل كام الشهر ده؟', 'الشهر اللي فات صرفنا كام', 'الخزنة فيها كام؟', 'خزنة البيت فيها كام؟', 'الموردين ليهم كام؟', 'حماده الملط ليه كام؟', 'شكري ليه كام؟', 'تفاصيل حجز MC-0055', 'حجز LM-0042', 'فرح يوم 25/12', 'فرح بكرة', 'فيه حاجة غلط؟', 'المكسب والخسارة', 'تكلفة النهارده', 'ميزانية التجديدات', 'تعديلات الموظفين امبارح', 'الطابعة شغالة؟', 'المنافسين', 'سجل مصروف 200 نضافة', 'سجل دفعة 5000 على حجز MC-0055', 'دفعنا كام كهربا الشهر ده؟', 'دخل كام في نوفمبر؟', 'كام فرح في يناير؟', 'أفراح الشهر الجاي'];
// the app lives in a closed block: a test-only hook (added in this browser only) lets the check read its data
// Optional delta.json ([[old, new], …]): changes not shipped yet, tried on the live data in this browser only.
let DELTA = []; try { DELTA = JSON.parse(readFileSync(new URL('./delta.json', import.meta.url), 'utf8')) } catch (_) {}
const ev = (p, f, a) => p.evaluate(([c, a]) => window.__ev(c)(a), ['(' + f + ')', a]);
async function session(name, bt, opt) {
  const R = out.runs[name] = { errs: [], cons: [], blocked: {}, screens: {} };
  const br = await bt.launch();
  const ctx = await br.newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', async (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (/generativelanguage/.test(u) || /ingest.*sentry/.test(u) || /Firestore\/Write\/channel|:commit|:batchWrite|:runTransaction|:beginTransaction/.test(u) || (/firestore\.googleapis\.com/.test(u) && /PATCH|DELETE/.test(m)) || (/workers\.dev|ntfy/.test(u) && m !== 'GET')) { const k = new URL(u).host + ' ' + m; R.blocked[k] = (R.blocked[k] || 0) + 1; return r.abort(); }
    if (q.resourceType() === 'document' && u.startsWith(URL0) && m === 'GET') { const resp = await r.fetch(); let h = await resp.text(); for (const [x, y] of DELTA) { if (h.split(x).length !== 2) out.miss = (out.miss || 0) + 1; else h = h.replace(x, () => y) } h = h.replace('/*BRAIN1-END*/', () => ';window.__ev=(s)=>eval(s);/*BRAIN1-END*/'); return r.fulfill({ response: resp, body: h, headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } }); }
    return r.continue();
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('mc2trust', '1'); sessionStorage.setItem('mc2ok', '1'); } catch (_) {} window.print = () => { window.__prints = (window.__prints || 0) + 1; }; });
  const p = await ctx.newPage(); let cur = 'boot';
  p.on('pageerror', (e) => R.errs.push(cur + ': ' + String(e.stack || e).slice(0, 400)));
  p.on('console', (c) => { if (c.type() === 'error' && !/ERR_FAILED|Failed to load/.test(c.text())) R.cons.push(cur + ': ' + c.text().slice(0, 200)); });
  try {
    await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForFunction(() => window.firebase && firebase.apps && firebase.apps.length > 0, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate((t) => firebase.auth().signInWithCustomToken(t), tok);
    await p.waitForFunction(() => { try { return !!document.getElementById('brainbtn') && window.__ev('B.length > 50 && EXG.length > 50 && SUP.length > 0') } catch (_) { return false } }, null, { timeout: 90000, polling: 500 }); await p.waitForTimeout(4000);
    const routes = await ev(p, () => ROUTES.filter((x) => x != 'sep' && x != 'new' && x));
    for (const r of routes) {
      cur = r; const n0 = R.errs.length;
      const s = await ev(p, async (r) => { const t = performance.now(); let err = ''; try { go(r) } catch (e) { err = String(e.stack || e) } await new Promise((x) => setTimeout(x, 550)); const v = document.getElementById('view'), tx = (v ? v.innerText : '') || ''; const bad = [...tx.matchAll(/.{0,40}(undefined|NaN|\[object|Infinity|Invalid Date).{0,40}/g)].map((m) => m[0]).slice(0, 5); const W = document.documentElement.clientWidth; const broken = [...document.images].filter((i) => i.complete && !i.naturalWidth && i.getAttribute('src')).map((i) => i.getAttribute('src').slice(0, 60)).join(' ; '); return { ms: Math.round(performance.now() - t - 550), len: tx.length, route: S.route, err, bad, over: document.documentElement.scrollWidth - W, broken }; }, r);
      s.errs = R.errs.length - n0; R.screens[r] = s;
    }
    if (name === 'pc') {
      cur = 'calc';
      R.calc = await ev(p, () => { const br = window.__brain, T = today(), k = br.KB(true); const g = (f) => { try { return f() } catch (e) { return 'ERR ' + e } };
        return { T, F: Object.values(k.F).map((x) => [x.id, x.t, x.v, x.u]), months: k.M.map((r) => ({ ym: r.ym, kind: r.kind, n: r.n, rev: r.rev, dd: r.dd, sal: r.sal, gx: r.gx, home: r.home, el: r.el, elR: r.elR, fx: r.fx, smf: r.smf, net: r.net })), audit: k.M.map((r) => { const a = auditSummary(r.ym); return { ym: r.ym, net: Math.round(a.net), rv: a.rv, dd: a.dd, gx: a.gx, el: a.el, tIn: a.tIn, tOut: a.tOut } }), issues: auditIssues(), bal: { drawer: g(() => drawerCash()), cus: g(() => cusBal()), home: g(() => homeBal()), trz: g(() => trzTotal()), ch: CH.map((c) => [c, chBal(c)]) }, staff: g(() => br.staffAll()), sup: g(() => SUP.map((s) => [s.n, sbT(s), supLoan(s)])), pending: br.pending().map((x) => [x.t, x.b.no]), overdue: br.overdue().map((b) => [b.no, b.gn, b.hall, b.date, dueOf(b), b.dep50, b.st, total(b), paid(b)]), insights: br.insights().map((x) => [x.k, x.t, x.a, x.e]), upc: br.upcoming(30).map((b) => [b.no, b.gn, b.hall, b.date, b.st, total(b), paid(b), b.gp ? 1 : 0, b.wast]), ctxLen: br.ctx().length, pv: g(() => br.pvCheck()), jobs: g(() => awJobs(true).map((j) => [j.b.no, j.q || '', j.needC, j.rs.length])), held: g(() => awHeld().map((x) => JSON.stringify(x).slice(0, 200))), obx: OBX.length, tasks: g(() => (document.querySelector('#view') || {}).innerText && 0) }; });
      cur = 'answers';
      R.ans = await ev(p, async (QS) => { const o = []; for (const q of QS) { try { const a = window.__brain.answer(q); let say = a.say; if (a.later) { try { const l = await Promise.race([a.later, new Promise((_, j) => setTimeout(() => j(new Error('timeout')), 15000))]); say = l.say } catch (e) { say = 'ERR ' + e } } o.push([q, a.k || 'change', String(say).slice(0, 500), /undefined|NaN/.test(a.html)]) } catch (e) { o.push([q, 'THROW', String(e.stack || e).slice(0, 300)]) } } return o }, QS);
      cur = 'docs';
      R.docs = await ev(p, async () => { const o = {}, w = (ms) => new Promise((r) => setTimeout(r, ms)); const run = async (k, f) => { try { window.__prints = 0; f(); await w(250); const el = document.querySelector('#pr .ct'); o[k] = [window.__prints, el ? el.innerText.length : -1, el ? ([...el.innerText.matchAll(/.{0,30}(undefined|NaN|null|Infinity|Invalid).{0,30}/g)].map((m) => m[0]).slice(0, 3)) : []] } catch (e) { o[k] = 'THROW ' + String(e.stack || e).slice(0, 300) } }; let i = 0; for (const b of B.filter((b) => b.st != 'ملغي').sort((a, c) => (c.cts || '') > (a.cts || '') ? 1 : -1)) { await run('C ' + b.no, () => printC(b)); const n = P(b).length; if (n) await run('R ' + b.no, () => printR(b, n - 1)); if (++i >= 25) break } return o });
      R.modal = await ev(p, () => (document.querySelector('.modal,#modal') || {}).innerText || '');
    }
    if (name === 'iphone') { cur = 'ball'; const tap = {}; await ev(p, () => { try { closeModal(false); closeDrawer() } catch (_) {} go('dashboard'); scrollTo(0, 0) }); await p.waitForTimeout(1500);
      await p.locator('#brainbtn').tap({ timeout: 5000, force: true }).then(() => { tap.tap = 'ok' }, (e) => { tap.tap = String(e).slice(0, 200) }); await p.waitForTimeout(1500); tap.open = await p.locator('#brain').count();
      await p.locator('#brf input[name=q]').fill('مين متأخر في الدفع').catch((e) => { tap.fill = String(e).slice(0, 200) }); const t0 = Date.now(); await p.locator('#brf button[type=submit], #brf button:not([type=button])').first().tap({ timeout: 4000 }).catch((e) => { tap.ask = String(e).slice(0, 200) });
      await p.waitForFunction(() => { const a = [...document.querySelectorAll('#bzlog .nx-a')].pop(); return a && !a.querySelector('.nx-think,.nx-cur') && a.innerText.trim() }, null, { timeout: 40000 }).catch(() => { tap.stuck = 1 }); tap.ms = Date.now() - t0; await p.waitForTimeout(600); tap.log = await ev(p, () => { const a = [...document.querySelectorAll('#bzlog .nx-a')].pop(), r = a && a.getBoundingClientRect(); return a && [a.innerText.slice(0, 300), Math.round(r.top), innerHeight] }).catch((e) => String(e).slice(0, 200));
      R.shots = { asked: (await p.screenshot({ type: 'jpeg', quality: 60, scale: 'css' })).toString('base64') }; R.tap = tap; await ev(p, () => { const x = document.querySelector('#brain [data-br=x]'); if (x) x.click() }); await p.waitForTimeout(500); }
    if (name === 'iphone') { cur = 'blank'; R.blank = {}; for (const r of ['dashboard', 'bookings']) { await ev(p, (r) => { go(r); scrollTo(0, 0) }, r); const L = []; for (const ms of [300, 1000, 3000]) { await p.waitForTimeout(ms); L.push(await ev(p, () => { const v = document.getElementById('view'), o = [], d = (e) => { const c = getComputedStyle(e), q = e.getBoundingClientRect(); return [e.tagName + '.' + String(e.className).slice(0, 40), c.opacity, c.visibility, c.display, c.animationName, c.transform.slice(0, 40), Math.round(q.top), Math.round(q.height), Math.round(q.left), Math.round(q.width)] }; for (let e = v; e && e !== document.documentElement; e = e.parentElement) o.push(d(e)); [...v.children].slice(0, 5).forEach((e) => o.push(d(e))); const t = document.elementFromPoint(195, 330); return [scrollY, document.documentElement.scrollHeight, o, t && d(t)] })); R.shots = R.shots || {}; R.shots['blank-' + r + L.length] = (await p.screenshot({ type: 'jpeg', quality: 45, scale: 'css' })).toString('base64') } R.blank[r] = L } }
    cur = 'shots';
    R.shots = R.shots || {}; const snap = async (k) => { R.shots[k] = (await p.screenshot({ type: 'jpeg', quality: 60, scale: 'css' })).toString('base64') };
    await ev(p, () => { try { closeModal() } catch (_) {} go('bookings') }); await p.waitForTimeout(900); await p.mouse.wheel(0, 600).catch(() => {}); await p.waitForTimeout(400); await snap('apv-bar');
    await p.click('#apvbar').catch(() => {}); await p.waitForTimeout(600); await snap('apv-list');
    R.apv = await ev(p, () => [...document.querySelectorAll('#modal [data-apv]')].map((b) => [b.dataset.apv, b.parentNode.innerText]));
    for (const [n, k] of [[0, 'first'], [1, 'second']]) { await ev(p, () => apvModal()); await p.waitForTimeout(300); await p.locator('#modal [data-apv]').nth(n).click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(900); await snap('apv-' + k); await ev(p, () => { try { closeModal(false) } catch (_) {} }) }
    await ev(p, () => { const b = B.find((x) => x.discReq); if (b) { openBooking(b.id); document.querySelector('#drawer .dbody').scrollTop = 1e6 } }); await p.waitForTimeout(700); await snap('apv-foot'); await ev(p, () => closeDrawer()); await p.waitForTimeout(500);
    R.ball = await ev(p, async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)), g = () => { const e = document.getElementById('brainbtn'), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return [Math.round(r.x), Math.round(r.y), Math.round(r.width), !!t && (t === e || e.contains(t))] }, o = {}; o.closed = g(); openBooking(B.find((b) => b.st != 'ملغي').id); await w(700); o.booking = g(); closeDrawer(); await w(500); apvModal(); await w(500); o.window = g(); closeModal(false); await w(500); o.after = g(); return o }); for (const r of name === 'pc' ? ['dashboard', 'audit', 'tasks', 'electricity'] : ['dashboard', 'bookings']) { await ev(p, (r) => { try { closeModal() } catch (_) {} go(r); scrollTo(0, 0) }, r); await p.waitForTimeout(1300); R.shots[r] = (await p.screenshot({ type: 'jpeg', quality: 45, scale: 'css' })).toString('base64'); }
    await ev(p, () => window.__brain.open()); await p.waitForTimeout(2500); R.shots.brain = (await p.screenshot({ type: 'jpeg', quality: 45, scale: 'css' })).toString('base64');
  } catch (e) { R.fatal = cur + ' ' + String(e.stack || e).slice(0, 500); }
  await br.close();
}
await Promise.all([session('pc', chromium, { viewport: { width: 1440, height: 900 } }), session('iphone', webkit, devices['iPhone 13'])]);
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// checked after release 2026-12-22T23:49Z
