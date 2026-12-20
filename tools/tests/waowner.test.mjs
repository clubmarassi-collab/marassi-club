// Owner 20/12: client numbers are checked on WhatsApp only by the owner's PC (DESKTOP-UM19QKO), at once for a number typed now; staff PCs never open WhatsApp for a check.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const run0 = (() => { const i = HTML.indexOf('async function wkqRun0('); return HTML.slice(i, HTML.indexOf('\ndocument.addEventListener', i)) })();
test('only the owner PC checks', () => {
  assert.match(HTML, /const WKPC='DESKTOP-UM19QKO';function wkOwnPc\(\)\{try\{return String\(localStorage\.getItem\('mcpcname'\)\|\|''\)\.toUpperCase\(\)==WKPC\}/);
  assert.ok(run0.indexOf("if(!wkOwnPc()){wkqWhy('owner-pc');return}") > 0);
  assert.ok(run0.indexOf("if(!wkOwnPc())") < run0.indexOf('wakTry(d,WKQ[d]'), 'gate comes before the WhatsApp check');
  const i = HTML.indexOf('async function wakTick('); assert.match(HTML.slice(i, i + 200), /if\(!wkOwnPc\(\)\)return;/);
});
test('a number typed now skips the idle wait and the turn; background checks keep them', () => {
  assert.match(run0, /if\(!fw\)\{const iv=await pcIdleS\(\);if\(iv<WKIDLE\)\{wkqWhy\('busy '\+iv\+'s'\);return\}if\(!\(await waLease\(WKIDLE\)\)\)\{wkqWhy\('lease'\);return\}\}/);
});
test('wkOwnPc reads the learned PC name', () => {
  const i = HTML.indexOf("const WKPC="), f = HTML.slice(i, HTML.indexOf('\nfunction myPcName', i));
  for (const [v, want] of [['DESKTOP-UM19QKO', true], ['desktop-um19qko', true], ['DESKTOP-TEHV4CL', false], ['', false]]) {
    const ls = { getItem: () => v }; assert.equal(new Function('localStorage', f + ';return wkOwnPc()')(ls), want, v);
  }
});
test('staff see that it is the owner PC that checks', () => { assert.match(HTML, /⏳ كمبيوتر المالك بيتأكد إن الرقم عليه واتساب/); assert.match(HTML, /كمبيوتر المالك مش بيرد \(يمكن مقفول أو النت فاصل عنده\)/) });
