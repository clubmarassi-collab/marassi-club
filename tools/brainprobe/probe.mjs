// READ-ONLY probe of the owner brain on the LIVE app with the REAL data, to find wrong numbers and slow spots.
// Every write is blocked at the network (Firestore Write/commit, REST writes, Worker/ntfy POSTs), so nothing is saved anywhere.
// Public repo: output encrypted with pub.pem (RSA-OAEP + AES-256-GCM).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const uid = (await getAuth().getUserByEmail('clubmarassi@gmail.com')).uid;
const tok = await getAuth().createCustomToken(uid);
const URL0 = process.env.PROBE_URL || 'https://marassi-app.web.app/';
const QS = JSON.parse(readFileSync(new URL('./questions.json', import.meta.url), 'utf8'));
const HOOK = readFileSync(new URL('./hook.js', import.meta.url), 'utf8');
let NEWB = ''; try { NEWB = readFileSync(new URL('./brain.js', import.meta.url), 'utf8'); } catch (_) {}
const out = { at: new Date().toISOString(), blocked: [], errs: [], logs: [] };
const br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
await ctx.route('**/*', async (r) => {
  const q = r.request(), u = q.url(), m = q.method();
  const write = /Firestore\/Write\/channel|:commit|:batchWrite|:runTransaction|:beginTransaction/.test(u) || (/firestore\.googleapis\.com/.test(u) && /PATCH|DELETE/.test(m)) || (/workers\.dev|ntfy|graph\.facebook|wa\.me/.test(u) && m !== 'GET') || /storage\.googleapis\.com.*upload|firebasestorage.*o\?/.test(u) && m !== 'GET';
  if (write) { out.blocked.push(m + ' ' + u.split('?')[0].slice(0, 120)); return r.abort(); }
  if (q.resourceType() === 'document' && u.startsWith(URL0.split('?')[0]) && m === 'GET') {
    const resp = await r.fetch(); let h = await resp.text();
    const i0 = h.indexOf('/*BRAIN1'), i = h.indexOf('/*BRAIN1-END*/'); if (i > 0) h = h.slice(0, NEWB ? i0 : i) + (NEWB ? NEWB : '') + HOOK + h.slice(i); else out.errs.push('no BRAIN1-END marker'); out.newBrain = !!NEWB;
    return r.fulfill({ response: resp, body: h, headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } });
  }
  return r.continue();
});
await ctx.addInitScript(() => { try { localStorage.setItem('mc2trust', '1'); sessionStorage.setItem('mc2ok', '1'); } catch (_) {} });
const p = await ctx.newPage();
p.on('pageerror', (e) => out.errs.push(String(e).slice(0, 300)));
p.on('console', (m) => { if (m.type() === 'error' && out.logs.length < 40) out.logs.push(m.text().slice(0, 200)); });
const t0 = Date.now();
await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForFunction(() => window.firebase && firebase.apps && firebase.apps.length > 0, null, { timeout: 60000 }); await p.waitForTimeout(2000);
await p.evaluate((t) => firebase.auth().signInWithCustomToken(t), tok);
try { await p.waitForFunction(() => window.__probe && window.__probe.ready(), null, { timeout: 120000, polling: 1000 }); }
catch (e) { const st = await p.evaluate(() => ({ hook: !!window.__probe, brain: !!window.__brain, user: !!(firebase.auth().currentUser), url: location.href.split('?')[0], title: document.title, bodyLen: document.body.innerText.length, firstWords: document.body.innerText.slice(0, 160).replace(/[0-9]/g, '#') })).catch((x) => String(x));
  console.log('STATE', JSON.stringify(st)); console.log('ERRS', JSON.stringify(out.errs.slice(0, 8))); console.log('LOGS', JSON.stringify(out.logs.slice(0, 8))); console.log('BLOCKED', JSON.stringify(out.blocked.slice(0, 15))); process.exit(1); }
out.loadMs = Date.now() - t0;
await p.waitForTimeout(8000);
out.data = await p.evaluate(() => window.__probe.data());
out.brain = await p.evaluate(() => window.__probe.brain());
out.answers = [];
for (const q of QS) out.answers.push(await p.evaluate((q) => window.__probe.ask(q), q));
out.shots = {};
const shot = async (name, w, h0) => { await p.setViewportSize({ width: w, height: h0 }); await p.waitForTimeout(800);
  const H = await p.evaluate(() => { const b = document.getElementById('brain'); return b ? Math.min(7000, b.scrollHeight) : 1000; });
  await p.setViewportSize({ width: w, height: H }); await p.waitForTimeout(1500); out.shots[name] = (await p.screenshot({ type: 'jpeg', quality: 72 })).toString('base64'); };
await p.evaluate(() => window.__brain.open()); await p.waitForTimeout(2500);
await p.evaluate(() => window.__brain.ask('أنا كسبان كام في ديسمبر؟')); await p.waitForTimeout(1500);
await shot('pc', 1440, 1000);
await p.evaluate(() => { const x = document.querySelector('#brain [data-brd]'); x && x.click(); }); await p.waitForTimeout(900);
await p.setViewportSize({ width: 1440, height: 1000 }); await p.waitForTimeout(600); out.shots.pcDrill = (await p.screenshot({ type: 'jpeg', quality: 72 })).toString('base64');
await p.evaluate(() => { const x = document.querySelector('#brain [data-br=drx]'); x && x.click(); });
await shot('iphone', 390, 844);
await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { const b = document.getElementById('brain'); b.scrollTop = 0; }); await p.waitForTimeout(500); out.shots.iphoneTop = (await p.screenshot({ type: 'jpeg', quality: 75 })).toString('base64');
await p.setViewportSize({ width: 1440, height: 1000 });
await p.evaluate(() => { const b = document.getElementById('brain'); b && b.remove(); window.__brain && (window.__brain.close = 1); });
// speed: CPU slowed 6x (old office PC), open the brain, watch long tasks for 30 s
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
out.perf = await p.evaluate(async () => {
  const L = []; const po = new PerformanceObserver((l) => l.getEntries().forEach((e) => L.push([Math.round(e.startTime), Math.round(e.duration)]))); po.observe({ type: 'longtask', buffered: false });
  const t = performance.now(); window.__brain.open(); const openMs = performance.now() - t;
  const fr = []; let last = performance.now(), n = 0; await new Promise((res) => { const f = () => { const x = performance.now(); fr.push(x - last); last = x; if (++n < 3000 && x - t < 30000) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  po.disconnect(); fr.sort((a, b) => a - b);
  return { openMs: Math.round(openMs), longTasks: L.length, longest: L.sort((a, b) => b[1] - a[1]).slice(0, 10), blockedMsTotal: L.reduce((a, x) => a + x[1], 0), frames: fr.length, fps: Math.round(fr.length / 30), p50: Math.round(fr[fr.length >> 1]), p95: Math.round(fr[Math.floor(fr.length * 0.95)]) };
});
out.fnTimes = await p.evaluate(() => window.__probe.times());
await br.close();
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log('BEGIN-PROBE'); console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')); console.log('END-PROBE');
console.log('summary: load', out.loadMs, 'ms, errors', out.errs.length, 'blocked writes', out.blocked.length, 'open', out.perf && out.perf.openMs, 'ms');
