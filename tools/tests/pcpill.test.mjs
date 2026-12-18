// 2026-12-18: «السيستم مفتوح … من المتصفح» showed on every PC because the beat looked for window.DESK (DESK is a top-level let).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
test('office PC beat reads the real DESK, not window.DESK', () => {
  assert.ok(!HTML.includes('window.DESK&&DESK.childProcess'));
  assert.ok(HTML.includes("const app=!!((typeof DESK!='undefined'&&DESK&&DESK.childProcess)"));
  // a top-level let is not on window: the old check could never be true
  const f = new Function("let DESK={childProcess:{}};const w={};return [!!(w.DESK&&DESK.childProcess), !!(typeof DESK!='undefined'&&DESK&&DESK.childProcess)]");
  assert.deepEqual(f(), [false, true]);
});
test('browser note says the official number still sends', () => {
  assert.ok(HTML.includes('الإرسال من الرقم الرسمي شغال عادي، بس الطباعة الأوتوماتيك محتاجة برنامج Marassi Club'));
});
test('program counts by its own bridge or Electron, and the beat carries the version', () => {
  assert.ok(HTML.includes("||window.__mcDesk||/Electron\\//.test(navigator.userAgent));"));
  assert.ok(HTML.includes("v:typeof APPV!='undefined'?APPV:0})"));
});
test('no «from the browser» note while the PCs still run the old beat (no v)', () => {
  assert.ok(HTML.includes("${(on.some(x=>x.app)||!on.some(x=>x.v))?'':"));
  const note = on => (on.some(x=>x.app)||!on.some(x=>x.v)) ? '' : 'browser';
  assert.equal(note([{app:0},{app:0},{app:0}]), '');          // old code on all 3 PCs: unknown, no false note
  assert.equal(note([{app:1,v:1},{app:0}]), '');               // a program PC is open
  assert.equal(note([{app:0,v:1}]), 'browser');                // new code, really a browser
});
