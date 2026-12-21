// READ-ONLY real test of the brain on the live data with the owner's REAL Gemini key (the page loads it itself; it is never printed).
// iPhone (WebKit, touch) and desktop Chrome. Every database write is blocked. Output encrypted (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { chromium, webkit, devices } from 'playwright';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const tok = await getAuth().createCustomToken((await getAuth().getUserByEmail('clubmarassi@gmail.com')).uid);
const URL0 = 'https://marassi-app.web.app/', NEWB = readFileSync(new URL('./brain.js', import.meta.url), 'utf8');
const out = { at: new Date().toISOString(), runs: {} };
const Q = process.env.Q || 'مين أكتر 3 عرسان متأخرين وأكلمهم بإيه؟';
for (const [name, bt, opt] of [['iphone', webkit, devices['iPhone 13']], ['pc', chromium, { viewport: { width: 1440, height: 1000 } }]]) {
  const R = out.runs[name] = { errs: [], blocked: 0, gem: [] };
  const br = await bt.launch(name == 'pc' ? { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] } : {});
  const ctx = await br.newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block', permissions: name == 'pc' ? ['microphone'] : [] });
  await ctx.route('**/*', async (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (/generativelanguage\.googleapis\.com/.test(u)) { const pb = q.postData() || ''; if (pb) { R.priv = R.priv || { phone: 0, id: 0, bytes: 0 }; R.priv.bytes += pb.length; if (/(^|\D)01[0125]\d{8}(?!\d)/.test(pb)) R.priv.phone++; if (/(^|\D)[23]\d{13}(?!\d)/.test(pb)) R.priv.id++; } return r.continue(); }
    const write = /Firestore\/Write\/channel|:commit|:batchWrite|:runTransaction|:beginTransaction/.test(u) || (/firestore\.googleapis\.com/.test(u) && /PATCH|DELETE/.test(m)) || (/workers\.dev|ntfy/.test(u) && m !== 'GET');
    if (write) { R.blocked++; return r.abort(); }
    if (q.resourceType() === 'document' && u.startsWith(URL0) && m === 'GET') { const resp = await r.fetch(); let h = await resp.text(); const a = h.indexOf('/*BRAIN1'), b = h.indexOf('/*BRAIN1-END*/'); if (a > 0 && b > a) h = h.slice(0, a) + NEWB + h.slice(b); return r.fulfill({ response: resp, body: h, headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } }); }
    return r.continue();
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('mc2trust', '1'); sessionStorage.setItem('mc2ok', '1'); } catch (_) {} });
  const p = await ctx.newPage(); p.on('pageerror', (e) => R.errs.push(String(e).slice(0, 200)));
  const T0 = {}; const gp = (u) => u.split('?')[0].replace(/.*\/models\//, '');
  p.on('request', (q) => { if (/generativelanguage/.test(q.url())) T0[q.url() + q.postData()?.length] = Date.now(); });
  p.on('response', async (r) => { const q = r.request(); if (!/generativelanguage/.test(q.url())) return; const k = q.url() + q.postData()?.length; const g = { path: gp(q.url()), st: r.status(), headMs: Date.now() - (T0[k] || Date.now()) }; R.gem.push(g); if (r.status() >= 300) { try { g.body = (await r.text()).slice(0, 200) } catch (_) {} } });
  p.on('requestfinished', (q) => { if (!/generativelanguage/.test(q.url())) return; R.gem.push({ path: gp(q.url()), doneMs: Date.now() - (T0[q.url() + q.postData()?.length] || Date.now()) }); });
  p.on('requestfailed', (q) => { if (!/generativelanguage/.test(q.url())) return; R.gem.push({ path: gp(q.url()), failed: (q.failure() || {}).errorText, ms: Date.now() - (T0[q.url() + q.postData()?.length] || Date.now()) }); });
  try {
    await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForFunction(() => window.firebase && firebase.apps && firebase.apps.length > 0, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate((t) => firebase.auth().signInWithCustomToken(t), tok);
    await p.waitForFunction(() => { try { return S && S.owner && B && B.length > 5 } catch (_) { return false } }, null, { timeout: 120000, polling: 1000 }).catch(() => {});
    await p.waitForTimeout(4000);
    // dragTest: move the brain button, it must not open, the spot must be kept
    { const bb = await p.$('#brainbtn'); if (bb) { const r = await bb.boundingBox();
      if (name == 'iphone') await p.evaluate(([x, y]) => { const b = document.getElementById('brainbtn'); const ev = (t, cx, cy) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: cx, clientY: cy, button: 0 })); ev('pointerdown', x, y); for (let i = 1; i <= 8; i++) ev('pointermove', x + i * 11, y - i * 25); ev('pointerup', x + 88, y - 200); b.click(); }, [r.x + 30, r.y + 30]);
      else { await p.mouse.move(r.x + 30, r.y + 30); await p.mouse.down(); await p.mouse.move(r.x + 120, r.y - 200, { steps: 8 }); await p.mouse.up(); }
      await p.waitForTimeout(400);
      R.drag = await p.evaluate(() => ({ open: !!document.getElementById('brain'), pos: localStorage.getItem('mcBrainPos'), box: (() => { const r = document.getElementById('brainbtn').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)] })() })); R.shotBtn = (await p.screenshot({ type: 'jpeg', quality: 60 })).toString('base64'); } }
    const btn = await p.$('#brainbtn'); R.button = !!btn; if (btn) { if (name == 'iphone') await btn.tap({ force: true }); else await btn.click({ force: true }); }
    await p.waitForTimeout(400); R.shotOpen = (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'); await p.waitForTimeout(2100);
    await p.waitForFunction(() => window.__brain && window.__brain.AI && !!window.__brain.AI.k, null, { timeout: 20000 }).catch(() => {});
    R.keyLoaded = await p.evaluate(() => !!(window.__brain && window.__brain.AI.k)); R.model = await p.evaluate(() => window.__brain && window.__brain.AI.m);
    R.chips = await p.evaluate(() => [...document.querySelectorAll('#brain .nx-chip')].map((x) => x.textContent));
    // ask through the real input + button
    await p.fill('#brf input[name=q]', Q); const t0 = Date.now(); await (name == 'iphone' ? p.tap('#brf .nx-send') : p.click('#brf .nx-send'));
    await p.waitForFunction(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur'); }, null, { timeout: 120000, polling: 300 }).catch(() => {});
    R.askMs = Date.now() - t0;
    R.names = await p.evaluate(() => { const c = window.__brain.ctx(), cl = (x) => String(x || '').replace(/[\u064B-\u0652\u0640]/g, '').trim().split(/\s+/).filter(Boolean); let full = 0, pair = 0, n = 0; B.forEach((b) => { if (!b) return; ['gn', 'bn'].forEach((f) => { const w = cl(b[f]); if (w.length < 2) return; n++; if (c.includes(w.join(' '))) full++; if (c.includes(w[0] + ' ' + w[1])) pair++; }); }); return { checked: n, full, pair }; });
    R.answer = await p.evaluate(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return a ? { text: a.textContent.replace(/\s+/g, ' ').slice(0, 1500), refs: a.querySelectorAll('.nx-ref').length, bk: a.querySelectorAll('.nx-ref.bk').length, note: !!a.querySelector('.nx-note') } : null; });
    R.shotAnswer = (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
    // mic: tap like a finger, see that it reacts at once
    const mic = await p.$('#brain [data-br=call]'); if (mic) { if (name == 'iphone') await mic.tap({ force: true }); else await mic.click({ force: true }); }
    await p.waitForTimeout(700); R.micAfterTap = await p.evaluate(() => ({ core: (document.getElementById('nxcore') || {}).className, on: !!document.querySelector('#brain .nx-mic.on'), ph: (document.querySelector('#brf input[name=q]') || {}).placeholder, rc: !!(window.__brain.V.rc), rcState: window.__brain.V.rc && window.__brain.V.rc.state }));
    await p.waitForTimeout(4500); R.micLater = await p.evaluate(() => ({ core: (document.getElementById('nxcore') || {}).className, ctx: !!window.__brain.V.ctx, n: window.__brain.V.n, toasts: [...document.querySelectorAll('#toasts *')].map((x) => x.textContent).join(' | ').slice(-300) }));
    R.shotMic = (await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64');
  } catch (e) { R.fatal = String(e).slice(0, 300); }
  await br.close();
}
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log('BEGIN-PROBE'); console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')); console.log('END-PROBE');
for (const [n, r] of Object.entries(out.runs)) console.log(n, 'key', r.keyLoaded, 'askMs', r.askMs, 'gem', r.gem.map((g) => g.st || 'ERR').join(','), 'fatal', !!r.fatal);
