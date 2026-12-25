// CTSFIX2 (waits for the owner): a booking whose «made at» came from a later edit (it holds a payment entered before that time) is priced as made on its contract day. Before/after on made-up data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*PXLOCK1-BEGIN'), j = HTML.indexOf('/*PXLOCK1-END*/');
const sN = HTML.indexOf('const seasNew='), seasNew = HTML.slice(sN, HTML.indexOf(';', sN) + 1);
function rig(B) {
  const CFG = { p1: 300, seas: [] }, HALLS = { m: { p: 25000 }, l: { p: 15000 } }, AUDRAW = {};
  const f = new Function('CFG', 'HALLS', 'B', 'AUDRAW', 'today', 'uid', 'db', 'dbw', HTML.slice(i, j) + ';' + seasNew + ';return {cP,pxNote,seasNew,bkMade}')(CFG, HALLS, B, AUDRAW, () => '2026-12-25', () => 'u1', null, async () => {});
  return { f, CFG, AUDRAW };
}
const edited = { id: 'e', cd: '2026-11-20', cts: '2026-12-24T20:00:00Z', date: '2027-04-10', pays: [{ d: '2026-11-20', a: 5000, ts: '2026-11-20T11:00:00Z' }] };
const paper = { id: 'p', cd: '2026-11-01', cts: '2026-12-10T12:00:00Z', date: '2027-05-01', pays: [{ d: '2026-11-01', a: 5000, ts: '2026-12-10T12:01:00Z' }] };
const normal = { id: 'n', cd: '2026-12-02', cts: '2026-12-02T09:00:00Z', date: '2027-03-15', pays: [] };
test('before/after: only the booking with a payment entered before its «made at» goes back to its old prices and season', () => {
  const B = [edited, paper, normal]; const { f, CFG, AUDRAW } = rig(B);
  AUDRAW.cfg = 'j' + JSON.stringify({ ...CFG }); f.pxNote('cfg', { ...CFG, p1: 350 }); CFG.p1 = 350; // price change on 25/12 (after all three «made at»)
  assert.deepEqual(B.map((b) => f.cP(b, 'p1')), [300, 300, 300]);
  const season = { at: '2026-12-12T22:22:00Z' };
  // before CTSFIX2 the edited booking counted as made 24/12, so it took the season that began 12/12
  assert.equal(String(edited.cts) >= season.at, true);
  assert.deepEqual(B.map((b) => f.seasNew(b, season)), [false, false, false], 'after: the edited one is back to before the season; the paper one (typed 10/12) and the normal one stay as they were');
  assert.equal(f.bkMade(edited), '2026-11-20T23:59:59'); assert.equal(f.bkMade(paper), paper.cts); assert.equal(f.bkMade(normal), normal.cts);
});
