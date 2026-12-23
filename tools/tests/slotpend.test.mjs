// slotPendTick (2026-12-13): a booking saved on weak internet is confirmed when the server answers,
// or kept pending with slotClash when its slot is taken. Uses the exact block from index.html with stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const i = html.indexOf('/*LATENO1 '), j = html.indexOf('\nsetInterval(()=>{try{slotPendTick()', i);
const blk = html.slice(i, j);
function mk(B, claim) {
  const logs = [], puts = [];
  const env = { B, db: {}, window: {}, dvAlert: async () => {}, OFF: () => false, navigator: { onLine: true }, clean: (o) => JSON.parse(JSON.stringify(o)),
    slotKey: (x) => (x.hall || 'm') + '_' + x.date + '_' + (x.per == 'd' ? 'd' : 'e'),
    slotClaim: async (db, b) => claim(b), HALLS: { m: { n: 'M' }, l: { n: 'L' } }, perN: (p) => (p == 'd' ? 'نهاري' : 'مسائي'),
    put: async (b) => { puts.push(b); const k = B.findIndex((x) => x.id == b.id); B[k] = b; }, lg: (a) => logs.push(a), rcNo: (k, n) => k + n, nextNo: async () => 1 };
  const f = new Function(...Object.keys(env), blk + '\nreturn slotPendTick;')(...Object.values(env));
  return { f, logs, puts };
}
const bk = (id, o = {}) => ({ id, no: 'MC-' + id, gn: 'x', hall: 'm', date: '2027-01-10', per: 'e', st: 'مبدئي', ...o });
test('free slot → pending flag removed', async () => {
  const B = [bk('1', { slotPend: 't' })]; const t = mk(B, () => 'ok'); await t.f();
  assert.equal(B[0].slotPend, undefined); assert.equal(t.puts.length, 1);
});
test('still no server → stays pending, nothing written', async () => {
  const B = [bk('1', { slotPend: 't' })]; const t = mk(B, () => 'net'); await t.f();
  assert.equal(B[0].slotPend, 't'); assert.equal(t.puts.length, 0);
});
test('taken on server → slotClash saved once', async () => {
  const B = [bk('1', { slotPend: 't' })]; const t = mk(B, () => ({ no: 'MC-9', gn: 'y' }));
  await t.f(); await t.f();
  assert.equal(B[0].slotPend, 't'); assert.equal(B[0].slotClash.no, 'MC-9'); assert.equal(t.puts.length, 1);
});
test('local confirmed booking on same slot → clash without asking server', async () => {
  let asked = 0; const B = [bk('2'), bk('1', { slotPend: 't' })]; const t = mk(B, () => { asked++; return 'ok'; });
  await t.f(); assert.equal(asked, 0); assert.equal(B[1].slotClash.no, 'MC-2');
});
test('cancelled or other slot untouched', async () => {
  const B = [bk('1', { slotPend: 't', st: 'ملغي' })]; const t = mk(B, () => 'ok'); await t.f();
  assert.equal(t.puts.length, 0);
});
