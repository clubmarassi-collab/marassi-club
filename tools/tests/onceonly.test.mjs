// ONCE1 (31/12/2026): on a weak line the same thing was entered again and recorded twice. Runs the app's own block. All names and amounts are invented.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const cut = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return HTML.slice(i, j) };
const store = () => { const m = {}; return { getItem: k => k in m ? m[k] : null, setItem: (k, v) => { m[k] = String(v) } } };
const src = cut('const ONC_MIN=30', 'function oncBox(') + cut('function oncPairs(', "try{document.head.insertAdjacentHTML('beforeend','<style>.oncb");
const env = { EXG: [], OTH: [], EMP: [], SUP: [], FIX: [], TRF: [], CUS: [], HOME: [], ELC: [], LOC: [], B: [], FORMS: null };
const f = new Function(...Object.keys(env), 'localStorage', 'METERS', src + ';return {oncRows,oncFind,oncSame,oncPairs,oncKeep,oncHold,oncT}')(...Object.values(env), store(), { m: 'عداد' });
const at = m => new Date(Date.now() - m * 6e4).toISOString(), D = '2026-12-20';
const x = (a, i, m, no, o) => ({ id: no, cat: 'أخرى', i, a, d: D, ts: at(m), no, u: 'تجربة', ...o });
const rows = o => f.oncRows(o), one = o => rows({ exg: [o] })[0];
test('the same item, person, amount and day within 30 minutes is found, whatever the spelling; another amount, person, day or an old one is not', () => {
  const L = rows({ exg: [x(1250, 'ورق تجربة', 5, 'V-2')] }), c = (a, i, d = D, cat = 'أخرى') => [{ ...one(x(a, i, 0, '', { d, cat })) }];
  assert.equal(f.oncFind(c(1250, 'ورق تجربه '), L).no, 'V-2'); assert.equal(f.oncFind(c(1250, ''), L).no, 'V-2');
  assert.equal(f.oncFind(c(1251, 'ورق تجربة'), L), null); assert.equal(f.oncFind(c(1250, 'بند آخر'), L), null); assert.equal(f.oncFind(c(1250, 'ورق تجربة', '2026-12-21'), L), null); assert.equal(f.oncFind(c(1250, 'ورق تجربة', D, 'منظفات'), L), null);
  assert.equal(f.oncFind(c(1250, 'ورق تجربة'), rows({ exg: [x(1250, 'ورق تجربة', 31, 'V-2')] })), null);
  assert.equal(f.oncFind(c(1250, 'ورق تجربة'), L, ['V-2']), null, 'the try that is being finished is not asked about');
});
test('one person paid for two weddings, two people paid alike, and the loan part of a wage are not the same thing', () => {
  const l = (no, o) => ({ d: D, a: 200, k: 'day', no, ts: at(2), mt: 'cash', ...o });
  assert.equal(f.oncPairs(rows({ emp: [{ id: 'e1', n: 'أ', l: [l('V-1', { bid: 'b1' }), l('V-2', { bid: 'b2' })] }, { id: 'e2', n: 'ب', l: [l('V-3', { bid: 'b1' })] }] })).length, 0);
  assert.equal(rows({ emp: [{ id: 'e1', n: 'أ', l: [l('', { mt: 'loan' })] }] }).length, 0);
});
test('the owner list pairs what was recorded twice within half an hour, keeps chains together, and changes nothing', () => {
  const E = [x(1250, 'بند', 100, 'V-1'), x(1250, 'بند', 96, 'V-2'), x(1250, 'بند', 70, 'V-3'), x(1250, 'بند', 20, 'V-4'), x(90, 'غيره', 99, 'V-5')], B = [{ id: 'b1', gn: 'تجربة', no: 'MC-9001', pays: [{ d: D, a: 500, no: 'R-1', ts: at(50) }, { d: D, a: 500, no: 'R-2', ts: at(45) }] }], j = JSON.stringify([E, B]);
  const P = f.oncPairs(rows({ exg: E, B })); assert.deepEqual(P.map(L => L.map(z => z.no).join()).sort(), ['R-1,R-2', 'V-1,V-2,V-3']); assert.equal(JSON.stringify([E, B]), j);
});
test('goods lines carry no time: the same goods twice on one day are shown, on two days not', () => {
  const s = d2 => rows({ sup: [{ id: 's1', n: 'مورد', l: [{ d: D, k: 'b', it: 'can', q: 24, a: 300, i: '' }, { d: d2, k: 'b', it: 'can', q: 24, a: 300, i: '' }] }] });
  assert.equal(f.oncPairs(s(D)).length, 1); assert.equal(f.oncPairs(s('2026-12-22')).length, 0);
});
test('a payment not confirmed yet keeps its receipt number for the next try, and drops it once it is in', () => {
  f.oncHold('b1|1250', { no: 'R-9' }); assert.equal(f.oncKeep('b1|1250').no, 'R-9'); assert.equal(f.oncKeep('b1|1251'), null); f.oncHold('b1|1250'); assert.equal(f.oncKeep('b1|1250'), null);
});
test('a late landing is stopped, the question comes before anything is recorded, and the forms that never shut are shut', () => {
  const c = cut('async function bkCommit(', '/* a try that timed out'); assert.equal(c.split("if(dead)throw new Error('late')").length, 3); assert.match(c, /dead=1;o2\.dead=1;\s*\n\s*BKERR=/); assert.match(HTML, /if\(o\.dead\)return false;if\(o\.del\)/);
  assert.ok(HTML.indexOf("addEventListener('submit',e=>{const f=e.target;if(!f||!ONC_F.has(f.id))return;") > 0); assert.equal(HTML.split('!oncShut(f)').length - 1, 4);
  assert.ok(!/— الدفعة لسه ما اتسجلتش ومفيش إيصال اتطبع\. جرّب تاني\.';btn/.test(cut("const pk=b.id+'|'+a;", 'lg(')));
});
/* a try again after the day or the way of paying was corrected: runs the form's own lines */
const fdOf = m => ({ get: k => m[k] ?? null });
test('one hall: a payment that never got in takes the corrected day; one already in keeps what is recorded', () => {
  const body = cut("{const h0=np&&P(", 'if(!np){let n;'), go = (np, pays, m, pre) => new Function('np', 'B', 'P', 'b', 'CH', 'fd', 'today', 'prePayD', body + 'return np')(np, [{ id: 'b1', pays }], b => b.pays, { id: 'b1' }, ['cash', 'insta'], fdOf(m), () => '2026-12-31', d => pre == d);
  const kept = { d: '2026-12-30', a: 1250, mt: 'cash', no: 'R-2', pre: 1 }, m = { date: '2026-12-31', method: 'insta' };
  assert.deepEqual(go({ ...kept }, [], m), { d: '2026-12-31', a: 1250, mt: 'insta', no: 'R-2' }); assert.equal(go({ ...kept, pre: 0 }, [], { ...m, date: '2026-12-29' }, '2026-12-29').pre, 1);
  assert.deepEqual(go({ ...kept }, [{ ...kept, d: '2026-12-30' }], m), kept);
});
test('two halls: the corrected day is taken only while neither half is recorded', () => {
  const body = cut('{const rec=[[b.id,K.n1]', "oncHold(b.id+'|'+a,K);"), go = (p1, p2) => new Function('K', 'f', 'B', 'P', 'b', 'pb', 'CH', 'fd', 'today', body + 'return K')({ n1: 'R-2', n2: 'R-3', d: '2026-12-30', mt: 'cash', s1: 700 }, {}, [{ id: 'b1', pays: p1 }, { id: 'b2', pays: p2 }], b => b.pays, { id: 'b1' }, { id: 'b2' }, ['cash', 'insta'], fdOf({ date: '2026-12-31', method: 'insta' }), () => '2026-12-31');
  assert.equal(go([], []).d, '2026-12-31'); assert.equal(go([], []).mt, 'insta'); assert.equal(go([], []).s1, 700);
  assert.equal(go([{ no: 'R-2' }], []).d, '2026-12-30'); assert.equal(go([], [{ no: 'R-3' }]).d, '2026-12-30');
});
