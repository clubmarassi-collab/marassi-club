// SCANBK1: a booking brings its own pictures only; the screens that show them all still load them all; nothing is lost when a question fails. No real data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
const src = [line('let SCN={},SCNsub'), line('const SCMAX='), line('function scanSub('), between('const SCNB=new Map();', 'n>=2);'), line('function trfImgs(')].join('\n');
const IMG = 'data:image/jpeg;base64,AAAA', okImg = x => /^data:image\//.test(x || '');
function rig(docs, o = {}) {
  const live = [], n = { refresh: 0, all: 0, off: 0 }, snap = (L, m = {}) => ({ docs: L.map(([id, x]) => ({ id, exists: true, data: () => x })), metadata: { fromCache: false, ...m } });
  const q = f => ({ where: (k, op, v) => { if (o.fail) throw 1; return q([...f, [k, op, v]]) }, onSnapshot: (cb, er) => { if (!f.length) n.all++; const L = { cb, er, f, run: m => cb(snap(Object.entries(docs).filter(([, x]) => f.every(([k, op, v]) => op == '==' ? x[k] === v : op == '>=' ? x[k] >= v : x[k] < v)), m)) }; live.push(L); return () => { n.off++; L.dead = 1 } } });
  const db = o.nodb ? null : { collection: c => { assert.equal(c, 'scans'); return q([]) } };
  const x = new Function('db', 'okImg', 'refresh', 'LS', 'pKey', src + ';return{scanSub,scanBk,scanHas,trfImgs,SCNB,get SCN(){return SCN},get sub(){return SCNsub},get ok(){return SCNok}}')(db, okImg, () => n.refresh++, { get: () => ({ z: { id: 'z', data: IMG } }) }, p => p.no);
  return { x, n, live, run: m => live.filter(l => !l.dead).forEach(l => l.run(m)) };
}
const D = () => ({ a: { data: IMG, k: 'trf', bid: 'b1', pno: 'R-1', r: 'MC-0018', ts: '1' }, c: { data: IMG, t: 'بطاقة العريس', r: 'MC-0018' }, f: { data: IMG, t: 'بطاقة العروسة', r: 'MC-0018 الوجه التاني' }, o: { data: IMG, k: 'trf', bid: 'b2', pno: 'R-9', r: 'MC-0019' }, w: { data: IMG, k: 'wain', r: '' }, m: { data: IMG, k: 'elc', r: 'كهرباء' } });
const b1 = { id: 'b1', no: 'MC-0018' };
test('opening a booking asks for its own pictures, not all of them', () => { const r = rig(D()); r.x.scanBk(b1); r.run(); assert.equal(r.n.all, 0); assert.deepEqual(Object.keys(r.x.SCN).sort(), ['a', 'c', 'f']); assert.equal(r.x.trfImgs('b1', 'R-1').length, 1); assert.equal(r.x.sub, false) });
test('the same booking again, and every redraw of it, asks nothing more and redraws nothing', () => { const r = rig(D()); r.x.scanBk(b1); r.run(); const k = r.live.length, f = r.n.refresh; for (let i = 0; i < 5; i++) r.x.scanBk(b1); r.run(); r.run(); assert.equal(r.live.length, k); assert.equal(r.n.refresh, f) });
test('a picture added or removed elsewhere shows at once', () => { const d = D(), r = rig(d); r.x.scanBk(b1); r.run(); const f = r.n.refresh; d.n = { data: IMG, k: 'trf', bid: 'b1', pno: 'R-2', r: 'MC-0018' }; r.run(); assert.equal(r.x.trfImgs('b1', 'R-2').length, 1); assert.ok(r.n.refresh > f); delete d.n; r.run(); assert.equal(r.x.trfImgs('b1', 'R-2').length, 0) });
test('five bookings: the oldest is let go, two on screen never push each other out', () => { const r = rig(D()); for (const i of [1, 2, 3, 4, 5]) r.x.scanBk({ id: 'b' + i, no: 'MC-001' + (7 + i) }); assert.equal(r.x.SCNB.size, 4); assert.equal(r.n.off, 2); const k = r.live.length; for (let i = 0; i < 6; i++) { r.x.scanBk({ id: 'b4', no: 'x' }); r.x.scanBk({ id: 'b5', no: 'x' }) } assert.equal(r.live.length, k) });
test('a question that fails: everything is loaded, as before', () => { const r = rig(D()); r.x.scanBk(b1); r.live[0].er(); assert.equal(r.n.all, 1); assert.equal(r.x.sub, true); const t = rig(D(), { fail: 1 }); t.x.scanBk(b1); assert.equal(t.n.all, 1) });
test('once all are loaded a booking asks nothing, and a late answer changes nothing', () => { const r = rig(D()); r.x.scanBk(b1); r.x.scanSub(); r.live.find(l => !l.f.length).run(); assert.equal(Object.keys(r.x.SCN).length, 6); const k = r.live.length; r.x.scanBk({ id: 'b7', no: 'q' }); assert.equal(r.live.length, k); r.live[0].cb({ docs: [], metadata: {} }); assert.equal(Object.keys(r.x.SCN).length, 6) });
test('«no picture» is said only when the answer really came', () => { const r = rig(D()); assert.equal(r.x.scanHas(b1), false); r.x.scanBk(b1); r.run({ fromCache: true }); assert.equal(r.x.scanHas(b1), false); r.run(); assert.equal(r.x.scanHas(b1), true); assert.match(HTML, /scanHas\(b\)\?'مفيش صورة تحويل من العميل':'افتح الحجز تشوف لو معاه صورة تحويل'/) });
test('no database (trial copy): as before', () => { const r = rig({}, { nodb: 1 }); r.x.scanBk(b1); assert.deepEqual(Object.keys(r.x.SCN), ['z']); assert.equal(r.x.scanHas(b1), true) });
test('who still loads them all: scanner, electricity, treasury, group pictures; and his PC only while free', () => {
  for (const f of ['function vScans(', 'function vElc(', 'function elcModal(', 'function trfCard(', 'async function wpGroups(']) assert.match(HTML.slice(HTML.indexOf(f), HTML.indexOf(f) + 260), /scanSub\(\)/, f);
  for (const f of ['function openBooking(', 'function payModal(']) { const s = HTML.slice(HTML.indexOf(f), HTML.indexOf(f) + 200); assert.match(s, /scanBk\(b\)/, f); assert.doesNotMatch(s, /scanSub/, f) }
  assert.match(HTML, /if\(SCNsub\)WPRL=0;else if\(await wpFree\(\)\)\{scanSub\(\);WPRL=0\}return\}/);
});
