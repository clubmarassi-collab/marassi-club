// APVPRN1 (2026-12-23): once the owner approves a held contract, the office PC (desktop program) of the person who made the booking prints it by itself, once in total.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('function apvAutoPrint('), src = HTML.slice(i, HTML.indexOf("document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-appr]')", i));
const mk = (ua, owner = false) => { const st = { pr: [], sv: 0 }; const env = { S: { owner }, navigator: { userAgent: ua }, meName: () => 'نسمة', pendOwn: (b) => !!b.discReq, NTF: {}, sv: async () => { st.sv++ }, printC: (b) => st.pr.push(b.no) };
  return { st, env, f: new Function(...Object.keys(env), src + ';return apvAutoPrint')(...Object.values(env)) } };
const item = (cu = 'نسمة', extra = {}) => ({ k: 'd|b1|t1', pr: 1, b: { no: 'MC-1', cu, ...extra }, nx: '' });
test('creator on the desktop program: prints once, even if seen again or by another PC', () => {
  const { st, env, f } = mk('Mozilla Electron/33'); const x = item();
  f([x]); f([item()]); assert.deepEqual(st.pr, ['MC-1']); assert.ok(env.NTF['apvprn|d|b1|t1']); assert.match(x.nx, /اتبعت للطابعة/);
});
test('not on a browser/phone, not for the owner, not for someone else\'s booking, not while still held, not for refusals', () => {
  assert.equal((() => { const r = mk('Mozilla iPhone'); r.f([item()]); return r.st.pr.length })(), 0);
  assert.equal((() => { const r = mk('Electron', true); r.f([item()]); return r.st.pr.length })(), 0);
  assert.equal((() => { const r = mk('Electron'); r.f([item('غادة')]); return r.st.pr.length })(), 0);
  assert.equal((() => { const r = mk('Electron'); r.f([item('نسمة', { discReq: 5000 })]); return r.st.pr.length })(), 0);
  assert.equal((() => { const r = mk('Electron'); const x = item(); delete x.pr; r.f([x]); return r.st.pr.length })(), 0);
});
test('the approval bar calls it before drawing', () => {
  const a = HTML.indexOf('function apprScan()'), b = HTML.slice(a, HTML.indexOf('\n}', a) > 0 ? a + 6000 : a + 6000);
  assert.ok(b.indexOf('apvAutoPrint(nw)') > 0 && b.indexOf('apvAutoPrint(nw)') < b.indexOf("getElementById('apprbar')"));
});
test('MREPOFF1: the stop-all-sending switch also stops the daily report', () => {
  assert.match(HTML, /!mrepOn\(\)\|\|\(NTF&&NTF\.sendOff\)\)return;\/\*MREPOFF1/);
});
