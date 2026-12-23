// RBRELOAD1 (2026-12-23): after a rollback the live site is OLDER than what an open PC runs; the PC reloads (same guards as an update) once it saw that twice in a row.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*RBRELOAD1'), line = HTML.slice(i, HTML.indexOf('if(!(lv>APPV))return;', i));
test('older live version: counted, and only the second check in a row asks for the reload', () => {
  const run = new Function('lv', 'APPV', 'window', line.replace(/^\/\*RBRELOAD1[\s\S]*?\*\//, '') + 'return "go-on"');
  const w = {};
  assert.equal(run(100, 200, w), undefined); assert.ok(!w.__mcDownGo);
  assert.equal(run(100, 200, w), undefined); assert.equal(w.__mcDownGo, 100);
  assert.equal(run(300, 200, w), 'go-on'); assert.equal(w.__mcDownGo, 0, 'a newer one clears it');
  assert.equal(run(100, 200, w), undefined); assert.ok(!w.__mcDownGo, 'count starts again');
});
test('the reload loop accepts it, with every normal guard still in front of the reload', () => {
  const a = HTML.indexOf('const x=APVX,down='), seg = HTML.slice(a, HTML.indexOf('appReload()', a));
  assert.match(seg, /if\(!down&&\(!x\|\|!\(\+x\.v>APPV\)\)\)return;/);
  for (const g of ["localStorage.getItem('appvRl')", 'window.__lastAct', 'window.__mcBusy', 'OBX.some']) assert.ok(seg.includes(g), g);
});
