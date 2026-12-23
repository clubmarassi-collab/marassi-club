// 23/12/2026: two bookings both MC-0056, receipt R-00001 / contract C-00001 (page reloaded on weak internet: bookings loaded, counters not),
// and a save made before the money lists loaded must never replace the whole list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';
const seq = between('/*SEQ1 ', '/*SEQ1-END*/'), nx = HTML.slice(HTML.indexOf('async function nextNo(k)'), HTML.indexOf('\n', HTML.indexOf('async function nextNo(k)')));
const late = between('/*LATENO1 ', '/*LATENO1-END*/');
function env({ B = [], SEQ = {}, srv = null, local = null, fail = false } = {}) {
  const f = new Function('B', 'SEQ', 'db', 'localStorage', 'tmo', 'P', 'outsAll', 'HOME', 'rcNo', 'sv', seq + nx + late + '\nreturn {nextNo,lateNo};');
  const db = { collection: () => ({ doc: () => ({ get: async () => { if (fail) throw 0; return { exists: !!srv, data: () => ({ j: JSON.stringify(srv) }) } } }) }) };
  return f(B, SEQ, db, { getItem: () => local && JSON.stringify(local), setItem() {} }, p => p, b => b.pays || [], () => [{ no: 'V-00256' }], [], (k, n) => ({ c: 'C', i: 'R', o: 'V' })[k] + '-' + String(n).padStart(5, '0'), async () => {});
}
const bk = (id, o) => ({ id, no: 'MC-0055', cno: 'C-00099', pays: [{ no: 'R-00198', a: 5000 }], ...o });
test('counters not loaded: server, then device copy, then highest number used — never 1 again', async () => {
  assert.equal(await env({ B: [bk('a')], srv: { i: 199, c: 100, o: 256 } }).nextNo('i'), 200);
  assert.equal(await env({ B: [bk('a')], fail: true, local: { i: 199, c: 100 } }).nextNo('c'), 101);
  assert.equal(await env({ B: [bk('a')], fail: true }).nextNo('i'), 199);
  assert.equal(await env({ B: [bk('a')], fail: true }).nextNo('o'), 257);
});
test('counters loaded: same numbering as before', async () => assert.equal(await env({ B: [bk('a')], SEQ: { i: 198 } }).nextNo('i'), 199));
test('late booking with a used number gets the next free one; money and date unchanged', async () => {
  const other = bk('b', { no: 'MC-0056', cno: 'C-00100', pays: [{ no: 'R-00199', a: 10000 }] }), nb = bk('c', { no: 'MC-0056', cno: 'C-00100', date: '2027-04-23', pays: [{ no: 'R-00199', a: 5000, d: '2026-12-21' }] });
  const ch = await env({ B: [bk('a'), other, nb], SEQ: { i: 199, c: 100 } }).lateNo(nb);
  assert.deepEqual([nb.no, nb.prevNo, nb.cno, nb.pays[0].no, nb.pays[0].a, nb.pays[0].d, nb.date], ['MC-0057', 'MC-0056', 'C-00101', 'R-00200', 5000, '2026-12-21', '2027-04-23']);
  assert.equal(ch.length, 3); assert.equal(other.no, 'MC-0056');
});
test('no repeated number → nothing changes; a two-hall split receipt is not a repeat', async () => {
  const a = bk('a', { pays: [{ no: 'R-1', sp: 'b' }] }), nb = bk('b', { no: 'MC-0056', cno: 'C-1', pays: [{ no: 'R-1', sp: 'a' }] });
  assert.deepEqual(await env({ B: [a, nb], SEQ: { i: 5, c: 5 } }).lateNo(nb), []); assert.equal(nb.no, 'MC-0056');
});
test('a list saved before its server copy arrived is merged, not sent as is', () => assert.ok(HTML.includes("(o.c=='costs'/* 2026-12-23: this page never received")));
