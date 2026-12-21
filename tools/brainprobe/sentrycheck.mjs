// Check the error reporter on the live page in iPhone WebKit and Chrome: page opens, test errors reach Sentry, nothing personal inside. No sign-in, nothing saved.
import { chromium, webkit, devices } from 'playwright';
import { readFileSync } from 'node:fs';
const URL0 = 'https://marassi-app.web.app/', SN = readFileSync(new URL('./sentry.html', import.meta.url), 'utf8').trim();
for (const [name, bt, opt] of [['iphone', webkit, devices['iPhone 13']], ['pc', chromium, { viewport: { width: 1440, height: 1000 } }]]) {
  const br = await bt.launch(); const ctx = await br.newContext({ ...opt, serviceWorkers: 'block' }); const sent = [];
  await ctx.route('**/*', async (r) => { const q = r.request(), u = q.url();
    if (/firestore\.googleapis\.com/.test(u) && q.method() !== 'GET' && /Write|commit/.test(u)) return r.abort();
    if (q.resourceType() === 'document' && u.startsWith(URL0)) { const resp = await r.fetch(); let h = await resp.text(); h = h.replace('<head>', '<head>' + SN); return r.fulfill({ response: resp, body: h, headers: { ...resp.headers(), 'content-type': 'text/html; charset=utf-8' } }); }
    if (/ingest\.de\.sentry\.io/.test(u)) { const b = q.postData() || ''; sent.push({ bad: /[\u0600-\u06FF]{2,}|01012345678|29901011234567/.test(b), bytes: b.length, type: (b.match(/"type":"([^"]+)","value"/) || [])[1], value: (b.match(/"value":"([^"]{0,80})/) || [])[1], screen: (b.match(/"screen":"([^"]*)"/) || [])[1], device: (b.match(/"device":"([^"]*)"/) || [])[1] }); }
    return r.continue(); });
  const p = await ctx.newPage(); const t = Date.now(); await p.goto(URL0, { waitUntil: 'load', timeout: 60000 }); const loadMs = Date.now() - t;
  await p.waitForTimeout(1500);
  await p.evaluate(() => { for (let i = 0; i < 6; i++) setTimeout(() => { throw new Error('probe-test ' + i + ' حجز أحمد علي 01012345678 رقم 29901011234567') }, 50 * i); setTimeout(() => Promise.reject(new TypeError('probe-test promise أحمد')), 400); });
  await p.waitForTimeout(4000);
  console.log(name, JSON.stringify({ loadMs, reporter: await p.evaluate(() => typeof window.__report), sent }));
  await br.close();
}
