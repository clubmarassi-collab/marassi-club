// EXP2WAGE1: a wage written as a plain expense becomes the worker's wage; same number, date, amount and safe. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i > 0 && j > i, a); return HTML.slice(i, j) };
const x2wNew = new Function(cut('const x2wNew=', '\nasync function x2wSave') + ';return x2wNew')();
const o = { id: 'x', d: '2026-12-26', a: 500, cat: 'أخرى', i: 'بند تجربة', no: 'V-00001', ts: '2026-12-26T20:00:00Z', u: 'x', mt: 'cash', fs: 1 };
test('same number, date, amount, channel and safe; what it said is kept in its history', () => {
  const n = x2wNew(o, {}, 'w', { id: 'w', date: '2026-12-26' }, 'المالك');
  for (const k of ['d', 'a', 'no', 'ts', 'u', 'mt', 'fs', 'i']) assert.equal(n[k], o[k], k);
  assert.equal(n.bid, 'w'); assert.equal(n.k, 'day'); assert.ok(!n.wd && !n.cat); assert.deepEqual(n.hx[0].old, { a: 500, d: '2026-12-26', cat: 'أخرى', i: 'بند تجربة' });
});
test('an ordinary day is marked; no safe is invented', () => { const n = x2wNew({ ...o, fs: undefined }, {}, 'wd', null, 'المالك'); assert.equal(n.wd, 1); assert.ok(!('fs' in n) && !n.bid) });
test('owner only, never one from his own pocket, and told first when a closed day or a safe would change', () => {
  const s = cut('/*EXP2WAGE1', '/*EXP2WAGE1-END*/'); assert.match(s, /async function x2wSave\(f\)\{if\(!S\.owner\)return/); assert.match(s, /const cw=oedClsWhy\(o\.d,o\.d,put,back\);if\(\(sf\|\|cw\)&&!ownTip\(/); assert.match(s, /if\(sf\)n\.fs=1/); assert.match(s, /e\.hid&&\(o\.mt\|\|'cash'\)=='cash'&&!o\.fs/); assert.match(HTML, /k=='exg'&&!o\.own&&EMP\.some/);
});
test('both lists go to the server in one step, on the newest copy of each, and nothing of it waits on the device', () => {
  const s = cut('async function x2wTx(', 'async function x2wSave'); assert.match(s, /t\.set\('costs\/exg'[\s\S]*t\.set\('costs\/emp'/); assert.match(s, /if\(p<0\|\|!w\)return 'gone'/); assert.match(s, /finally\{dead=1/);
  assert.doesNotMatch(cut('/*EXP2WAGE1', '/*EXP2WAGE1-END*/'), /[^a-zA-Z]sv\(/);
});
