// DELROW1 (2026-12-26): one delete road for money lines (trash on the page and «حذف» in the edit window). Made-up lines only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, HTML } from './lib.mjs';
const REF = between('function oedRef(k,id,i)', '}catch(_){}return null}');
const LN = between('/*LOANPAIR1-BEGIN', '/*LOANPAIR1-END*/');
const KN = between("const OED_KN={", '};');
const ROAD = between("let OEDS='';", "'اتمسح',wait);return true}");
function app(D, o = {}) {
  const st = { asked: [], toasts: [], saved: [], logs: [] }, S = { owner: o.owner !== false };
  const g = { S, D, st, toast: (m, b) => st.toasts.push([m, !!b]), ask: async (h, p) => { st.asked.push(h + '\n' + p); if (o.during) o.during(g.G); return o.yes !== false }, lg: (...a) => st.logs.push(a), sv: async (k) => { st.saved.push(k) }, money: (n) => n + ' ج', oedClsWhy: (a, b, ap, un) => { ap(); un(); return o.cls || '' }, PAYM: { cash: 'نقدي', ip: 'إنستاباي' }, P: (b) => b.pays, B: [], OBX: o.stuck ? [{ c: 'costs', d: o.stuck }] : [], G: null };
  g.G = new Function(...Object.keys(g), 'let {EXG=[],OTH=[],ELC=[],EMP=[],SUP=[],TRF=[],CUS=[],HOME=[],FIX=[],LOC=[]}=D;const LISTS={exg:()=>EXG,oth:()=>OTH,elc:()=>ELC,emp:()=>EMP,sup:()=>SUP,trf:()=>TRF,cus:()=>CUS,home:()=>HOME,fix:()=>FIX,loc:()=>LOC};' + LN + KN + REF + ROAD + ';return {delRow,oedFind,oedSig,oedRef,delWhat,DELN,LISTS,set:f=>{EXG=f(EXG)}}')(...Object.keys(g).map((k) => g[k]));
  return { ...g.G, st };
}
const E = (n, a) => ({ cat: 'مشتريات', i: 'بند ' + n, a, d: '2026-12-26', no: 'V-' + n, ts: '2026-12-26T0' + n + ':00:00Z', mt: 'cash' });
const ids = (L) => L.map((x) => x.no || x.id).join();
test('the question names the amount, the item, the date and the receipt number', async () => {
  const A = app({ EXG: [E(1, 100), E(2, 200)] }); assert.equal(await A.delRow('exg', '', 1), true);
  const q = A.st.asked[0]; for (const w of ['حذف المصروف؟', '200 ج', 'مشتريات · بند 2', '2026-12-26', 'V-2']) assert.ok(q.includes(w), w);
  assert.equal(ids(A.LISTS.exg()), 'V-1'); assert.deepEqual(A.st.saved, ['exg']); assert.deepEqual(A.st.toasts, [['اتمسح', false]]); assert.equal(A.st.logs.length, 1);
});
test('another PC adds a line at the top while the question is open: the chosen line goes, not the one that took its place', async () => {
  const A = app({ EXG: [E(1, 100), E(2, 200), E(3, 300)] }, { during: (G) => G.set((L) => JSON.parse(JSON.stringify([E(9, 900), ...L]))) });
  await A.delRow('exg', '', 1); assert.equal(ids(A.LISTS.exg()), 'V-9,V-1,V-3');
});
test('the line was removed or changed by another PC while the question is open: nothing is deleted and he is told', async () => {
  for (const f of [(L) => L.filter((x) => x.no != 'V-2'), (L) => L.map((x) => (x.no == 'V-2' ? { ...x, a: 201 } : x))]) {
    const A = app({ EXG: [E(1, 100), E(2, 200), E(3, 300)] }, { during: (G) => G.set(f) }), want = ids(f(A.LISTS.exg())); await A.delRow('exg', '', 1);
    assert.equal(ids(A.LISTS.exg()), want); assert.equal(A.st.saved.length, 0); assert.ok(A.st.toasts[0][1] && /ما اتمسحش حاجة/.test(A.st.toasts[0][0]));
  }
});
test('from the edit window: the line opened is the line deleted, even if the list moved while the window was open', async () => {
  const A = app({ EXG: [E(1, 100), E(2, 200)] }), s = A.oedSig(A.oedRef('exg', '', 1)); A.set((L) => [E(9, 900), ...L]); await A.delRow('exg', '', 1, s); assert.equal(ids(A.LISTS.exg()), 'V-9,V-1');
});
test('no, or not the owner: nothing happens', async () => {
  let A = app({ EXG: [E(1, 100)] }, { yes: false }); await A.delRow('exg', '', 0); assert.equal(A.LISTS.exg().length, 1); assert.equal(A.st.saved.length, 0);
  A = app({ EXG: [E(1, 100)] }, { owner: false }); await A.delRow('exg', '', 0); assert.equal(A.LISTS.exg().length, 1); assert.equal(A.st.asked.length, 0);
});
test('a save that did not reach the server says so', async () => {
  const A = app({ EXG: [E(1, 100)] }, { stuck: 'exg' }); await A.delRow('exg', '', 0); assert.ok(A.st.toasts[0][1] && /لسه ما وصلش السيرفر/.test(A.st.toasts[0][0]));
});
test('every kind deletes its own line only', async () => {
  const l = () => [{ a: 1, d: 'd1', k: 'sal' }, { a: 2, d: 'd2', k: 'adv' }], D = { OTH: [{ id: 'o1', a: 1, d: 'x' }, { id: 'o2', a: 2, d: 'x' }], ELC: [{ id: 'l1', a: 1 }, { id: 'l2', a: 2 }], EMP: [{ id: 'e', n: 'س', l: l() }], SUP: [{ id: 's', n: 'ص', l: l() }], TRF: [{ a: 1, from: 'cash', to: 'ip' }, { a: 2, from: 'ip', to: 'cash' }], CUS: [{ id: 'c1', a: 1 }, { id: 'c2', a: 2 }], HOME: [{ a: 1, k: 'in' }, { a: 2, k: 'out' }], FIX: [{ id: 'f0', n: 'أ', l: l() }, { id: 'f1', n: 'ب', l: l() }] };
  const A = app(D); for (const [k, id, i] of [['oth', 'o2', 0], ['elc', '', 1], ['emp', 'e', 1], ['sup', 's', 1], ['trf', '', 1], ['cus', 'c2', 0], ['home', '', 1], ['fix', '1', 1]]) assert.equal(await A.delRow(k, id, i), true, k);
  for (const k of ['oth', 'elc', 'trf', 'cus', 'home']) assert.deepEqual(A.LISTS[k]().map((x) => x.a), [1], k); assert.deepEqual(D.EMP[0].l.map((x) => x.a), [1]); assert.deepEqual(D.SUP[0].l.map((x) => x.a), [1]); assert.deepEqual(D.FIX.map((x) => x.l.length), [2, 1]); assert.equal(A.st.saved.length, 8);
});
test('the edit window has «حذف» for these kinds only, client payments keep their own road, and the expenses buttons stay in view', () => {
  assert.match(HTML, /:DELN\[k\]\?`<button type="button" class="btn btn-s" data-act="oedrm"/); assert.match(HTML, /if\(a\.dataset\.k=='pay'\)oedPayRm\(id,i\);else await delRow\(a\.dataset\.k,id,i,OEDS\)/);
  assert.ok(!('loc' in app({}).DELN) && !('pay' in app({}).DELN)); assert.match(HTML, /\.xpt td\.rowacts-c\{position:sticky;inset-inline-end:0/); assert.match(HTML, /تعديل الحركات وحذفها متاح للمالك فقط/);
});
