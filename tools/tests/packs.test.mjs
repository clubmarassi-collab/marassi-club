// STOCKW1 (owner 29/12/2026): cans and water read as whole packs and singles; a stock count has a field for each. Invented figures only.
import test from 'node:test'; import assert from 'node:assert/strict'; import { HTML, line, between } from './lib.mjs';
const env = new Function('CFG', 'ITU', 'esc', 'uc', [line('const PKI='), line('const pkq='), line('const STW='), line('const pkw='), line('const pkT='), line('const pkt='), line('const pkP=')].join('\n') + '\nreturn {PKI,pkw,pkT,pkt,pkP,pkq}');
const E = (cfg = {}) => env(cfg, { can: 'كانزة', water: 'زجاجة', fork: 'شوكة', plate: 'طبق' }, x => String(x), {});
test('cans: whole packs and singles, and the total in singles', () => {
  const { pkw, pkT, pkt, pkP } = E();
  assert.equal(pkw('can', 155), '6 شرنك و11 كانزاية'); assert.equal(pkw('can', 1955), '81 شرنك و11 كانزاية'); assert.equal(pkT('can', 1955), '1,955 كانزاية');
  assert.equal(pkt('can', 1955), '81 شرنك و11 كانزاية (1,955 كانزاية)'); assert.equal(pkP('can', 155), '<b>6 شرنك و11 كانزاية</b><br><small class="muted">155 كانزاية</small>');
  assert.equal(pkw('can', 48), '2 شرنك'); assert.equal(pkt('can', 5), '5 كانزاية'); assert.equal(pkw('can', 30000), '1,250 شرنك');
  assert.equal(E({ canQty: 12 }).pkw('can', 30), '2 شرنك و6 كانزاية');
});
test('water, zero, negative, and a balance with a fraction left by an old count', () => {
  const { pkw, pkT, pkt } = E();
  assert.equal(pkw('water', 47), '2 كرتونة و7 زجاجة'); assert.equal(pkt('can', 0), '0 كانزاية'); assert.equal(pkt('water', 0), '0 زجاجة');
  assert.equal(pkw('can', -53), 'سالب 2 شرنك و5 كانزاية'); assert.equal(pkT('can', -53), '-53 كانزاية'); assert.equal(pkt('can', -5), 'سالب 5 كانزاية');
  assert.equal(pkw('can', 1954.9999), '81 شرنك و11 كانزاية'); assert.equal(pkw('can', 23.9), '1 شرنك'); assert.equal(pkT('can', 23.9), '24 كانزاية');
});
test('forks and plates read as before', () => {
  const { pkt, pkq, pkP } = E(); for (const [it, q] of [['fork', 6500], ['plate', 250], ['fork', -20], ['plate', 0]]) assert.equal(pkt(it, q), pkq(it, q));
  assert.equal(pkP('fork', 6500), '<b>2 علبة</b> + 500<br><small class="muted">6,500 شوكة</small>');
});
const src = HTML.slice(HTML.indexOf("case 'adjnew':{") + 15, HTML.indexOf("break}\n case 'ofcnew'")), AF = Object.getPrototypeOf(async () => { }).constructor;
async function count(it, bal, v, S = { owner: true }) { // the app's own lines, with its database and windows stood in for
  const ADJ = [], T = [], { PKI } = E(); await new AF('a', 'env', `const {S,PKI,askPacks,stock,toast,ADJ,uid,today,sv,lg,ITN}=env;for(;;){${src}break}`)({ dataset: { k: it } }, { S, PKI, askPacks: async () => { S.asked = 1; return typeof v == 'function' ? v(S) : v }, stock: () => ({ bal }), toast: x => T.push(x), ADJ, uid: () => 'x', today: () => '2026-12-20', sv: async () => { }, lg() { }, ITN: { [it]: it } }); return { ADJ, T };
}
test('a count records the same entry as before: packs × pack size + singles', async () => {
  assert.deepEqual((await count('can', 100, { p: 6, s: 11 })).ADJ, [{ id: 'x', d: '2026-12-20', it: 'can', q: 55, real: 155 }]);
  assert.deepEqual((await count('can', 1800, { p: 81, s: 11 })).ADJ, [{ id: 'x', d: '2026-12-20', it: 'can', q: 155, real: 1955 }]);
  assert.equal((await count('can', 0, { p: 81.458333, s: 0 })).ADJ[0].real, 1955); // the old way of writing it still gives the same count
  assert.equal((await count('water', -10, { p: 2, s: 7 })).ADJ[0].q, 57); assert.equal((await count('can', 40, { p: 0, s: 0 })).ADJ[0].q, -40);
  assert.equal((await count('fork', 0, { p: 2, s: 500 })).ADJ[0].real, 6500); assert.equal((await count('plate', 0, { p: 3, s: 20 })).ADJ[0].real, 320);
  const same = await count('can', 155, { p: 6, s: 11 }); assert.equal(same.ADJ.length, 0); assert.match(same.T[0], /مطابق/);
  assert.equal((await count('can', 155, null)).ADJ.length, 0);
});
test('the purchase form and what it stores are as they were', () => { assert.match(HTML, /const nm=L\.map\(o=>o\.xn\?o\.i:pkq\(o\.it,o\.q\)/); });
test('only the owner: staff get no button, no window and no record, whichever way they come', async () => {
  const S = { owner: false }, r = await count('can', 100, { p: 6, s: 11 }, S); assert.equal(r.ADJ.length, 0); assert.equal(S.asked, undefined); assert.match(r.T[0], /للمالك بس/);
  assert.equal((await count('can', 100, S => { S.owner = false; return { p: 6, s: 11 } })).ADJ.length, 0); // the owner signed out while the window was open
  const at = HTML.indexOf('data-act="adjnew"'); assert.equal(HTML.indexOf('data-act="adjnew"', at + 1), -1); assert.match(HTML.slice(at - 80, at), /\$\{S\.owner\?`<button/);
});
// STKLOG1 (owner 29/12/2026): what each wedding took. The app's own usedQ, stockStart, pkt and list, over invented weddings in both halls.
const LOG = () => {
  const B = [
    { id: 'b1', no: 'MC-1', hall: 'm', date: '2026-12-05', st: 'مؤكد', gn: 'أ', c: 100, w: 47 }, { id: 'b2', no: 'LM-1', hall: 'l', date: '2026-12-05', st: 'مبدئي', gn: 'ب', c: 30, w: 20 },
    { id: 'b3', no: 'MC-2', hall: 'm', date: '2026-12-08', st: 'ملغي', gn: 'ملغي', c: 999, w: 999 }, { id: 'b4', no: 'LM-2', hall: 'l', date: '2026-11-15', st: 'مؤكد', gn: 'ج', c: 24, w: 0 },
    { id: 'b5', no: 'MC-3', hall: 'm', date: '2026-11-01', st: 'مؤكد', gn: 'قبل المخزن', c: 500, w: 500 }, { id: 'b6', no: 'MC-4', hall: 'm', date: '2026-12-20', st: 'مؤكد', gn: 'اليوم', c: 52, w: 10 },
    { id: 'b7', no: 'LM-3', hall: 'l', date: '2026-12-21', st: 'مؤكد', gn: 'بكره', c: 77, w: 77 }];
  const SUP = [{ l: [{ k: 'b', it: 'water', d: '2026-12-01', q: 400 }, { k: 'b', it: 'can', d: '2026-12-03', q: 1200 }] }];
  const ADJ = [{ it: 'can', d: '2026-11-10', q: 155, real: 155 }, { it: 'can', d: '2026-12-05', q: -24, ofc: 1, by: 'س' }, { it: 'can', d: '2026-12-05', q: -15, real: 1186 }, { it: 'fork', d: '2026-12-05', q: 9 }, { it: 'water', d: '2026-12-06', q: 5, real: 338 }];
  const src = ['const stockStart=', 'const usedQ=', 'const addD=', 'const PKI=', 'const pkq=', 'const STW=', 'const pkw=', 'const pkT=', 'const pkt='].map(line).join('\n') + '\n' + between('function stkLog(){', "(y.i||0)-(x.i||0))}") + '\n' + between('const stkRow=', "${w}</span></div>`};") + '\n' + between('function stkCard(){', "):''}</div>`}");
  const p2 = n => String(n).padStart(2, '0'), LZ = {};
  return { ...new Function('B', 'SUP', 'ADJ', 'CFG', 'ITU', 'ITN', 'uc', 'esc', 'needOf', 'today', 'wdOf', 'vD', 'couple', 'ds', 'lzDet', src + '\nreturn {stkLog,stkRow,stkCard,usedQ}')(B, SUP, ADJ, {}, { can: 'كانزة', water: 'زجاجة' }, { can: 'كانز', water: 'مياه' }, {}, x => String(x), b => ({ can: b.c, water: b.w }), () => '2026-12-20', () => 'يوم', h => '[' + h + ']', b => b.gn, (y, m, d) => y + '-' + p2(m + 1) + '-' + p2(d), (k, t, f) => { LZ.old = f; return '<old>' + t + '</old>' }), LZ };
};
test('the weddings in the list add up to «مستهلك» for cans and for water, both halls', () => {
  const { stkLog, usedQ } = LOG(), R = stkLog(), sum = k => R.reduce((t, r) => t + (r.q && r.q[k] || 0), 0);
  assert.equal(sum('can'), 206); assert.equal(sum('can'), usedQ('can', 'past')); assert.equal(sum('water'), 77); assert.equal(sum('water'), usedQ('water', 'past'));
  assert.deepEqual(R.map(r => r.b ? r.b.id : r.a.it + (r.a.ofc ? ' office' : ' count')), ['b6', 'water count', 'can count', 'can office', 'b1', 'b2', 'b4', 'can count']); assert.ok(!('water' in R[6].q)); // water had not started yet
});
test('rows read right: packs and singles, a count in colour with its difference, the opening one plain, the last month first', () => {
  const { stkLog, stkRow, stkCard, LZ } = LOG(), R = stkLog().map(stkRow);
  assert.match(R[4], /data-open="b1"/); assert.match(R[4], /MC-1/); assert.match(R[4], /4 شرنك و4 كانزاية \(100 كانزاية\)/); assert.match(R[4], /2 كرتونة و7 زجاجة/);
  assert.match(R[2], /var\(--bad\)"><span>ناقص<\/span> 15 كانزاية/); assert.match(R[1], /var\(--ok\)"><span>زيادة<\/span> 5 زجاجة/); assert.match(R[3], /صرف للمكتب/); assert.match(R[3], /1 شرنك/); assert.match(R[7], /رصيد البداية/); assert.ok(!/ناقص|زيادة/.test(R[7]));
  const h = stkCard(); assert.match(h, /وفقًا لعقده/); assert.ok(!h.includes('LM-2')); assert.match(h, /<old>عرض الكل \(2\)<\/old>/); assert.match(LZ.old(), /LM-2/); assert.match(h, /8 شرنك و14 كانزاية/);
  assert.ok(!/adjnew|adjrm|<button|<input/.test(h + LZ.old())); // read only
});
