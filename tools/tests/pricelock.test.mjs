// PXLOCK1 (owner approved 24/12/2026, «صلّح وثبّت الأسعار»): changing a price never reaches old bookings, old supplier dues or old wages. Sample data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*PXLOCK1-BEGIN'), j = HTML.indexOf('/*PXLOCK1-END*/');
assert.ok(i > 0 && j > i);
function rig() {
  const CFG = { p1: 25, canSell: 10, gat: 12, seas: [{ f: '2027-03-01', t: '2027-03-31', m: 30000 }] }, HALLS = { m: { p: 25000 }, l: { p: 15000 } }, AUDRAW = {}, saved = [], st = { day: '2026-12-24' };
  const B = [{ id: 'old', cts: '2026-12-01T10:00:00Z', date: '2027-02-01' }, { id: 'nocts', cd: '2026-12-05', date: '2027-02-02' }];
  let n = 0;
  const f = new Function('CFG', 'HALLS', 'B', 'AUDRAW', 'today', 'uid', 'db', 'dbw', HTML.slice(i, j) + ';return {pxB,pxD,cP,cC,adP,eR,eC,eDue,eSal,pxNote,hist:()=>PXH}')(CFG, HALLS, B, AUDRAW, () => st.day, () => 'u' + ++n, {}, async (c, k, v) => { saved.push([c, k, JSON.parse(v.j)]) });
  const change = (k, cur, next) => { AUDRAW[k] = 'j' + JSON.stringify(cur); return f.pxNote(k, next) };
  return { f, CFG, B, AUDRAW, saved, change, st };
}
const LATER = { id: 'later', cts: '2099-01-01T00:00:00Z', date: '2099-02-01' };
test('no history: every price is today\'s value', () => {
  const { f, B, CFG } = rig();
  assert.equal(f.cP(B[0], 'p1'), CFG.p1); assert.equal(f.cC(B[0], 'gat'), 12); assert.equal(f.adP({ id: 'x', p: 300 }, B[0]), 300);
  assert.equal(f.eDue({ id: 'w', r: 200, c: 2 }, '2026-12-01'), 400); assert.equal(f.eSal({ id: 'w', r: 6000 }, '2026-12'), 6000);
});
test('client prices: a booking made before the change keeps its price; a later or unsaved one takes the new price', () => {
  const { f, B, CFG, change, saved } = rig();
  assert.equal(change('cfg', { ...CFG }, { ...CFG, p1: 40 }), 1);
  CFG.p1 = 40;
  assert.equal(f.cP(B[0], 'p1'), 25); assert.equal(f.cP(B[1], 'p1'), 25, 'a booking with only its creation day is old too');
  assert.equal(f.cP({ id: 'old' }, 'p1'), 25, 'the edit form of a saved booking uses the saved booking\'s moment');
  assert.equal(f.cP(LATER, 'p1'), 40); assert.equal(f.cP({ hall: 'm' }, 'p1'), 40);
  assert.deepEqual(saved.map(s => [s[0], s[1], s[2].length, s[2][0].k, s[2][0].v]), [['costs', 'pxh', 1, 'c.p1', 25]], 'only the old value is kept, in its own document');
});
test('extras, hall and season prices are kept the same way', () => {
  const { f, B, CFG, change } = rig();
  change('ads', [{ id: 'dj', p: 3000, c: 2000 }], [{ id: 'dj', p: 3500, c: 2000 }]);
  assert.equal(f.adP({ id: 'dj', p: 3500 }, B[0]), 3000); assert.equal(f.adP({ id: 'dj', p: 3500 }, LATER), 3500);
  change('cfg', { ...CFG, halls: { m: { p: 25000 } } }, { ...CFG, halls: { m: { p: 27000 } }, seas: [{ f: '2027-03-01', t: '2027-03-31', m: 33000 }] });
  assert.equal(f.pxB('h.m', B[0], 27000), 25000); assert.equal(f.pxB('h.m', LATER, 27000), 27000); assert.equal(f.pxB('c.seas', B[0], [])[0].m, 30000);
});
test('costs, wages and salaries follow the date of the work, not the day of the change', () => {
  const { f, CFG, change } = rig();
  change('cfg', { ...CFG }, { ...CFG, gat: 15 }); CFG.gat = 15;
  assert.equal(f.cC({ date: '2026-12-23' }, 'gat'), 12); assert.equal(f.cC({ date: '2026-12-24' }, 'gat'), 15); assert.equal(f.cC({ date: '2027-02-01' }, 'gat'), 15);
  change('emp', [{ id: 'w', r: 200, c: 1 }, { id: 's', r: 6000 }], [{ id: 'w', r: 250, c: 1 }, { id: 's', r: 7000 }]);
  const w = { id: 'w', r: 250, c: 1 }, s = { id: 's', r: 7000 };
  assert.equal(f.eDue(w, '2026-12-10'), 200); assert.equal(f.eDue(w, '2026-12-25'), 250);
  assert.equal(f.eSal(s, '2026-11'), 6000); assert.equal(f.eSal(s, '2026-12'), 7000);
});
test('several changes: each booking gets the price of its own time', () => {
  const { f, CFG, change, st } = rig();
  st.day = '2027-01-10'; change('cfg', { ...CFG }, { ...CFG, gat: 14 }); st.day = '2027-02-10'; change('cfg', { ...CFG, gat: 14 }, { ...CFG, gat: 16 }); CFG.gat = 16;
  assert.deepEqual(['2027-01-05', '2027-01-20', '2027-03-01'].map(d => f.cC({ date: d }, 'gat')), [12, 14, 16]);
});
test('a cost that was empty takes the first real one; an unchanged save, another list or an unknown server copy records nothing', () => {
  const { f, CFG, change, AUDRAW, saved } = rig();
  change('ads', [{ id: 'n', p: 100, c: 0 }], [{ id: 'n', p: 100, c: 60 }]); assert.equal(f.pxD('a.n.c', '2026-12-01', 60), 60);
  const k = saved.length;
  assert.equal(change('cfg', { ...CFG }, { ...CFG }), 0); assert.equal(f.pxNote('exg', []), 0); delete AUDRAW.sup; assert.equal(f.pxNote('sup', [{ id: 'q', mf: 5 }]), 0); assert.equal(saved.length, k);
});
test('the history is recorded by sv() before the list, and is loaded, backed up and restored', () => {
  const s = HTML.slice(HTML.indexOf('async function sv('), HTML.indexOf('async function sv(') + 900);
  assert.match(s, /pxNote\(k,v\)/); assert.match(HTML, /px:PXH/); assert.match(HTML.match(/const LISTS=[^;]*/)[0], /pxh/);
});
