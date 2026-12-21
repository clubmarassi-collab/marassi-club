// Owner brain «MARASSI · CORE» look (owner liked the preview 20/12): real data only, nearby-halls radar from Google Maps, motion off with Reduce Motion.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*BRAIN1'), j = HTML.indexOf('/*BRAIN1-END*/', i), code = HTML.slice(i, j);
test('NEXUS look (21/12) with core, mic, radar, P&L chart, occupancy map; still owner-only and read-only', () => {
  for (const s of ['MARASSI ◈ NEXUS', 'id="nxcore"', 'nx-mic', 'nx-radar', 'function plSvg', 'function occMap', 'prefers-reduced-motion:reduce']) assert.ok(code.includes(s), s);
  assert.ok(/S&&S\.owner&&!S\.readonly/.test(code));
  assert.ok(!/\bput\(|\bdel\(|dbw\(|setCost\(/.test(code));
  assert.ok(!/تجريبي|demo/i.test(code.slice(code.indexOf('function paint('), code.indexOf("document.addEventListener('click'"))), 'no demo numbers in the live screen');
});
test('nearby halls: 12 from Google Maps, Marassi in the middle, open state from posted hours', () => {
  const m = code.match(/const MKD=(\[[\s\S]*?\]\]);/); assert.ok(m); const MKD = eval(m[1]);
  assert.equal(MKD.length, 12); assert.equal(MKD[0][1], 'مراسي'); assert.equal(MKD[0][5], 4.3); assert.equal(MKD[0][6], 303);
  for (const r of MKD) { const dx = (r[4] - MKD[0][4]) * 96.4, dy = (r[3] - MKD[0][3]) * 111.2; assert.ok(Math.hypot(dx, dy) < 22, r[0] + ' inside the 22 km radar') }
});
