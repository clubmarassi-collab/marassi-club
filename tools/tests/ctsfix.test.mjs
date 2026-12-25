// CTSFIX1: saving an edit to an old booking that has no «made at» no longer writes one, so its prices and season stay as they were. Sample data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const line = HTML.split('\n').find((l) => /x\.cts=new Date\(\)\.toISOString\(\);x\.cu=meName\(\)/.test(l));
const stamp = new Function('x', 'saved', 'meName', line.trim() + ';return x');
const i = HTML.indexOf('/*PXLOCK1-BEGIN'), j = HTML.indexOf('/*PXLOCK1-END*/');
const sN = HTML.indexOf('const seasNew='), seasNew = HTML.slice(sN, HTML.indexOf(';', sN) + 1);
function rig(B) {
  const CFG = { p1: 25, p2: 35, seas: [] }, HALLS = { m: { p: 25000 }, l: { p: 15000 } }, AUDRAW = {};
  const f = new Function('CFG', 'HALLS', 'B', 'AUDRAW', 'today', 'uid', 'db', 'dbw', HTML.slice(i, j) + ';' + seasNew + ';return {pxB,cP,pxNote,seasNew}')(CFG, HALLS, B, AUDRAW, () => '2026-12-24', () => 'u1', null, async () => {});
  return { f, CFG, AUDRAW };
}
test('the stamp is written for a new booking only', () => {
  assert.ok(/!saved/.test(line), 'the line checks the booking is new');
  assert.ok(stamp({}, false, () => 'نسمة').cts, 'new booking gets its «made at»');
  const old = stamp({ id: 'o', cd: '2026-11-20' }, true, () => 'غادة');
  assert.equal(old.cts, undefined); assert.equal(old.cu, undefined, 'the editor is not written as the maker');
  assert.equal(stamp({ cts: '2026-11-20T10:00:00Z', cu: 'نسمة' }, true, () => 'غادة').cu, 'نسمة');
});
test('saving an old booking without a change keeps every price and the season as before', () => {
  const B = [{ id: 'a', cd: '2026-11-20', date: '2027-04-10', hall: 'm' }, { id: 'b', cd: '2026-12-01', date: '2027-02-01', hall: 'l' }, { id: 'c', cts: '2026-12-02T09:00:00Z', cd: '2026-12-02', date: '2027-03-15', hall: 'm' }];
  const { f, CFG, AUDRAW } = rig(B);
  AUDRAW.cfg = 'j' + JSON.stringify({ ...CFG }); f.pxNote('cfg', { ...CFG, p1: 30, p2: 40 }); CFG.p1 = 30; CFG.p2 = 40; // a price change on 24/12
  const season = { at: '2026-12-12T22:22:00Z' };
  const before = B.map((b) => [f.cP(b, 'p1'), f.cP(b, 'p2'), f.seasNew(b, season)]);
  const after = B.map((b) => { const x = stamp({ ...b }, true, () => 'غادة'); return [f.cP(x, 'p1'), f.cP(x, 'p2'), f.seasNew(x, season)] });
  assert.deepEqual(after, before);
  assert.deepEqual(before.map((r) => r[0]), [25, 25, 25], 'all three were made before the change');
  assert.deepEqual(before.map((r) => r[2]), [false, false, false], 'none of the three takes the season that began 12/12');
});
test('the accounts check counts, without names: «sure» (a payment entered before the stamp) apart from «needs a look»', () => {
  const k = HTML.indexOf('function auditIssues(){'), seg = HTML.slice(k, k + 5000), part = seg.slice(seg.indexOf('CTSFIX1'), seg.indexOf('act.forEach(b=>{const t=total(b)'));
  assert.match(part, /sure=P\(b\)\.some\(p=>p&&p\.ts&&Date\.parse\(p\.ts\)<c0-60000\)/);
  assert.match(part, /total\(\{\.\.\.b,cts:b\.cd\+'T23:59:59'\}\)/);
  assert.match(part, /حجوزات اتكتبلها وقت إنشاء من تعديل بعد ما اتعملت/); assert.match(part, /ومحتاجة مراجعة/);
  assert.ok(!/b\.gn|bk\(b\)/.test(part), 'no names');
});
