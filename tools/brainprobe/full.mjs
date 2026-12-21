// READ-ONLY full real test of the brain on live data with the owner's real key (the key never leaves the page and is never printed).
// iPhone (WebKit, touch) + PC (Chrome). Every database write is blocked. Output encrypted (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { chromium, webkit, devices } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const tok = await getAuth().createCustomToken((await getAuth().getUserByEmail('clubmarassi@gmail.com')).uid);
const URL0 = 'https://marassi-app.web.app/', NEWB = readFileSync(new URL('./brain.js', import.meta.url), 'utf8');
const out = { at: new Date().toISOString(), runs: {} };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function session(name, bt, opt, launchArgs, fn) {
  const R = out.runs[name] = { errs: [], blocked: 0, gem: [], steps: {} };
  const br = await bt.launch({ args: launchArgs || [] });
  const ctx = await br.newContext({ ...opt, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block', permissions: bt === chromium ? ['microphone'] : [] });
  await ctx.route('**/*', async (r) => {
    const q = r.request(), u = q.url(), m = q.method();
    if (/generativelanguage\.googleapis\.com/.test(u)) { const pb = q.postData() || ''; if (/tts/.test(u)) { try { R.ttsText = (R.ttsText || []).concat([JSON.parse(pb).contents[0].parts[0].text.slice(0, 400)]) } catch (_) {} } if (pb) { R.priv = R.priv || { phone: 0, id: 0, n: 0 }; R.priv.n++; if (/(^|\D)01[0125]\d{8}(?!\d)/.test(pb)) R.priv.phone++; if (/(^|\D)[23]\d{13}(?!\d)/.test(pb)) R.priv.id++; } return r.continue(); }
    const write = /Firestore\/Write\/channel|:commit|:batchWrite|:runTransaction|:beginTransaction/.test(u) || (/firestore\.googleapis\.com/.test(u) && /PATCH|DELETE/.test(m)) || (/workers\.dev|ntfy/.test(u) && m !== 'GET');
    if (write) { R.blocked++; return r.abort(); }
    if (q.resourceType() === 'document' && u.startsWith(URL0) && m === 'GET') { const resp = await r.fetch(); let h = await resp.text(); const a = h.indexOf('/*BRAIN1'), b = h.indexOf('/*BRAIN1-END*/'); if (a > 0 && b > a) h = h.slice(0, a) + NEWB + h.slice(b); return r.fulfill({ response: resp, body: h, headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } }); }
    return r.continue();
  });
  await ctx.addInitScript(() => { try { localStorage.setItem('mc2trust', '1'); sessionStorage.setItem('mc2ok', '1'); } catch (_) {} });
  const p = await ctx.newPage(); p.on('pageerror', (e) => R.errs.push(String(e).slice(0, 200)));
  const T0 = {}, gp = (u) => u.split('?')[0].replace(/.*\/models\//, '');
  p.on('request', (q) => { if (/generativelanguage/.test(q.url())) T0[q.url() + (q.postData() || '').length] = Date.now(); });
  p.on('response', async (r) => { const q = r.request(); if (!/generativelanguage/.test(q.url())) return; const g = { path: gp(q.url()), st: r.status(), headMs: Date.now() - (T0[q.url() + (q.postData() || '').length] || Date.now()) }; R.gem.push(g); if (r.status() >= 300) { try { g.body = (await r.text()).slice(0, 160) } catch (_) {} } });
  p.on('requestfailed', (q) => { if (/generativelanguage/.test(q.url())) R.gem.push({ path: gp(q.url()), failed: (q.failure() || {}).errorText }); });
  const step = async (k, f) => { const t = Date.now(); try { R.steps[k] = { ok: true, ...(await f()) || {} } } catch (e) { R.steps[k] = { ok: false, err: String(e).slice(0, 240) } } R.steps[k].ms = Date.now() - t; };
  const tap = async (sel) => { const el = await p.$(sel); if (!el) throw new Error('missing ' + sel); await el.evaluate((e) => e.scrollIntoView({ block: 'center' })).catch(() => {}); await p.waitForTimeout(150); if (opt.hasTouch) await el.tap({ force: true }); else await el.click({ force: true }); };
  try {
    await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await p.waitForFunction(() => window.firebase && firebase.apps && firebase.apps.length > 0, null, { timeout: 60000 }); await p.waitForTimeout(1500);
    await p.evaluate((t) => firebase.auth().signInWithCustomToken(t), tok);
    await p.waitForFunction(() => !!document.getElementById('brainbtn'), null, { timeout: 120000, polling: 1000 }); await p.waitForTimeout(4000);
    await fn(p, R, step, tap);
  } catch (e) { R.fatal = String(e).slice(0, 300); }
  await br.close();
}
const moving = (p, sel) => p.evaluate(async (sel) => { const el = document.querySelector(sel); if (!el) return 'missing'; const A = (el.getAnimations ? el.getAnimations() : []); if (!A.length) return 'no-animation'; const t1 = A.map((a) => +a.currentTime || 0); await new Promise((r) => setTimeout(r, 700)); const t2 = A.map((a) => +a.currentTime || 0); return A.some((a, i) => a.playState === 'running' && t2[i] > t1[i]); }, sel);
const shot = async (p) => (await p.screenshot({ type: 'jpeg', quality: 65 })).toString('base64');
async function common(p, R, step, tap, name) {
  await step('buttonMoves', async () => ({ ring: await moving(p, '#brainbtn .r'), orbit: await moving(p, '#brainbtn .o') }));
  await step('dragButton', async () => { const r = await (await p.$('#brainbtn')).boundingBox();
    if (name == 'iphone') await p.evaluate(([x, y]) => { const b = document.getElementById('brainbtn'); const ev = (t, cx, cy) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: cx, clientY: cy, button: 0 })); ev('pointerdown', x, y); for (let i = 1; i <= 8; i++) ev('pointermove', x + i * 11, y - i * 25); ev('pointerup', x + 88, y - 200); b.click(); }, [r.x + 30, r.y + 30]);
    else { await p.mouse.move(r.x + 30, r.y + 30); await p.mouse.down(); await p.mouse.move(r.x + 120, r.y - 200, { steps: 8 }); await p.mouse.up(); }
    await p.waitForTimeout(500); const r2 = await (await p.$('#brainbtn')).boundingBox(); return { moved: Math.round(Math.hypot(r2.x - r.x, r2.y - r.y)), openedByDrag: await p.evaluate(() => !!document.getElementById('brain')), saved: await p.evaluate(() => !!localStorage.getItem('mcBrainPos')) }; });
  await step('openBrain', async () => { await tap('#brainbtn'); await p.waitForSelector('#brain .nx-hero', { timeout: 15000 }); await p.waitForTimeout(1800); const box = await (await p.$('#nxcore')).boundingBox(); R.shotTop = await shot(p); return { reduceMotion: await p.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), pageAnimations: await p.evaluate(() => document.getAnimations ? document.getAnimations().length : -1), coreSize: Math.round(box.width), keyOn: await p.evaluate(() => !!window.__brain.AI.k), lite: await p.evaluate(() => document.getElementById('brain').classList.contains('lite')) }; });
  await step('coreMoves', async () => { const o = {}; for (const s of ['.r1', '.r2', '.hu', '.o1', '.o2', '.tk', '.orb']) o[s] = await moving(p, '#nxcore ' + s); return o; });
  await step('micMoves', async () => ({ ring: await moving(p, '#brain .nx-mic .mq-r') }));
  await step('kpisAndCount', async () => p.evaluate(() => ({ n: document.querySelectorAll('#brain .nx-kpi').length, values: [...document.querySelectorAll('#brain .nx-kpi b')].map((b) => b.textContent).slice(0, 6) })));
  await step('kpiOpensSource', async () => { await tap('#brain .nx-kpi'); await p.waitForTimeout(600); const r = await p.evaluate(() => { const d = document.getElementById('nxdr'); return { open: d.classList.contains('on'), rows: d.querySelectorAll('.rw').length, title: (d.querySelector('h3,.nx-h,b') || {}).textContent } }); await p.evaluate(() => { const x = document.querySelector('#nxdr [data-br=drx],#nxdr .x,#nxdr button'); document.getElementById('nxdr').classList.remove('on') }); return r; });
  await step('plChart', async () => { await p.evaluate(() => document.querySelector('#brain .nx-pl').scrollIntoView({ block: 'center' })); await p.waitForTimeout(350); const mid = await p.evaluate(() => { const c = document.querySelector('#brain .nx-pl'); const g = c.querySelector('.gb'); return { inView: c.classList.contains('nx-in'), anim: g ? getComputedStyle(g).animationName : 'none', bars: c.querySelectorAll('.gb,.gn').length, months: c.querySelectorAll('g[data-brd]').length } }); R.shotChart = await shot(p); await p.waitForTimeout(1500); const shine = await moving(p, '#brain .nx-pl .shine'); await tap('#brain .nx-pl g[data-brd]').catch(() => {}); await p.waitForTimeout(600); let via = 'tap'; if (!(await p.evaluate(() => document.getElementById('nxdr').classList.contains('on')))) { via = 'click-fallback'; await p.evaluate(() => document.querySelector('#brain .nx-pl g[data-brd]').dispatchEvent(new MouseEvent('click', { bubbles: true }))); await p.waitForTimeout(500); } const dr = await p.evaluate(() => ({ open: document.getElementById('nxdr').classList.contains('on'), rows: document.querySelectorAll('#nxdr .rw').length })); await p.evaluate(() => document.getElementById('nxdr').classList.remove('on')); return { ...mid, shine, monthOpens: { ...dr, via } }; });
  await step('occMap', async () => { await p.evaluate(() => document.querySelector('#brain .nx-occ').scrollIntoView({ block: 'center' })); await p.waitForTimeout(700); return p.evaluate(() => { const o = document.querySelector('#brain .nx-occ'); return { cells: o.querySelectorAll('.nx-days i').length, booked: o.querySelectorAll('.nx-days i.bk').length, freeWeekend: o.querySelectorAll('.nx-days i.we').length, inView: !!o.closest('.nx-in'), scan: getComputedStyle(o.querySelector('.scan'), '::after').animationName } }); });
  await step('radar', async () => { await p.evaluate(() => document.querySelector('#brain .nx-radar').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400); const r = await p.evaluate(() => ({ points: document.querySelectorAll('#brain .nx-radar .p').length, labels: document.querySelectorAll('#brain .nx-radar .p span').length })); r.sweep = await moving(p, '#brain .nx-radar .sw'); r.rings = await moving(p, '#brain .nx-radar .rg'); r.blips = await moving(p, '#brain .nx-radar .p'); R.shotRadar = await shot(p); return r; });
  await step('healthCard', async () => { await p.waitForTimeout(1500); return p.evaluate(() => { const c = [...document.querySelectorAll('#brain .nx-card')].find((x) => /صحة السيستم/.test(x.textContent)); if (!c) return { found: false }; c.scrollIntoView({ block: 'center' }); return { found: true, rows: [...c.querySelectorAll('.nx-row')].map((r) => r.textContent.replace(/\s+/g, ' ').trim()) } }); });
  R.shotHealth = await shot(p);
  await step('strategyRows', async () => p.evaluate(() => ({ items: document.querySelectorAll('#brain .nx-st').length, buttons: document.querySelectorAll('#brain .nx-st [data-brd],#brain .nx-st [data-brq]').length })));
  await step('realQuestion', async () => { await p.evaluate(() => document.querySelector('#brf').scrollIntoView({ block: 'center' })); await p.fill('#brf input[name=q]', 'لو رفعت سعر الخميس 10% في يناير أكسب كام زيادة؟ وإيه أهم خطوة النهارده؟'); const t = Date.now(); await tap('#brf .nx-send');
    await p.waitForFunction(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur') && a.textContent.trim().length > 20; }, null, { timeout: 90000, polling: 300 });
    const a = await p.evaluate(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return { text: a.textContent.replace(/\s+/g, ' ').slice(0, 700), refs: a.querySelectorAll('.nx-ref').length, raw: /\[\[/.test(a.textContent), note: !!a.querySelector('.nx-note') } }); R.shotAnswer = await shot(p); return { answerMs: Date.now() - t, ...a }; });
  await step('refOpens', async () => { const has = await p.$('#bzlog .nx-ref:not(.bk)'); if (!has) return { skipped: 'no number chip in answer' }; await tap('#bzlog .nx-ref:not(.bk)'); await p.waitForTimeout(600); const r = await p.evaluate(() => ({ open: document.getElementById('nxdr').classList.contains('on'), rows: document.querySelectorAll('#nxdr .rw').length })); await p.evaluate(() => document.getElementById('nxdr').classList.remove('on')); return r; });
  await step('suggestion', async () => { const t = Date.now(); const n0 = await p.evaluate(() => document.querySelectorAll('#bzlog .nx-q').length); await tap('#brain .nx-sugg button'); await p.waitForTimeout(1500); let via = 'tap'; if (await p.evaluate((n0) => document.querySelectorAll('#bzlog .nx-q').length === n0, n0)) { via = 'click-fallback'; await p.evaluate(() => document.querySelector('#brain .nx-sugg button').click()); } await p.waitForFunction(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return L.length >= 2 && a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur') && a.textContent.trim().length > 10; }, null, { timeout: 90000, polling: 300 }); return { via, ms: Date.now() - t, text: await p.evaluate(() => { const L = document.querySelectorAll('#bzlog .nx-a'); return L[L.length - 1].textContent.replace(/\s+/g, ' ').slice(0, 300) }) }; });
}
// iPhone
await session('iphone', webkit, devices['iPhone 13'], [], async (p, R, step, tap) => {
  await common(p, R, step, tap, 'iphone');
  await step('micInvalidStateLikeHisPhone', async () => { await p.evaluate(() => { try { localStorage.removeItem('mcMicPath') } catch (_) {} window.__gumCalls = 0; navigator.mediaDevices.getUserMedia = () => { window.__gumCalls++; return Promise.reject(new DOMException('Failed to start the audio device', 'InvalidStateError')); };
      // a stand-in for iPhone's own speech recognition: first session ends early with nothing (like iPhone cutting off), the next one hears the question in two parts with a pause
      window.__said = []; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t } }; const ss = { speaking: false, getVoices: () => [{ lang: 'ar-SA', name: 'Maged' }], speak: (u) => { window.__said.push(u.text); setTimeout(() => u.onend && u.onend(), 30) }, cancel() {}, addEventListener() {} }; try { Object.defineProperty(window, 'speechSynthesis', { value: ss, configurable: true }) } catch (_) { window.speechSynthesis = ss }
      window.__srStarts = 0; window.webkitSpeechRecognition = class { start() { const n = ++window.__srStarts, me = this; if (n === 1) { setTimeout(() => me.onend && me.onend(), 300); return; }
        const R = (t, fin) => { const r = [{ transcript: t }]; r.isFinal = fin; return r; };
        setTimeout(() => me.onresult && me.onresult({ resultIndex: 0, results: [R('مين أكتر عريس', true)] }), 300);
        setTimeout(() => me.onresult && me.onresult({ resultIndex: 1, results: [R('مين أكتر عريس', true), R('متأخر عليه فلوس', false)] }), 1200); }
        stop() { setTimeout(() => this.onend && this.onend(), 50) } abort() {} }; });
    await p.evaluate(() => document.querySelector('#brf').scrollIntoView({ block: 'center' })); const n0 = await p.evaluate(() => document.querySelectorAll('#bzlog .nx-q').length);
    await tap('#brain [data-br=call]'); await p.waitForTimeout(5000);
    const tA = Date.now(); await p.waitForFunction(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur') && (window.__said || []).length > 0; }, null, { timeout: 60000 }).catch(() => {});
    const spoken = await p.evaluate(() => ({ said: (window.__said || []).join(' | '), shown: (() => { const L = document.querySelectorAll('#bzlog .nx-a'); return L[L.length - 1].textContent.replace(/\s+/g, ' ').slice(0, 400) })() }));
    const r = await p.evaluate((n0) => ({ gumCalls: window.__gumCalls, srStarts: window.__srStarts, path: localStorage.getItem('mcMicPath'), asked: [...document.querySelectorAll('#bzlog .nx-q')].slice(n0).map((x) => x.textContent) }), n0);
    // second tap on the same phone goes straight to the phone recognition
    await p.waitForFunction(() => { const L = document.querySelectorAll('#bzlog .nx-a'); const a = L[L.length - 1]; return a && !a.querySelector('.nx-think') && !a.querySelector('.nx-cur'); }, null, { timeout: 60000 }).catch(() => {});
    await p.evaluate(() => { window.__gumCalls = 0; window.__srStarts = 1; }); await tap('#brain [data-br=call]'); await p.waitForTimeout(3500);
    r.secondTap = await p.evaluate(() => ({ gumCalls: window.__gumCalls, srStarts: window.__srStarts })); r.answerAfterSpeechMs = Date.now() - tA; r.said = spoken.said; r.shown = spoken.shown; r.gemOrder = R.gem.slice(-4).map((g) => (g.path || '').slice(0, 26) + ':' + (g.st || g.failed)); return r; });
  await step('homeAppNoRecognition', async () => { await p.evaluate(() => { localStorage.setItem('mcMicPath', 'sr'); window.webkitSpeechRecognition = class { start() { setTimeout(() => this.onerror && this.onerror({ error: 'service-not-allowed' }), 200) } stop() {} abort() {} }; });
    await tap('#brain [data-br=call]'); await p.waitForTimeout(900); const a = await p.evaluate(() => ({ path: localStorage.getItem('mcMicPath'), toast: [...document.querySelectorAll('#toasts *')].map((x) => x.textContent).join(' | ').slice(-160) }));
    await tap('#brain [data-br=call]'); await p.waitForTimeout(700); a.second = await p.evaluate(() => ({ focused: document.activeElement === document.querySelector('#brf input[name=q]'), hint: document.querySelector('#brf input[name=q]').placeholder })); return a; });
  await step('micBlockedLikeDenied', async () => { await p.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('denied', 'NotAllowedError')); }); await tap('#brain [data-br=call]'); await p.waitForTimeout(1200); return await p.evaluate(() => ({ toast: [...document.querySelectorAll('#toasts *')].map((x) => x.textContent).join(' | ').slice(-260) })); });
  await p.reload().catch(() => {}); await p.waitForTimeout(500);
  await step('micTap', async () => { try { await p.waitForFunction(() => !!document.getElementById('brainbtn'), null, { timeout: 60000 }); if (!(await p.$('#brain'))) { await tap('#brainbtn'); await p.waitForSelector('#brf', { timeout: 15000 }); } } catch (_) {} await p.evaluate(() => document.querySelector('#brf').scrollIntoView({ block: 'center' })); await tap('#brain [data-br=call]'); await p.waitForTimeout(600); const a = await p.evaluate(() => ({ ph: document.querySelector('#brf input[name=q]').placeholder, audioUnlocked: window.__brain.V.rc && window.__brain.V.rc.state })); await p.waitForTimeout(4000); a.after = await p.evaluate(() => [...document.querySelectorAll('#toasts *')].map((x) => x.textContent).join(' | ').slice(-160)); return a; });
});
// PC: first make a real spoken question with Google's voice (inside the page, key stays there), then feed it to the PC's fake microphone
let wavPath = null;
await session('pc', chromium, { viewport: { width: 1440, height: 1000 } }, ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'], async (p, R, step, tap) => {
  await common(p, R, step, tap, 'pc');
  await step('makeSpokenQuestion', async () => { const r = await p.evaluate(async () => { const AI = window.__brain.AI; const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + AI.tts + ':generateContent', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': AI.k }, body: JSON.stringify({ contents: [{ parts: [{ text: 'قول بصوت مصري واضح: مين أكتر عريس متأخر عليه فلوس؟' }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } } } } }) }); if (!res.ok) return { st: res.status }; const j = await res.json(); const d = (((j.candidates || [])[0] || {}).content || {}).parts.find((x) => x.inlineData); return { st: res.status, b64: d && d.inlineData.data, mt: d && d.inlineData.mimeType }; });
    if (!r.b64) return { st: r.st, audio: false };
    const pcm = Buffer.from(r.b64, 'base64'), rate = +((String(r.mt).match(/rate=(\d+)/) || [])[1]) || 24000, sil = (s) => Buffer.alloc(Math.round(rate * s) * 2);
    const body = Buffer.concat([sil(1.2), pcm, sil(4)]); const h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + body.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24); h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(body.length, 40);
    wavPath = '/tmp/q.wav'; writeFileSync(wavPath, Buffer.concat([h, body])); return { st: r.st, audio: true, seconds: +(pcm.length / 2 / rate).toFixed(1) }; });
});
if (wavPath && process.env.PCVOICE) await session('pcVoice', chromium, { viewport: { width: 1440, height: 1000 } }, ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-audio-capture=' + wavPath + '%noloop', '--autoplay-policy=no-user-gesture-required'], async (p, R, step, tap) => {
  await step('open', async () => { await tap('#brainbtn'); await p.waitForSelector('#brain .nx-hero', { timeout: 15000 }); await p.waitForTimeout(1500); return {}; });
  await step('voiceRoundTrip', async () => { const seen = new Set(); const t = Date.now(); await tap('#brain [data-br=call]');
    let q = '', a = '', talk = false; for (let i = 0; i < 120; i++) { await p.waitForTimeout(500); const s = await p.evaluate(() => ({ core: (document.getElementById('nxcore') || {}).className, q: [...document.querySelectorAll('#bzlog .nx-q')].map((x) => x.textContent).pop() || '', a: (() => { const L = document.querySelectorAll('#bzlog .nx-a'); const x = L[L.length - 1]; return x && !x.querySelector('.nx-think') && !x.querySelector('.nx-cur') ? x.textContent.replace(/\s+/g, ' ').slice(0, 300) : '' })(), lv: (document.querySelector('#brain .nx-mic') || { style: { getPropertyValue: () => '' } }).style.getPropertyValue('--lv') }));
      seen.add(String(s.core).replace('nx-core ', '')); if (s.lv && +s.lv > 0.2) seen.add('voice-level>0.2'); if (s.q) q = s.q; if (s.a) a = s.a; if (/talk/.test(s.core)) { talk = true; if (!R.shotTalk) R.shotTalk = await shot(p); } if (/listen/.test(s.core) && !R.shotListen) R.shotListen = await shot(p); if (talk && /listen|idle/.test(s.core) && a) break; }
    await tap('#brain [data-br=call]').catch(() => {}); return { heard: q, answer: a, statesSeen: [...seen], spokeBack: talk, ms: Date.now() - t }; });
});
for (const r of Object.values(out.runs)) r.gem = r.gem.slice(0, 30);
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log('BEGIN-PROBE'); console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')); console.log('END-PROBE');
for (const [n, r] of Object.entries(out.runs)) console.log(n, Object.entries(r.steps).map(([k, v]) => k + ':' + (v.ok ? 'ok' : 'FAIL')).join(' '), 'fatal', !!r.fatal);
