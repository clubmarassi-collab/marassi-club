// Owner 23/12: anything waiting for his approval stays on his screen until he answers; showing it never approves or refuses.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*APVB1'), j = HTML.indexOf('/*APVB1-END*/', i), code = HTML.slice(i, j);
function run({ owner = true, readonly = false, B = [] } = {}) {
  const els = { top: { offsetHeight: 58, insertAdjacentElement: (_, el) => { els.apvbar = el } } }, m = [];
  const document = { getElementById: id => els[id] || null, createElement: () => ({ style: {}, dataset: {}, innerHTML: '', remove() { delete els.apvbar } }), addEventListener() {}, head: { insertAdjacentHTML() {} } };
  const S = { owner, readonly, ready: true };
  const f = new Function('S', 'B', 'document', 'HALLS', 'esc', 'money', 'pendOwn', 'modal', 'toast', code + '\nreturn {apvList,apvPaint,apvModal,apvFoot};');
  const api = f(S, B, document, { m: { n: 'Marassi Club' }, l: { n: 'Lamour' } }, s => String(s), a => a + ' ج', b => (!b.free && !!b.freeReq) || !!b.discReq, h => m.push(h), () => {});
  api.apvPaint(); return { ...api, els, m, B };
}
const disc = { id: 'a', no: 'LM-0100', hall: 'l', date: '2027-03-15', gn: 'أحمد', cu: 'نسمة', disc: 5500, discReq: 5500, discWhy: 'عميل قديم' };
const rq = { id: 'b', no: 'MC-0100', hall: 'm', date: '2026-12-23', gn: 'علي', rq: [{ t: 'قديم', ok: '2026' }, { t: 'خصم 1500', u: 'نسمة', ts: '2026-12-12' }] };
test('strip lists every open request with hall and wedding date, nearest wedding first', () => {
  const { els, apvList } = run({ B: [disc, rq, { id: 'c', st: 'ملغي', discReq: 9 }, { id: 'd', erq: [{ id: 'q', st: 'ok' }] }] });
  assert.deepEqual(apvList().map(x => x.b.no), ['MC-0100', 'LM-0100']);
  assert.match(els.apvbar.innerHTML, /طلبين مستنيين موافقتك/); assert.match(els.apvbar.innerHTML, /MC-0100 · Marassi Club 23\/12\/2026 ، LM-0100 · Lamour 15\/03\/2027/);
});
test('goes away only once answered; staff never see it', () => {
  const x = run({ B: [{ ...disc }] }); assert.ok(x.els.apvbar); delete x.B[0].discReq; x.apvPaint(); assert.equal(x.els.apvbar, undefined);
  assert.equal(run({ owner: false, B: [disc] }).els.apvbar, undefined); assert.equal(run({ readonly: true, B: [disc] }).els.apvbar, undefined);
});
test('list and booking footer show the request and only open it', () => {
  const x = run({ B: [disc, rq] }); x.apvModal();
  assert.match(x.m[0], /خصم 5500 ج \(السبب: عميل قديم\)/); assert.match(x.m[0], /data-apv="rq" data-id="b" data-r="1"/);
  assert.match(x.apvFoot(disc), /مستني موافقتك/); assert.equal(x.apvFoot({ id: 'z' }), '');
  assert.ok(!/\bput\(|dbw\(|delete |data-act="dq/.test(code), 'nothing saved from here');
  assert.ok(HTML.includes('${apvFoot(b)}<div class="dfoot">'));
});
test('a discount that is still waiting is not labelled as approved', () => {
  assert.ok(!HTML.includes('بموافقة / بتوصية: ${esc(b.discWhy)}')); assert.ok(HTML.includes("(${b.discReq?'⏳ لسه مستني موافقة المالك"));
});
test('the brain ball is never hidden on the phone: it moves to the top over an open window', () => {
  assert.ok(!/#brainbtn\{display:none\}/.test(code)); assert.match(code, /body:has\(#drawer\.on\) #brainbtn\{top:/);
});
test('a question typed on the phone brings its answer into view (it is written below the visible screen)', () => {
  assert.match(HTML, /qa\(q\);showChat\(\);return\}/); assert.match(HTML, /qa\(a\.dataset\.brq\);showChat\(\);return\}/); assert.match(HTML, /function showChat\(\)\{[^}]*scrollIntoView/);
});
test('the ball stays above the phone bottom bar, also when it was saved or dragged lower', () => {
  const a = HTML.indexOf('function bLow()'), src = HTML.slice(a, HTML.indexOf('function bdrag(', a)), b = { style: {} };
  const go = (bar) => { new Function('b', 'innerHeight', 'innerWidth', 'document', 'localStorage', src + ';bpos(b)')(b, 664, 390, { getElementById: () => ({ getBoundingClientRect: () => bar }) }, { getItem: () => '{"x":0.05,"y":0.97}' }); return parseInt(b.style.top) };
  assert.ok(go({ top: 588, height: 66 }) + 60 < 588); assert.equal(go({ top: 0, height: 0 }), Math.round(.97 * 604));
});
