// COSTMRG1 (2026-12-23): two office PCs saving the same list (expenses, suppliers, WhatsApp marks) in the same minute: the second save no longer wipes the first one's line.
import test from 'node:test';
import A from 'node:assert/strict';
import { between } from './lib.mjs';
const MERGE = between('function obxMerge(c,d,base,mine,srv)', 'm.forEach(x=>{const k=obxK(x);if(seen.has(k))return;if(b&&BM.has(k))return;out.push(x)});return out}');
const FLUSH = between('let obxBusy=false,obxRo=false;', 'finally{obxBusy=false;try{netBar()}catch(_){}}}');
function run(OBX, store) {
  const db = { collection: (c) => ({ doc: (d) => ({ set: async (v) => { store.set(c + '/' + d, v) }, delete: async () => {}, get: async () => (store.has(c + '/' + d) ? { exists: true, data: () => store.get(c + '/' + d) } : { exists: false }) }) }) };
  const { obxMerge } = new Function(MERGE + ';return {obxMerge}')();
  const g = { OBX, db, window: {}, obxSave() {}, tmo: (p) => p, obxMerge, awDiag() {}, obxHeal() {}, obxRestTry: async () => false, diagPut() {}, devKey: () => 'x', toast() {}, netBar() {}, S: {}, paintShell() {}, Date, obxLate() {}, obxIdle: () => false };
  const names = Object.keys(g);
  return new Function(...names, FLUSH + '\nreturn obxFlush;')(...names.map((n) => g[n]))();
}
test('a fresh expense save merges with a line another PC added a moment before', async () => {
  const store = new Map([['costs/exg', { j: JSON.stringify([{ id: 'a', a: 100 }, { id: 'b', a: 200 }]) }]]);
  const OBX = [{ c: 'costs', d: 'exg', b: { j: JSON.stringify([{ id: 'a', a: 100 }]) }, v: { j: JSON.stringify([{ id: 'a', a: 100 }, { id: 'c', a: 300 }]) }, t: Date.now() }];
  await run(OBX, store);
  A.deepStrictEqual(JSON.parse(store.get('costs/exg').j).map((x) => x.id).sort(), ['a', 'b', 'c']);
  A.equal(OBX.length, 0);
});
test('a delete made here still wins over the old copy', async () => {
  const store = new Map([['costs/exg', { j: JSON.stringify([{ id: 'a', a: 100 }, { id: 'b', a: 200 }]) }]]);
  const OBX = [{ c: 'costs', d: 'exg', b: { j: JSON.stringify([{ id: 'a', a: 100 }, { id: 'b', a: 200 }]) }, v: { j: JSON.stringify([{ id: 'b', a: 200 }]) }, t: Date.now() }];
  await run(OBX, store);
  A.deepStrictEqual(JSON.parse(store.get('costs/exg').j).map((x) => x.id), ['b']);
});
test('bookings are unchanged (their own server-confirmed path)', async () => {
  const store = new Map([['bookings/x', { a: 1, b: 2 }]]);
  await run([{ c: 'bookings', d: 'x', b: { a: 1 }, v: { a: 5 }, t: Date.now() }], store);
  A.deepStrictEqual(store.get('bookings/x'), { a: 5 });
});
