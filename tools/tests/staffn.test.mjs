// STAFFN1: the number of day workers (and their rate) changes from a chosen day. Invented data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*PXLOCK1-BEGIN'), j = HTML.indexOf('/*PXLOCK1-END*/');
const addD = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
function rig(e, day = '2027-01-02') {
  const EMP = [e], AUDRAW = { emp: 'j' + JSON.stringify(EMP) }; let n = 0;
  const f = new Function('CFG', 'HALLS', 'B', 'AUDRAW', 'today', 'uid', 'db', 'dbw', 'addD', HTML.slice(i, j) + ';return {eC,eR,eDue,empSet,empNext,empN0,pxNote,hist:()=>PXH}')({}, { m: { p: 1 }, l: { p: 1 } }, [], AUDRAW, () => day, () => 'u' + ++n, {}, async () => { }, addD);
  const save = () => { f.pxNote('emp', EMP) };
  return { f, set: (k, v, d) => { const r = f.empSet(e, k, v, d); save(); return r }, save, at: ds => ds.map(d => f.eC(e, d)) };
}
const w = o => ({ id: 'w', n: 'ستاف تجربة', t: 'd', r: 100, c: 4, h: 'm', l: [], ...o });
const DS = ['2026-12-30', '2026-12-31', '2027-01-02', '2027-01-09', '2027-01-10'];
test('from today: earlier weddings keep their number', () => { const g = rig(w()); assert.equal(g.set('c', 6, '2027-01-02'), true); assert.deepEqual(g.at(DS), [4, 4, 6, 6, 6]); assert.equal(g.f.hist().length, 1) });
test('from a past day, then the same number from an earlier one', () => { const g = rig(w()); g.set('c', 6, '2027-01-02'); g.set('c', 6, '2026-12-31'); assert.deepEqual(g.at(DS), [4, 6, 6, 6, 6]) });
test('from a coming day: nothing moves before it, it is announced, and saving the form without a change keeps it', () => {
  const e = w(), g = rig(e); g.set('c', 7, '2027-01-10'); assert.deepEqual(g.at(DS), [4, 4, 4, 4, 7]); assert.equal(g.f.empN0(e), 4); assert.deepEqual(g.f.empNext(e, 'c'), { d: '2027-01-10', v: 7 });
  assert.equal(g.set('c', 4, '2027-01-02'), false); assert.deepEqual(g.at(DS), [4, 4, 4, 4, 7]);
});
test('number and rate together', () => { const e = w(), g = rig(e); g.f.empSet(e, 'c', 5, '2026-12-31'); g.f.empSet(e, 'r', 120, '2026-12-31'); g.save(); assert.deepEqual(['2026-12-30', '2026-12-31'].map(d => g.f.eDue(e, d)), [400, 600]) });
test('a person with no number counts as one before the change; a rate that was empty still takes the first real one', () => {
  const g = rig(w({ c: undefined })); g.set('c', 3, '2027-01-02'); assert.deepEqual(g.at(DS), [1, 1, 3, 3, 3]);
  const e = w({ r: 0 }), h = rig(e); h.set('r', 90, '2027-01-02'); assert.equal(h.f.eR(e, '2026-12-30'), 90);
});
test('the button and the start day are the owner\'s', () => { assert.match(HTML, /\$\{S\.owner\?`<br><button class="btn btn-s btn-sm" style="margin:4px 0" data-act="empn"/); assert.match(HTML, /\$\{S\.owner&&id&&e\.t=='d'\?`<div data-sfr>/); assert.match(HTML, /if\(!S\.owner\|\|!e\|\|e\.t!='d'\)return/) });
