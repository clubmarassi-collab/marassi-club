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
// fake mic: a 1.2 s tone then 3 s of silence (looped by Chrome) so the brain's recorder hears speech and then stops by itself
{ const R = 16000, n1 = Math.round(R * 1.2), n = n1 + R * 3, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n1; i++) b.writeInt16LE(Math.round(Math.sin(i * 2 * Math.PI * 220 / R) * 9000 * (1 + 0.5 * Math.sin(i / 900))), 44 + i * 2); (await import('node:fs')).writeFileSync('/tmp/voice.wav', b); }
const br = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=/tmp/voice.wav', '--autoplay-policy=no-user-gesture-required'] });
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
// Google (Gemini) is MOCKED in this test: no real key exists yet. It checks the brain's side end to end (key check, streaming answer with
// clickable sources, voice → text, voice reply, competitor search) and that no phone number / national ID is ever sent.
out.gem = { calls: [], leaks: [] };
await ctx.route('https://generativelanguage.googleapis.com/**', async (r) => {
  const q = r.request(), u = q.url(), body = q.postData() || '';
  const leak = (body.match(/(?<!\d)01[0125]\d{8}(?!\d)|(?<!\d)[23]\d{13}(?!\d)/g) || []); if (leak.length) out.gem.leaks.push(...leak.slice(0, 5).map((x) => x.slice(0, 3) + '…'));
  const kind = /\/models\?/.test(u) ? 'models' : /inlineData/.test(body) ? 'hear' : /google_search/.test(body) ? 'search' : /AUDIO/.test(body) ? 'tts' : 'ask';
  out.gem.calls.push({ kind, model: (u.match(/models\/([^:?]+)/) || [])[1] || '', bytes: body.length, wav: kind == 'hear' ? (() => { try { const j = JSON.parse(body); const d = Buffer.from(j.contents[0].parts[0].inlineData.data, 'base64'); return { riff: d.slice(0, 4).toString(), rate: d.readUInt32LE(24), secs: +((d.length - 44) / 32000).toFixed(2) }; } catch (e) { return String(e); } })() : undefined, ctxHasTable: /جدول الأرقام/.test(body), ctxHasBookings: /MC-\d{4}/.test(body) });
  const sse = (t) => r.fulfill({ status: 200, contentType: 'text/event-stream', body: t.match(/.{1,40}/gs).map((x) => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: x }] } }] }) + '\r\n\r\n').join('') });
  if (kind == 'models') return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ models: ['gemini-2.5-flash', 'gemini-3.6-flash', 'gemini-3.1-flash-lite', 'gemini-3.6-flash-tts'].map((n) => ({ name: 'models/' + n, supportedGenerationMethods: ['generateContent'] })) }) });
  if (kind == 'hear') return sse('أنا كسبان كام في ديسمبر؟');
  if (kind == 'search') return sse('قاعة الفيروز | 45000 | للفرح | 2026 | https://example.com/x\nمتوسط السوق 45000');
  if (kind == 'tts') { const pcm = Buffer.alloc(24000); return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data: pcm.toString('base64') } }] } }] }) }); }
  return sse('**صافي ديسمبر** [[F:m202612net]] من [[F:m202612n]] فرح. أكبر متأخر [[MC-0018]].\n• حصّل المتأخر [[F:overdue]]\n[[ACT:exp:500:كهربا]]');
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
// ===== full test of every control on the real data (CPU x4 like an old office PC) =====
const cdp0 = await ctx.newCDPSession(p); await cdp0.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => window.__brain.open()); await p.waitForTimeout(2500);
out.ft = await p.evaluate(async () => {
  const R = { drills: [], asks: [], buttons: [], errors: [] }, wait = (ms) => new Promise((r) => setTimeout(r, ms)), B0 = document.getElementById('brain');
  const lastA = () => { const L = document.querySelectorAll('#bzlog .nx-a'); return L.length ? L[L.length - 1] : null; };
  const askDone = async (max) => { const t = performance.now(); while (performance.now() - t < max) { const a = lastA(); if (a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur')) return Math.round(performance.now() - t); await wait(100); } return -1; };
  // 1) every number/tile/strategy/chart/row that opens a source
  const seen = new Set();
  for (const el of [...document.querySelectorAll('#brain [data-brd]')]) { const id = el.dataset.brd; if (seen.has(id)) continue; seen.add(id);
    const t = performance.now(); el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true })); await wait(30);
    const d = document.getElementById('nxdr'), ok = d && d.classList.contains('on'), rows = d ? [...d.querySelectorAll('.rw')] : [];
    const nums = rows.filter((x) => !x.classList.contains('h') && !x.classList.contains('sub')).map((x) => { const n = x.querySelector('.n'); return n ? +n.textContent.replace(/[^\d-]/g, '') : null; }).filter((x) => x !== null);
    R.drills.push({ id, label: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90), open: !!ok, title: d ? (d.querySelector('h3') || {}).textContent : '', rows: rows.length, sum: nums.reduce((a, x) => a + x, 0), links: rows.filter((x) => x.dataset.brop).length, screen: !!(d && d.querySelector('[data-brgoto]')), ms: Math.round(performance.now() - t) });
    const x = document.querySelector('#brain [data-br=drx]'); x && x.click(); await wait(10); }
  // 2) every suggestion / «فكّر معايا» / occupancy-day question WITHOUT a key (system's quick answers)
  const qs = [...new Set([...document.querySelectorAll('#brain [data-brq]')].map((e) => e.dataset.brq))];
  for (const q of qs.slice(0, 40)) { const t = performance.now(); await window.__brain.ask(q); const a = lastA(); R.asks.push({ q, mode: 'quick', ms: Math.round(performance.now() - t), len: a ? a.textContent.length : 0, text: a ? a.textContent.replace(/\s+/g, ' ').slice(0, 260) : '' }); }
  // 3) buttons
  const btn = async (name, fn) => { const t = performance.now(); try { const r = await fn(); R.buttons.push({ name, ok: r !== false, ms: Math.round(performance.now() - t), note: typeof r == 'string' ? r : '' }); } catch (e) { R.buttons.push({ name, ok: false, note: String(e).slice(0, 120) }); } };
  await btn('open booking from the brain', async () => { const e = document.querySelector('#brain [data-brop]'); if (!e) return 'none'; e.click(); await wait(900); const open = !!document.querySelector('#modal:not([hidden]), .modal, [role=dialog]:not(#brain)'); const closed = !document.getElementById('brain'); window.__brain.open(); await wait(800); return (closed && open) ? 'brain closed, booking window opened' : 'closed=' + closed + ' modal=' + open; });
  await btn('open a screen from a source', async () => { const e = document.querySelector('#brain [data-brd]'); e.click(); await wait(50); const g = document.querySelector('#brain [data-brgoto]'); const r0 = g.dataset.brgoto; g.click(); await wait(600); const ok = location.hash.slice(1) == r0; window.__brain.open(); await wait(800); return ok ? 'went to #' + r0 : 'hash=' + location.hash; });
  await btn('mic without key (desktop browser speech)', async () => { const m = document.querySelector('#brain [data-br=call]'); m.click(); await wait(2500); const st = document.getElementById('nxcore').className; m.click(); await wait(300); return 'core=' + st; });
  await btn('search competitors without key', async () => { document.querySelector('#brain [data-br=research]').click(); await wait(1200); return (document.querySelector('#brain .nx-note') || {}).textContent; });
  await btn('competitor manual form present', async () => !!document.querySelector('#brm input[name=n]'));
  // 4) key → Gemini path (Google mocked)
  await btn('paste key and activate', async () => { const f = document.getElementById('brk'); f.querySelector('input').value = 'TESTKEY_0123456789abcdefghijklmn'; f.requestSubmit(); await wait(2500); return (document.querySelector('#brain .nx-chip:nth-of-type(2)') || {}).textContent + ' · model=' + window.__brain.AI.m + ' · tts=' + window.__brain.AI.tts; });
  await btn('ask with key: streamed answer with clickable sources', async () => { await window.__brain.ask('أنا كسبان كام في ديسمبر؟'); await askDone(8000); const a = lastA(); return 'refs=' + a.querySelectorAll('.nx-ref').length + ' bookings=' + a.querySelectorAll('.nx-ref.bk').length + ' actions=' + a.querySelectorAll('[data-brgo]').length + ' · ' + a.textContent.replace(/\s+/g, ' ').slice(0, 120); });
  await btn('click a number inside the answer', async () => { const e = lastA().querySelector('.nx-ref[data-brd]'); e.click(); await wait(50); const d = document.getElementById('nxdr'); const ok = d.classList.contains('on'); document.querySelector('#brain [data-br=drx]').click(); return ok ? 'opened: ' + d.querySelector('h3').textContent : 'not opened'; });
  await btn('action button opens the expense window (nothing saved)', async () => { const e = lastA().querySelector('[data-brgo]'); e.click(); await wait(1500); const f = document.querySelector('#expf'); const v = f ? (f.elements.a || {}).value : ''; try { if (typeof closeModal == 'function') closeModal(); } catch (_) {} document.querySelectorAll('.modal .x, [data-act=close]').forEach((x) => { try { x.click(); } catch (_) {} }); window.__brain.open(); await wait(800); return f ? 'expense window open, amount ' + v : 'no window'; });
  await btn('mic with key: records, Gemini writes the words, asks, speaks', async () => { const n0 = document.querySelectorAll('#bzlog .nx-q').length; document.querySelector('#brain [data-br=call]').click(); const t = performance.now(); while (performance.now() - t < 20000) { if (document.querySelectorAll('#bzlog .nx-q').length > n0) break; await wait(200); } const q = [...document.querySelectorAll('#bzlog .nx-q')].pop(); await askDone(8000); await wait(2500); const m = document.querySelector('#brain [data-br=call]'); if (m && m.classList.contains('on')) m.click(); return q && document.querySelectorAll('#bzlog .nx-q').length > n0 ? 'heard: ' + q.textContent : 'nothing heard'; });
  await btn('search competitors with key', async () => { document.querySelector('#brain [data-br=research]').click(); await wait(2500); return [...document.querySelectorAll('#brain [data-brsv]')].length + ' price(s) found, each with save'; });
  await btn('close with ✕ and Esc', async () => { document.querySelector('#brain [data-br=x]').click(); await wait(300); const a = !document.getElementById('brain'); window.__brain.open(); await wait(600); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); await wait(300); return a && !document.getElementById('brain') ? 'ok' : 'x=' + a; });
  return R;
});
await cdp0.send('Emulation.setCPUThrottlingRate', { rate: 1 });
await p.evaluate(() => { try { localStorage.removeItem('mc2brk'); window.__brain.AI.k = ''; } catch (_) {} });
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
