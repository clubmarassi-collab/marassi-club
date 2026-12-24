// BOOTCARD1: the owner's «الأجهزة المفتوحة» screen shows each PC's last opening, read from the start-up notes; only when that screen is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('window.vDev=function(){'), j = HTML.indexOf('/* ===== WhatsApp group photos', i), V = HTML.slice(i, j);
test('owner only, read-only, fetched inside the screen (at most once a minute), no writes', () => {
  assert.match(V, /^window\.vDev=function\(\)\{if\(!\(typeof S!='undefined'&&S\.owner\)\)return lockView/);
  assert.match(V, /db\.collection\('diag'\)\.get\(\)/); assert.match(V, /Date\.now\(\)-window\.__btA>60000/);
  assert.ok(!/\.set\(|\.update\(|\.delete\(|dbw\(|\bsv\(/.test(V));
});
test('the table is drawn from the notes: sign-in, server answer, blocks, and the minute-5 sample', () => {
  const env = { S: { owner: true }, db: { collection: () => ({ get: () => new Promise(() => {}) }) }, esc: String, DT: String, lockView: () => 'locked', head: (a) => '<h1>' + a + '</h1>', ago: () => '', location: { hash: '#devices' }, renderView() {} };
  const w = { __btA: Date.now(), __btD: { boot_PC1: { pc: 'المالك', at: 'x', ua: 'Windows', stages: { signed: 1829 }, marks: { bks: 8129 }, persA: { r: 'timeout' }, lt: { ms: 2588, n: 21 } }, busy_PC1: { lt: { ms: 200 }, lagMax: 60 } } };
  const body = V.replace(/^window\.vDev=function\(\)\{/, '').replace(/\};\s*\}\)\(\);\s*$/, '');
  const f = new Function('S', 'db', 'esc', 'DT', 'lockView', 'head', 'ago', 'location', 'renderView', 'window', 'L', 'T', 'id', body);
  const html = f(env.S, env.db, env.esc, env.DT, env.lockView, env.head, env.ago, env.location, env.renderView, w, [], Date.now(), '');
  assert.match(html, /آخر فتح لكل جهاز/); assert.match(html, /1\.8 ث ⚠️/); assert.match(html, /8\.1 ث/); assert.match(html, /2\.6 ث \/ 21/); assert.match(html, /0\.2 ث · تأخير 60 مث/);
  assert.equal(new Function('S', 'db', 'esc', 'DT', 'lockView', 'head', 'ago', 'location', 'renderView', 'window', 'L', 'T', 'id', body)({ owner: false }, env.db, String, String, env.lockView, env.head, env.ago, env.location, env.renderView, w, [], 0, ''), 'locked');
});
