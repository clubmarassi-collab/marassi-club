// Cold-open check: opens the system like a brand-new device (no saved copy, no sign-in) on a desktop Chrome and on an iPhone (Safari engine),
// and checks the sign-in screen appears with no «X is not defined» / syntax crash (the kind that broke every save on Dec 18).
//   node coldopen.mjs <dir-with-index.html | https://url>   [--max-ms 20000]
// Writes a short table to $GITHUB_STEP_SUMMARY when it runs on GitHub. Exit 1 = do not ship.
import { chromium, webkit, devices } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, existsSync, appendFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execSync } from 'node:child_process';

const arg = process.argv[2] || '.';
const maxMs = +(process.argv[process.argv.indexOf('--max-ms') + 1] || 0) || 20000;
const SIGNIN = ['دخول الموظفين', 'دخول المالك'];
const BLOCKED = ['السيستم بيشتغل من برنامج Marassi Club بس'];
const FATAL = /is not defined|SyntaxError|Unexpected token|Unexpected end of input/;

async function serve(dir) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };
  const srv = createServer((q, r) => {
    let p = decodeURIComponent((q.url || '/').split('?')[0]); if (p === '/') p = '/index.html';
    const f = join(dir, p);
    if (!f.startsWith(dir) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); r.end(); return }
    r.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  return { url: 'http://127.0.0.1:' + srv.address().port + '/', close: () => srv.close() };
}

async function one(name, engine, ctxOpt, url, want = SIGNIN) {
  const br = await engine.launch();
  const ctx = await br.newContext({ ...ctxOpt, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e && e.message || e)));
  const t0 = Date.now();
  let ok = false, ms = 0, why = '';
  try {
    await page.goto(url + (url.includes('?') ? '&' : '?') + 'coldopen=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: maxMs });
    await page.waitForFunction(t => t.some(x => document.body && document.body.innerText.includes(x)), want, { timeout: maxMs, polling: 250 });
    ms = Date.now() - t0; ok = true;
  } catch (e) { ms = Date.now() - t0; why = (want === SIGNIN ? 'sign-in screen' : 'browser block page') + ' not shown within ' + maxMs + ' ms'; }
  const fatal = errs.filter(e => FATAL.test(e));
  if (fatal.length) { ok = false; why = 'crash: ' + fatal[0].slice(0, 160) }
  await br.close();
  return { name, ok, ms, why, errors: errs.length };
}

const isUrl = /^https?:\/\//.test(arg);
// 2026-12-23: a stalled browser download left the checker without a browser. That says nothing about the page, yet a good update was undone twice.
// Before shipping (a folder) no browser = stop. After shipping (the live address) the workflow has already matched the page to the build
// that this same check opened on both devices, so no browser = a warning and the page stays.
const noBrowser = async () => { for (const e of [chromium, webkit]) { try { await (await e.launch()).close() } catch (x) { return String(x && x.message || x).split('\n')[0].slice(0, 160) } } return '' };
let nb = await noBrowser();
if (nb && isUrl) { try { execSync('npx playwright install chromium webkit', { stdio: 'ignore', timeout: 150000 }) } catch (_) {} nb = await noBrowser() }
if (nb) { console.log((isUrl ? '::warning::' : '::error::') + 'the open check has no browser to run with: ' + nb); process.exit(isUrl ? 0 : 1) }
const s = isUrl ? null : await serve(arg);
const url = isUrl ? arg : s.url;
const res = [];
// BRWBLOCK1 (23/12): office PCs open the system only from the Marassi Club program (Electron); a Windows browser gets the block page.
res.push(await one('PC program (Marassi Club)', chromium, { ...devices['Desktop Chrome'], userAgent: devices['Desktop Chrome'].userAgent + ' marassi-club/1.0.300 Electron/33.2.1', locale: 'ar-EG' }, url));
res.push(await one('PC browser (blocked)', chromium, { ...devices['Desktop Chrome'], locale: 'ar-EG' }, url, BLOCKED));
res.push(await one('iPhone (Safari)', webkit, { ...devices['iPhone 13'], locale: 'ar-EG' }, url));
s && s.close();
for (const r of res) console.log((r.ok ? 'OK  ' : 'FAIL') + ' ' + r.name + ' ' + r.ms + ' ms' + (r.why ? ' — ' + r.why : '') + (r.errors ? ' (page errors: ' + r.errors + ')' : ''));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY,
  '### فتح أول مرة (' + (isUrl ? 'الموقع الحي' : 'قبل النشر') + ')\n\n| الجهاز | النتيجة | الوقت |\n|---|---|---|\n' +
  res.map(r => '| ' + r.name + ' | ' + (r.ok ? '✅' : '❌ ' + r.why) + ' | ' + (r.ms / 1000).toFixed(1) + ' ث |').join('\n') + '\n\n');
process.exit(res.every(r => r.ok) ? 0 : 1);
