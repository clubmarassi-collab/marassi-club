// STEADY1: a redraw never lands between his press and its release; opened parts stay open; the menu is written only when it changed; «مراجعة الفلوس» is worked out once per change
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'), at = (a, b) => { const i = HTML.indexOf(a); assert.ok(i > 0, a); return HTML.slice(i, HTML.indexOf(b, i)) };
test('a redraw asked for while the mouse is down, or while he scrolls, waits and then happens once', () => {
  let now = 1e6, tms = [], L = {}, n = 0; const D = { now: () => now };
  const f = new Function('Date', 'addEventListener', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'paintShell', 'renderView', 'openBooking', 'S', 'isEn', '$', 'apprScan', 'var rT=0,apprT=0;' + at('function refresh(){', '\n/* the menu and the bar') + ';' + at('addEventListener(\'pointerdown\',()=>{UIH', '\n/* a part he') + ';return {refresh,uiBusy}');
  const api = f(D, (k, h) => (L[k] = L[k] || []).push(h), (h, ms) => { tms.push({ h, at: now + (ms || 0) }); return tms.length }, i => { if (tms[i - 1]) tms[i - 1].h = null }, h => { h(); return 0 }, () => {}, () => {}, () => { n++ }, () => {}, {}, () => false, () => null, () => {});
  const run = ms => { const e = now + ms; for (;;) { const t = tms.filter(x => x.h && x.at <= e).sort((a, b) => a.at - b.at)[0]; if (!t) break; now = Math.max(now, t.at); const h = t.h; t.h = null; h() } now = e }, ev = (k, o = {}) => (L[k] || []).forEach(h => h(o));
  api.refresh(); assert.equal(n, 1, 'nobody is pressing: at once');
  ev('pointerdown'); api.refresh(); api.refresh(); run(300); assert.equal(n, 1, 'finger down: nothing is redrawn'); ev('pointerup', { pointerType: 'mouse' }); ev('click'); run(200); assert.equal(n, 2, 'released: once');
  ev('wheel'); api.refresh(); run(100); ev('wheel'); run(100); assert.equal(n, 2, 'scrolling'); run(500); assert.equal(n, 3);
  ev('pointerdown'); api.refresh(); run(2700); assert.equal(n, 4, 'never held for more than 2.5 s');
});
test('the menu is not written again when nothing in it changed; the bell drawn by itself makes the bar be written again', () => {
  const sh = at('function paintShell(){', '/* shared bits */'); for (const q of ['#brand', '#nav', '#sfoot', '#top', '.side .quick']) { assert.ok(sh.includes(`shPut('${q}',`), q); assert.ok(!sh.includes(`$('${q}').innerHTML=`), q) }
  let w = 0; const e = { childNodes: [1], set innerHTML(v) { w++ } }, put = new Function('$', 'isEn', at('const shPut=', '\n') + ';return shPut')(() => e, () => false); put('#nav', 'a'); put('#nav', 'a'); assert.equal(w, 1); put('#nav', 'b'); assert.equal(w, 2);
  assert.match(HTML, /b\.outerHTML=bellBtn\(\);\$\('#top'\)\._h=''/);
});
test('parts he opened or closed by hand keep their state, by section and title without its numbers', () => {
  const v = at('function renderView(soft)', '\n/* files */'); assert.match(v, /dtKeys\(v\)\.filter\(x=>x\[1\]\._u!=null\)/); assert.match(v, /d\.open=!!d\._u/); assert.match(at('const dtKeys=', '\n'), /replace\(\/\[\\d٠-٩\.,٬\]\+\/g,''\)/);
});
test('«مراجعة الفلوس»: same rows, worked out again only when something behind them changed; long lists are laid out only where he looks', () => {
  const m = at('function mrRows(days){', 'function mrRows0('); for (const k of ['DVER', 'B,', 'S.logs', 'NTF', 'CLS', 'CUS', 'EXG', 'HOME', 'SUP', 'OTH', 'LOC', 'CFG', 'MR.aud', '6e4']) assert.ok(m.includes(k), k);
  assert.match(at('function refresh(){', '\n'), /DVER\+\+/); assert.match(HTML, /\.mrr\{content-visibility:auto/);
});
test('nothing else writes inside the menu, the bar or their foot, so «unchanged» is never a stale state; the owner lock draws at once', () => {
  const own = HTML.slice(HTML.indexOf('/*JV1-END*/') < 0 ? 0 : 0); const W = own.match(/(?:getElementById\('(?:nav|sfoot|brand)'\)|\$\('#(?:nav|sfoot|brand)[^']*'\)|querySelector(?:All)?\('(?:#nav|#sfoot|#brand|\.sync)[^']*'\))[^;]{0,40}(?:innerHTML|outerHTML|textContent|insertAdj|appendChild|\.remove\()/g); assert.equal(W, null);
  assert.equal((HTML.match(/querySelector\('#top [^']*'\)/g) || []).length, 1, 'the bell only'); assert.match(HTML, /shPut\('#sfoot',[^\n]*syncHTML\(\)/);
  assert.match(at("case 'olock':{", 'break}'), /go\('dashboard'\);paintShell\(\);renderView\(\)/); assert.match(at("if(k=='mrok'){", 'return}'), /MR\.memo=null/);
});
