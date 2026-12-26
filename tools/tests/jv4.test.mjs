// Owner 23/12 (fourth round, «زي الي في الفيلم»): ring gauges, HUD panels, the Brain in the same light. Looks only, owner only, paper untouched.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*JV1 '), code = HTML.slice(i, HTML.indexOf('/*JV1-END*/', i)), hero = code.slice(code.indexOf('function jvHero'), code.indexOf("document.addEventListener('click'"));
const run = x => new Function('byH', 'B', 'act', 'today', 'addD', 'esc', 'wdOf', 'fD', 'S', 'HALLS', 'mn', 'couple', 'times', hero + '\nreturn jvHero')(
  (L, h) => h == 'all' ? L : L.filter(b => b.hall == h), x.B, b => b.st != 'ملغي', () => '2026-12-23', (d, n) => { const t = new Date(d + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) },
  String, () => 'الأربعاء', String, { dv: 'all' }, { m: { n: 'Marassi Club' }, l: { n: 'Lamour' } }, n => Math.round(n).toLocaleString('en-US'), b => b.gn, () => ['6:00 م'])(x);
const bk = (id, hall, date) => ({ id, no: 'X-' + id, gn: 'أحمد', hall, date, per: 'n' });
test('status rings show the same five figures the bars showed, each arc kept between 0 and 100', () => {
  const B = [bk('1', 'm', '2026-12-26'), bk('2', 'm', '2027-01-03'), bk('3', 'l', '2026-12-30')];
  const h = run({ B, T: 100000, Pd: 69900, out: 30100, pct: 69.9, K: 40000, in30: B, mth: 2, pend: 7, next: B[0] });
  const g = [...h.matchAll(/class="jvga[^"]*"[\s\S]*?stroke-dasharray:([\d.]+) 100[\s\S]*?<b class="tnum" dir="ltr">([^<]*)<\/b><span>([^<]*)<\/span>/g)].map(m => [m[3], m[2], +m[1]]);
  assert.deepEqual(g.map(z => z.slice(0, 2)), [['التحصيل', '69%'], ['Marassi Club', '2'], ['Lamour', '1'], ['مبدئية', '7'], ['هذا الشهر', '2']]);
  assert.equal(g[0][2], 69.9); assert.equal(g[3][2], 100);
  for (const z of g) assert.ok(z[2] >= 0 && z[2] <= 100);
  assert.ok(!/undefined|NaN/.test(h));
});
test('owner only, screen only, paper fenced off, motion stops with Reduce Motion and the light mode', () => {
  const css = HTML.slice(HTML.indexOf('<style id="jv4">'), HTML.indexOf('</style>', HTML.indexOf('<style id="jv4">')));
  assert.match(css.slice(0, 600), /@media screen\{/);
  for (const r of css.split('}').map(s => s.split('{')[0]).filter(s => /#(view|modal|drawer|brain)\b/.test(s) && !/@/.test(s)))
    assert.ok(/html\.jvx|^\s*#view \.jvg|^\s*#view \.jvps|^\s*#view \.jvga/.test(r.trim()) || /\.jvga|\.jvgs|\.jvps|\.jvnx/.test(r), 'owner-only selector: ' + r.trim());
  for (const r of css.match(/[^{}]*(?:\.card|table\.tb)[^{}]*\{/g)) assert.ok(r.includes(':not(#pr *)') || /#brain|\.jvga/.test(r), 'paper fenced: ' + r);
  const anim = css.slice(css.indexOf('prefers-reduced-motion:no-preference'));
  assert.ok(/html\.jvx:not\(\.mlite\) #view \.jvck:after\{animation/.test(anim) && /html\.jvx:not\(\.mlite\) #view \.jvga:before\{animation/.test(anim));
  assert.ok(!/animation:/.test(css.slice(0, css.indexOf('prefers-reduced-motion:no-preference'))), 'no motion outside the guarded block');
});

test('owner look never stops while the window is visible (24/12 «لا متقفش خالص»): after 10 min without touch or talk it slows to ~5 fps; it stops only when hidden; clock keeps ticking', () => {
  const c = HTML.slice(HTML.indexOf('/*JV1 '), HTML.indexOf('/*JV1-END*/'));
  assert.ok(c.includes('IDLE=600000')); assert.ok(c.includes('window.__jvWake=wake'), 'talking to it counts as use');
  assert.match(c, /function frame\(t\)\{\/\*[^*]*\*\/if\(document\.hidden\|\|window\.__mcHid\)\{pt=0;if\(!slp\)\{slp=1;document\.documentElement\.classList\.add\('jvidle'\)\}return\}const calm=performance\.now\(\)-act>\(window\.__jvIdleMs\|\|IDLE\)&&!talking\(\);/, 'stops only when hidden');
  assert.match(c, /requestAnimationFrame\(frame\);\/\*STEADY1[^*]*\*\/if\(dr\)\{/, 'the next picture is always asked for'); assert.match(c, /pt=t;if\(t<nx\)return;if\(t-last<\(calm\?200:/, 'idle: keeps drawing, about 5 frames a second'); assert.match(c, /nx=dc>24\?t\+Math\.min\(450,/, 'a slow device: the wait between pictures has a limit, so it never stops');
  for (const k of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll']) assert.ok(c.includes(`'${k}'`), 'back to full speed on ' + k);
  assert.ok(/listen\|think\|talk/.test(c.slice(c.indexOf('talking='))));
  assert.ok(/setInterval\(\(\)=>\{if\(!slp\)return;const k=document\.getElementById\('jvclk'\)/.test(c), 'clock still ticks');
  const css = HTML.slice(HTML.indexOf('<style id="jv4">'), HTML.indexOf('</style>', HTML.indexOf('<style id="jv4">')));
  assert.ok(/html\.jvx\.jvidle :is\([^)]*\)\{animation-play-state:paused!important\}/.test(css), 'hidden window: decorative CSS turns pause too');
});
test('the ball moves off buttons and figures without touching the place the owner saved, and saves nothing', () => {
  const c = HTML.slice(HTML.indexOf('/*BALLFREE'), HTML.indexOf('/*BALLFREE-END*/')).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(c.length > 500);
  assert.ok(!/localStorage|sessionStorage|\bput\(|\bsv\(|dbw\(|\.set\(\{|delete /.test(c), 'no saving of any kind');
  assert.ok(/elementsFromPoint/.test(c) && /#drawer\.on,#modal\.on/.test(c), 'reads what is under the ball; under an open window only that window counts');
  assert.ok(!/requestAnimationFrame|setInterval\(place/.test(c), 'no loop: it checks only when something changes');
});

test('moving hall pictures: small ones stay still; big ones stop with a hidden window, and for staff also with nobody at the screen', () => {
  const c = HTML.slice(HTML.indexOf('/*CALM'), HTML.indexOf('/*CALM-END*/')).replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(/pauseAnimations\(\)/.test(c) && /unpauseAnimations\(\)/.test(c) && /document\.hidden/.test(c) && c.includes('IDLE=60000;'));
  assert.ok(/width<130/.test(c), 'list-size pictures stay still');
  assert.ok(!/localStorage|sessionStorage|\bput\(|\bsv\(|dbw\(|delete /.test(c));
  assert.ok(c.includes("const own=document.documentElement.classList.contains('jvx'),still=(calm&&!own)||document.hidden;"), 'owner look: idle does not stop them; staff: as before');
  const f = new Function('document', 'addEventListener', 'setInterval', 'window', c.replace('window.__calm=', 'window.__calm=') + ';return window.__calm');
  const mk = (w, an) => { const s = { _p: false, getBoundingClientRect: () => ({ width: w, height: w }), querySelector: () => an, pauseAnimations() { this._p = true }, unpauseAnimations() { this._p = false }, animationsPaused() { return this._p } }; return s };
  const big = mk(300, {}), tiny = mk(40, {}), plain = mk(300, null), doc = { hidden: false, documentElement: { classList: { contains: () => false } }, querySelectorAll: () => [big, tiny, plain], addEventListener: () => {} };
  const api = f(doc, () => {}, () => 0, {}); api.sweep();
  assert.equal(big._p, false); assert.equal(tiny._p, true); assert.equal(plain._p, false);
  doc.hidden = true; api.sweep(); assert.equal(big._p, true, 'hidden window: stopped');
  doc.hidden = false; api.sweep(); assert.equal(big._p, false, 'back: moves again'); assert.equal(tiny._p, true);
});
