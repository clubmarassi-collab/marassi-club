// SRVNO2 (2026-12-23): a new booking's booking, contract and receipt numbers come from the server counter; no answer = nothing saved, the retry reuses what was taken.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a); assert.ok(i >= 0, a); return HTML.slice(i, HTML.indexOf(b, i)); };
const fn = seg('/*SRVNO2*/async function srvBkNo(', 'async function nextNo(k)');
const mk = (docs, B) => new Function('db', 'B', fn + ';return srvBkNo')({ tx: async (f) => f({ get: async (k) => ({ exists: k in docs, data: () => docs[k] }), set: (k, v) => { docs[k] = v } }) }, B);
test('booking numbers per hall, never below the highest one already on a booking, never reused', async () => {
  const docs = {}, B = [{ no: 'MC-0056', hall: 'm' }, { no: 'LM-0043', hall: 'l' }];
  const f = mk(docs, B);
  assert.equal(await f('m'), 'MC-0057'); assert.equal(await f('m'), 'MC-0058'); assert.equal(await f('l'), 'LM-0044');
  const j = JSON.parse(docs['costs/seq'].j); assert.equal(j.bm, 58); assert.equal(j.bl, 44);
});
test('two devices: the second one gets the next number from the server even with an old list', async () => {
  const docs = { 'costs/seq': { j: JSON.stringify({ bm: 60, i: 210 }) } };
  assert.equal(await mk(docs, [{ no: 'MC-0056', hall: 'm' }])('m'), 'MC-0061');
  assert.equal(JSON.parse(docs['costs/seq'].j).i, 210, 'other counters kept');
});
test('wizSubmit takes every new number from the server and waits (nothing saved) when it does not answer', () => {
  const w = seg('async function wizSubmit()', '/*DQG3*/');
  assert.ok(w.includes('x.no=await srvBkNo(hh)')); assert.ok(w.includes("x.cno=rcNo('c',await srvNo('c'))")); assert.ok(w.includes("pp.no=rcNo('i',await srvNo('i'))"));
  assert.ok(w.includes("const nn=rcNo('i',await srvNo('i'))")); assert.ok(!w.includes("nextNo('i')") && !w.includes("nextNo('c')"));
  assert.equal((w.match(/catch\(_\)\{wn\(\);w\._why=SVWHY&&SVWHY!=svOld\?SVWHY:'';wizWait\(w\);return\}/g) || []).length, 3);
  assert.ok(w.indexOf('wizNums(w,x)') < w.indexOf('srvBkNo'), 'a retry reuses the kept numbers first');
});
