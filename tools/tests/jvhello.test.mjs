// Owner welcome panel (JVHELLO): counts from the brain's own functions, once a day per device, never for staff, reads only, no gold/dollar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const blk = HTML.slice(HTML.indexOf('/*JVHELLO'), HTML.indexOf('/*JVHELLO-END*/'));
function load({ owner = true, store = {}, wed = [], due = [], od = [], pend = [], trf = [] } = {}) {
  const ls = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v) }, removeItem: k => { delete store[k] } };
  const sst = {}, ss = { getItem: k => (k in sst ? sst[k] : null), setItem: (k, v) => { sst[k] = String(v) }, removeItem: k => { delete sst[k] } };
  const win = { __brain: { upcoming: () => wed, dueSoon: () => due, overdue: () => od, pending: () => pend } };
  const env = { window: win, S: { owner, authReady: true, ready: true, route: 'dashboard' }, today: () => '2026-12-24', addD: (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) },
    trfPend: () => trf, localStorage: ls, sessionStorage: ss, setTimeout: () => 0, setInterval: () => 0, clearInterval: () => {}, navigator: {}, speechSynthesis: { cancel() {} },
    document: { getElementById: () => null, querySelector: () => null, createElement: () => ({ addEventListener() {}, set innerHTML(v) { this.h = v } }), body: { appendChild() {} } },
    esc: x => String(x), couple: b => b.gn, wdOf: () => 'الخميس', perN: p => p == 'd' ? 'نهاري' : 'مسائي', money: n => n + ' ج', remOf: b => b.r };
  new Function(...Object.keys(env), blk)(...Object.values(env));
  return { H: win.__jvHello, store, sst };
}
const bk = (id, date, r, gn) => ({ id, date, r, gn, hall: 'm', per: 'e' });
test('who owes: weddings this week with a balance first, then overdue, then the rest; each booking once', () => {
  const a = bk('a', '2027-01-10', 5000, 'أحمد'), b = bk('b', '2026-12-26', 3000, 'كريم'), c = bk('c', '2027-01-20', 9000, 'عمر');
  const { H } = load({ due: [b, a], od: [c, b] });
  const d = H.data(); assert.deepEqual(d.owe.map(x => x.id), ['b', 'c', 'a']); assert.equal(d.soon, 1);
});
test('counts match the brain functions and the spoken words carry counts only (no names, no amounts)', () => {
  const w = [bk('w1', '2026-12-24', 0, 'يوسف'), bk('w2', '2026-12-24', 0, 'حسن')], o = [bk('o1', '2026-12-27', 4500, 'طارق')];
  const { H } = load({ wed: w, due: o, pend: [{ b: o[0], t: 'طلب خصم 5,000 ج' }], trf: [{}, {}] });
  const d = H.data(); assert.equal(d.wed.length, 2); assert.equal(d.owe.length, 1); assert.equal(d.pend.length, 1); assert.equal(d.trf.length, 2);
  const s = H.words(d);
  assert.match(s, /النهارده عندك فرحين\./); assert.match(s, /فيه حجز واحد عليه فلوس، وفرحه الأسبوع ده\./); assert.match(s, /ومستني منك قرار واحد، وتأكيد تحويلين\.$/);
  for (const n of ['يوسف', 'حسن', 'طارق', '4500', '5,000', ' ج']) assert.ok(!s.includes(n), 'not spoken: ' + n);
});
test('many: numbers read right', () => { const L = n => Array.from({ length: n }, (_, i) => bk('x' + i, i < 3 ? '2026-12-27' : '2027-02-01', 100, 'س')); const { H } = load({ due: L(8), trf: Array(14).fill({}) }); const s = H.words(H.data()); assert.match(s, /فيه 8 حجوزات عليهم فلوس، منهم 3 فرحهم الأسبوع ده\./); assert.match(s, /ومستني منك تأكيد 14 تحويل\.$/) });
test('nothing waiting: plain short words', () => { const { H } = load(); assert.match(H.words(H.data()), /النهارده مفيش أفراح\. مفيش فلوس متأخرة\.$/) });
test('once a day per device: shown today means not due again until tomorrow', () => {
  const { H, store } = load(); assert.equal(H.due(), true); assert.equal(H.show(), true); assert.equal(store.mcHello, '2026-12-24'); assert.equal(H.due(), false);
  const y = load({ store: { mcHello: '2026-12-23' } }); assert.equal(y.H.due(), true);
  const z = load(); z.H.show(); assert.equal(z.sst.mcHello, '2026-12-24', 'this tab remembers it too');
});
test('the panel element id is unique (a style tag with the same id would block it)', () => { assert.equal((HTML.match(/id="jvhello"/g) || []).length, 0); assert.match(blk, /e\.id='jvhello'/) });
test('staff never get it', () => { const { H, store } = load({ owner: false }); assert.equal(H.show(), false); assert.ok(!('mcHello' in store)) });
test('reads only, no gold/dollar, waits for server data and the home screen, closes when the owner locks', () => {
  assert.ok(!/\b(put|sv|svStf|lg|fetch|waLink|db\.collection)\(/.test(blk), 'writes or sends nothing');
  assert.ok(!/mkt|الدهب|الدولار|ownHello/.test(blk), 'nothing about gold or the dollar');
  assert.match(blk, /const srv=!!window\.__mcSrv\|\|window\.__jvHelloTest/); assert.match(blk, /S\.route=='dashboard'/);
  assert.match(blk, /if\(!ok\(\)\)close\(\)/);
  assert.match(HTML, /ask:qa,say:lvSay/, 'speaks with the brain voice'); assert.match(blk, /await W\.say\(words\(d\)\)/);
});

test('JVGREET: the first open of the day lights the figures and speaks counts; no panel, no written text; once a day; never staff', () => {
  assert.match(blk, /if\(due\(\)\)\(window\.__jvHelloPanel\?show\(\):greet\(\)\)/, 'greet, not the panel');
  assert.match(blk, /\n setTimeout\(tick,2500\);/, 'on in this update');
  const g = blk.slice(blk.indexOf('function greet()'), blk.indexOf(' setTimeout(tick,2500)'));
  assert.match(g, /if\(!ok\(\)\)return false;const v=document\.querySelector\('#view \.jv'\);if\(!v\)return false;const d=data\(\);mark\(d\.T\);/);
  assert.ok(!/jvspk|createElement/.test(g), 'nothing shown on screen');
  assert.match(g, /ev=\['click','keydown'\]/); assert.match(g, /addEventListener\(k,go,\{capture:true,passive:true\}\)/, 'his touch still does its own job');
  assert.match(g, /Date\.now\(\)-t0>90000\|\|!ok\(\)\|\|brainTap\(e&&e\.target\)\|\|document\.getElementById\('brain'\)/, 'skips after 90 s, on lock, or when the brain/voice opens first');
  assert.ok(!/jvspk/.test(HTML), 'no speaker sign anywhere');
  const { H, store } = load({ owner: false }); assert.equal(H.greet(), false); assert.ok(!('mcHello' in store));
});
test('the first-touch rule lives in one place others can hook into (waiting / cancel)', () => {
  assert.match(blk, /window\.__jvHello=\{[^}]*waiting:\(\)=>!!PEND,cancel:\(\)=>\{if\(PEND\)PEND\(\)\}\}/);
  assert.match(blk, /clearTimeout\(tm\);PEND=null\}/); assert.match(blk, /const tm=setTimeout\(off,90000\);PEND=off;/);
});
