// ALLOUT1 / NETCARD1 (owner 29/12/2026): every sum paid on a monthly line lowers the month's net; the home group is shown on its own. Sample data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const src = cut('const fixA=', '/* بنود تظهر للمحاسبة');
const inM = (d, ym) => String(d || '').slice(0, 7) == ym;
const make = (FIX, EXG = []) => new Function('FIX', 'EXG', 'inM', 'gexOf', 'pxD', src + ';return {fixE,fixC,homeC}')(FIX, EXG, inM, x => !x.bid, (k, d, v) => v);
const FIX = [
  { id: 'r', n: 'إيجار', k: 'exp', a: 1000, l: [] },
  { id: 'o', n: 'صيانة شهرية', k: 'exp', a: 300, l: [{ d: '2026-12-04', a: 450 }] },
  { id: 'h', n: 'مصاريف البيت', k: 'draw', a: 0, l: [{ d: '2026-12-29', a: 700 }, { d: '2027-01-02', a: 90, m: '2026-12' }] },
  { id: 's', n: 'صدقة', k: 'draw', a: 0, l: [{ d: '2026-12-05', a: 200 }, { d: '2026-11-05', a: 60 }] }];
test('all that was paid on every monthly line is a cost; an unpaid planned amount still counts; nothing twice', () => {
  const { fixE } = make(FIX);
  assert.equal(fixE('2026-12'), 1000 + 450 + 790 + 200); assert.equal(fixE('2026-11'), 1000 + 300 + 60);
});
test('the home group is the «البيت» expenses plus the home line, and its rows add up to its total', () => {
  const { homeC } = make(FIX, [{ d: '2026-12-10', a: 500, cat: 'البيت', i: 'بند تجريبي' }, { d: '2026-12-10', a: 9, cat: 'أخرى' }, { d: '2026-11-10', a: 5, cat: 'البيت' }]);
  const h = homeC('2026-12'); assert.equal(h.g, 500); assert.equal(h.f, 790); assert.equal(h.t, 1290);
  assert.equal(h.l.reduce((t, x) => t + x.a, 0), h.t); assert.equal(h.l.length, 3);
});
test('no screen calls it a personal withdrawal outside the profit any more; home-safe transfers stay outside the net', () => {
  assert.ok(!/مسحوبات شخصية/.test(HTML.replace(/\/\*[\s\S]*?\*\//g, ''))); assert.ok(!/مش محسوبة على ربح القاعة/.test(HTML)); assert.ok(!/fixD\(/.test(HTML));
  assert.ok(!/homeIn|HOME/.test(cut('function auditSummary(ym){', 'const ins=')));
  assert.match(HTML, /البيت وبنود المالك'&&!x\.hid/);
});
test('forks and plates count by what was bought in the month, never twice with the weddings\' share; a coming month keeps the estimate', () => {
  const s2 = cut('const fpM=', 'function auditSummary(ym){');
  const f = new Function('SUP', 'B', 'inM', 'needOf', 'uFrk', 'uc', 'today', s2 + ';return fpM')([{ l: [{ k: 'b', it: 'fork', q: 10, a: 100, d: '2026-12-06' }, { k: 'p', a: 130, d: '2026-12-06' }, { k: 'b', it: 'plate', q: 5, a: 30, d: '2026-12-23' }, { k: 'b', it: 'can', a: 999, d: '2026-12-06' }, { k: 'b', it: 'fork', ob: 1, a: 7, d: '2026-12-01' }] }],
    [{ date: '2026-12-10' }, { date: '2027-01-10' }, { date: '2026-12-11', st: 'ملغي' }], inM, () => ({ fork: 4, plate: 1 }), () => 10, { plate: () => 6 }, () => '2026-12-29');
  const d = f('2026-12'); assert.equal(d.buy, 130); assert.equal(d.use, 46); assert.equal(d.t, 130); assert.equal(d.x, 84);
  const j = f('2027-01'); assert.equal(j.t, 46); assert.equal(j.x, 0);
});
test('goods paid on the spot are saved with one cash payment of the same total; unticked they stay owed', async () => {
  const body = cut("if(kk=='b'&&Array.isArray(x.its)&&x.its.length){", "const a=+fd.get('a');if(!a)");
  const go = async pc => { const x = { id: 's', n: 'م', its: ['fork', 'plate'], l: [] }, F = { d: '2026-12-29', n_fork: '2', a_fork: '1000', n_plate: '10', a_plate: '400', ...(pc ? { pc: '1' } : {}) }; let saves = 0;
    const AF = Object.getPrototypeOf(async function () {}).constructor;
    await new AF('x', 'kk', 'fd', 'btn', 'env', `const {supK,PKI,ITN,pkq,money,newV,me,sv,SUP,lg,closeModal,toast,printV,SUP_NOPRINT,today,$}=env,svTxt=t=>t,ntM=String,meName=()=>"";for(;;){${body}break}`)(x, 'b', { get: k => F[k] ?? null }, {}, { supK: z => z.its, PKI: () => ({ per: 100 }), ITN: {}, pkq: (a, q) => q, money: String, newV: async () => 'V-1', me: () => 'u', sv: async () => { saves++ }, SUP: [], lg() {}, closeModal() {}, toast() {}, printV() {}, SUP_NOPRINT: new Set(), today: () => '2026-12-29', $: () => ({}) });
    return { x, saves } };
  const a = await go(true), p = a.x.l.filter(e => e.k == 'p'); assert.equal(a.saves, 1); assert.equal(p.length, 1); assert.equal(p[0].a, 1400); assert.equal(p[0].mt, 'cash'); assert.equal(a.x.l.filter(e => e.k == 'b').reduce((t, e) => t + e.a, 0), 1400);
  assert.equal((await go(false)).x.l.filter(e => e.k == 'p').length, 0);
});
