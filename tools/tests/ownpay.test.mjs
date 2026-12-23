// OWNPAY1 owner 23/12/2026: an expense the owner paid from his own pocket must not push the accountant's cash (or the office safe) below zero.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const grab = (start) => { const i = HTML.indexOf(start); assert.ok(i >= 0, start); let j = HTML.indexOf(';', i); return HTML.slice(i, j + 1); };
const src = ['const ownOut=', 'const fsOut=', 'const cusHand=', 'const cusSweep=', 'const cusOpen='].map(grab).join('\n');
const mk = (EXG) => new Function('EXG', 'CUS', 'CFG', 'chIn', 'chOut', src + '\nconst cusBal=u=>cusOpen()+chIn("cash",u)-chOut("cash",u)+cusHand(u)-cusSweep(u)+fsOut(u)+ownOut(u);\nconst drawerCash=u=>(+((CFG.open||{}).cash)||0)+cusSweep(u)-cusHand(u)-fsOut(u);\nreturn {cusBal,drawerCash,ownOut};')(
  EXG, [], { open: {} }, () => 0, () => EXG.filter((e) => (e.mt || 'cash') === 'cash').reduce((t, e) => t + e.a, 0));
test('owner-paid cash expense: accountant and office safe stay at zero, the expense still counts', () => {
  const r = mk([{ d: '2026-12-23', a: 1500, mt: 'cash', own: 1 }]);
  assert.equal(r.cusBal(), 0); assert.equal(r.drawerCash(), 0); assert.equal(r.ownOut(), 1500);
});
test('the old two places still work: from the accountant goes negative there, from the safe goes negative there', () => {
  assert.equal(mk([{ d: '2026-12-23', a: 1500, mt: 'cash' }]).cusBal(), -1500);
  const s = mk([{ d: '2026-12-23', a: 1500, mt: 'cash', fs: 1 }]); assert.equal(s.cusBal(), 0); assert.equal(s.drawerCash(), -1500);
});
test('the form and the expense list offer «المالك من جيبه»', () => {
  assert.ok(HTML.includes('<option value="own">المالك من جيبه</option>'));
  assert.ok(HTML.includes("if(fd.get('fs')=='own')o.own=1;else o.fs=1"));
  assert.ok(/const nx=o\.own\?'cus':o\.fs\?'own':'fs'/.test(HTML));
  assert.ok(/chBal=\(ch,upto\)=>[^;]*cusOpen\(\)\+ownOut\(upto\)/.test(HTML));
});
