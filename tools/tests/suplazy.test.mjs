// SUPLAZY1: the suppliers screen's long lists are built when opened. Runs the app's own renderView and lazy-list helpers on a tiny fake page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const k = HTML.indexOf('const LZ=new Map();'), helpers = HTML.slice(k, HTML.indexOf('\nfunction vSup(', k));
const r0 = HTML.indexOf('function renderView(soft){'), rv = HTML.slice(r0, HTML.indexOf('\n\n/* files */', r0));
const views = [...rv.match(/const html=\(\{([^}]*)\}/)[1].matchAll(/:(v[A-Za-z]+)/g)].map(m => m[1]).filter(n => n !== 'vSup');
function page() {
  let toggle = null, draws = 0;
  const document = { addEventListener: (n, f) => { if (n === 'toggle') toggle = f }, activeElement: null, getElementById: () => null };
  const v = { _last: '', dets: [], childElementCount: 0,
    set innerHTML(h) { draws++; this._h = h; this.childElementCount = 1;
      this.dets = [...h.matchAll(/<details[^>]*data-lz="([^"]+)"/g)].map(m => { const b = { innerHTML: '' }; return { dataset: { lz: m[1] }, open: false, querySelector: () => b, body: b } }) },
    get innerHTML() { return this._h },
    querySelectorAll: () => v.dets };
  const DATA = { rows: ['أ', 'ب'] };
  const S = { ready: true, route: 'suppliers', slow: false, mode: 'db', owner: true };
  const vSup = () => '<div>' + lzDet('l:s1', 'الحركات (' + DATA.rows.length + ')', () => DATA.rows.map(x => '<p>' + x + '</p>').join('')) + '</div>';
  const f = new Function('document', 'S', 'DATA', '$', 'esc', 'edaClr', views.join(','),
    helpers + '\nconst vSup=' + vSup.toString() + ';\nconst skel=()=>"";const drawRev=()=>{},paintList=()=>{},paintClients=()=>{},paintSugg=()=>{};\n' + rv + '\nreturn renderView');
  const renderView = f(document, S, DATA, () => v, String, () => {}, ...views.map(() => () => ''));
  const open = d => { d.open = true; toggle({ target: d }) };
  return { v, DATA, renderView, open, draws: () => draws };
}
test('a closed list carries no rows, and an unchanged screen is not drawn again', () => {
  const p = page();
  p.renderView(false); p.renderView(true); p.renderView(true);
  assert.equal(p.draws(), 1);
  assert.doesNotMatch(p.v.innerHTML, /<p>/);
  p.open(p.v.dets[0]); assert.equal(p.v.dets[0].body.innerHTML, '<p>أ</p><p>ب</p>');
});
test('an open list shows a changed row even when the count is the same, without redrawing the screen', () => {
  const p = page(); p.renderView(false); p.open(p.v.dets[0]);
  p.DATA.rows[1] = 'ج'; p.renderView(true);
  assert.equal(p.draws(), 1); assert.ok(p.v.dets[0].open);
  assert.equal(p.v.dets[0].body.innerHTML, '<p>أ</p><p>ج</p>');
});
test('when the count changes the screen is redrawn and the open list comes back open with the new rows', () => {
  const p = page(); p.renderView(false); p.open(p.v.dets[0]);
  p.DATA.rows.push('د'); p.renderView(true);
  assert.equal(p.draws(), 2); assert.ok(p.v.dets[0].open);
  assert.equal(p.v.dets[0].body.innerHTML, '<p>أ</p><p>ب</p><p>د</p>');
  assert.match(p.v.innerHTML, /الحركات \(3\)/);
});
test('the suppliers screen uses it for both long lists with fixed keys', () => {
  const i = HTML.indexOf('function vSup('), v = HTML.slice(i, HTML.indexOf('\nfunction ', i + 20));
  assert.match(v, /lzDet\('w:'\+\(x\.id\|\|x\.n\),'الأفراح المرتبطة بيه \('\+L\.length\+'\)',\(\)=>L\.map/);
  assert.match(v, /lzDet\('l:'\+\(x\.id\|\|x\.n\),'الحركات \('\+x\.l\.length\+'\)',\(\)=>x\.l\.map/);
  assert.doesNotMatch(v, /<summary>الحركات/);
});
