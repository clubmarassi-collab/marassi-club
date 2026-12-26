// OWNEDIT2: the owner can open any money entry (transfers, safes, fixed items, location shoots, client payments) from its screen or the day report;
// a closed day shows the old and new difference; transfers can no longer be deleted by staff.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return HTML.slice(i, j) };
const REF = seg('const OED_KN=', 'const OED_F=');
const CLSW = seg('function oedClsWhy(', '\n/* owner removes a client payment');
test('every kind of money entry can be found for the owner', () => {
  const P = (b) => b.pays || [];
  const env = { EXG: [{ a: 1 }], OTH: [{ id: 'o', a: 2 }], ELC: [{ a: 3 }], EMP: [{ id: 'e', n: 'x', l: [{ a: 4 }] }], SUP: [{ id: 's', n: 'y', l: [{ a: 5, k: 'p' }] }], TRF: [{ id: 't', a: 6 }, { a: 66 }], CUS: [{ id: 'c', k: 'in', a: 7 }], HOME: [{ id: 'h', k: 'out', a: 8 }, { a: 88 }],
    FIX: [{ n: 'rent', l: [{ a: 9 }] }], LOC: [{ id: 'l', gn: 'g', pays: [{ a: 10 }] }], B: [{ id: 'b', no: 'MC-1', pays: [{ a: 11, no: 'R-1' }] }], P };
  const oedRef = new Function(...Object.keys(env), REF + 'return oedRef')(...Object.values(env));
  const got = [['exg', '', 0], ['oth', 'o', 0], ['elc', '', 0], ['emp', 'e', 0], ['sup', 's', 0], ['trf', 't', 0], ['trf', '', 1], ['cus', 'c', 0], ['home', 'h', 0], ['home', '', 1], ['fix', '0', 0], ['loc', 'l', 0], ['pay', 'b', 0]].map(([k, id, i]) => (oedRef(k, id, i) || {}).o?.a);
  assert.deepEqual(got, [1, 2, 3, 4, 5, 6, 66, 7, 8, 88, 9, 10, 11]);
});
test('a closed day: old and new difference per closing, and the change is put back after measuring', () => {
  let x = 100; const CLS = [{ d: '2026-12-20', c: { cash: 1000 } }, { d: '2026-12-22', c: { cash: 2000, insta: 50 } }, { d: '2026-12-10', c: { cash: 5 } }];
  const env = { CLS, chBal: (h, d) => (h == 'cash' ? (d == '2026-12-20' ? 900 : 1990) + x : 50), PAYM: { cash: 'كاش', insta: 'انستا' }, money: (v) => String(v) };
  const f = new Function(...Object.keys(env), CLSW + 'return oedClsWhy')(...Object.values(env));
  const w = f('2026-12-19', '2026-12-21', () => { x = 150 }, () => { x = 100 });
  assert.equal(x, 100, 'put back');
  assert.match(w, /إقفال 2026-12-20 — كاش: الفرق كان 0 وهيبقى -50/); assert.match(w, /إقفال 2026-12-22 — كاش: الفرق كان -90 وهيبقى -140/);
  assert.ok(!/2026-12-10/.test(w) && !/انستا/.test(w), 'only closings on/after the date and only figures that move');
  assert.equal(f('2026-12-23', '2026-12-23', () => {}, () => {}), '', 'after the last closing: nothing to show');
});
test('transfers: delete is owner-only and logged; ✏️ beside transfers, home safe, fixed items, safe book and client payments are owner-only', () => {
  assert.match(HTML, /case 'trfrm':await delRow\('trf','',i\);break;/); assert.match(HTML, /async function delRow\(k,id,i,s\)\{if\(!S\.owner\)\{toast\('الحذف للمالك بس',true\);return false\}/);
  for (const k of ['trf', 'home', 'fix', 'cus', 'pay']) assert.match(HTML, new RegExp('S\\.owner\\?`<button class="ib" data-act="oed" data-k="' + k + '"'));
  assert.match(HTML, /function oedB\(r,pr\)\{if\(!r\|\|!S\.owner\|\|pr\)return ''/);
});
test('opening balances: owner only, the old values kept', () => {
  assert.match(HTML, /case 'opf':\{if\(!S\.owner\)break;.*CFG\.openHx=/);
});
