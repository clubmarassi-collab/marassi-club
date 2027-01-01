// PAYOK1 / SRVNO1 / PREPAY1 (2026-12-23): payments count only once the server took them, receipt numbers come from the server counter,
// and an old-dated payment is owner-only and goes into the opening balance instead of changing closed days.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a); assert.ok(i >= 0, a); return HTML.slice(i, HTML.indexOf(b, i)); };
const pre = seg('const lastCls=', 'function insAll(');
const ins = seg('function insAll(upto)', '\nconst chIn=');
const mk = (CLS, B, now = '2026-12-23') => new Function('CLS', 'B', 'OTH', 'LOC', 'P', 'today', pre + ins + '\nreturn {lastCls,oldPayD,insAll};')(CLS, B, [], [], (b) => b.pays || [], () => now);
test('a payment dated on or before the last closed day is "old"', () => {
  const r = mk([{ d: '2026-12-18' }, { d: '2026-12-22' }], []);
  assert.equal(r.lastCls(), '2026-12-22'); assert.equal(r.oldPayD('2026-11-20'), true); assert.equal(r.oldPayD('2026-12-22'), true); assert.equal(r.oldPayD('2026-12-23'), false);
  assert.equal(mk([], []).oldPayD('2020-01-01'), false);
});
test('an old payment counts for the client but never enters the cash movements (closed days stay as they are)', () => {
  const B = [{ no: 'LM-1', pays: [{ d: '2026-11-20', a: 5000, mt: 'cash', no: 'R-1', pre: 1 }, { d: '2026-12-23', a: 1000, mt: 'cash', no: 'R-2' }] }];
  const r = mk([{ d: '2026-12-22' }], B); assert.deepEqual(r.insAll().map((x) => x.no), ['R-2']);
});
test('staff are stopped from old dates; the owner gets the opening-balance mark', () => {
  const w = seg('async function wizSubmit()', '/*DQG3*/');
  assert.ok(/od\.length&&!S\.owner\)\{w\.saving=false;toast\('⛔ تاريخ الدفعة/.test(w)); assert.ok(w.includes('od.forEach(pp=>{if(prePayD(pp.d,pp.mt))pp.pre=1})'));
  const f = seg("if(f.id==='payf')", "if(f.id==='addf')");
  assert.equal((f.match(/oldPayD\(pd\)&&!S\.owner/g) || []).length, 2); assert.ok(f.includes('if(prePayD(np.d,np.mt))np.pre=1')); assert.ok(f.includes('pre=prePayD(d,mt)?{pre:1}:{}'));
});
test('a payment is shown, numbered and printed only after the server took it', () => {
  const f = seg("if(f.id==='payf')", "if(f.id==='addf')");
  assert.ok(!/await put\(x\);/.test(f), 'no plain device-first save left');
  assert.ok(f.indexOf("await srvNo('i')") > 0 && f.indexOf('await bkCommit(x0,0,clean(b1))') > f.indexOf("await srvNo('i')"));
  assert.ok(f.indexOf("toast('تم تسجيل الدفعة على القاعتين')") > f.indexOf('if(!x||!y)'));
  const sn = seg('async function srvNo(k)', 'async function nextNo(k)');
  assert.ok(sn.includes("t.get('costs/seq')") && sn.includes("t.set('costs/seq'"));
});
test('the server counter never goes backwards and skips numbers already on a booking', async () => {
  const sn = seg('async function srvNo(k)', 'async function nextNo(k)');
  const docs = { 'costs/seq': { j: JSON.stringify({ i: 204 }) } };
  const db = { tx: async (fn) => fn({ get: async (k) => ({ exists: k in docs, data: () => docs[k] }), set: (k, v) => { docs[k] = v } }) };
  const B = [{ pays: [{ no: 'R-00205' }] }];
  const f = new Function('db', 'SEQ', 'B', 'P', 'rcNo', 'seqNeed', 'nextNo', 'localStorage', sn + '\nreturn srvNo;')(db, { i: 3 }, B, (b) => b.pays || [], (k, n) => 'R-' + String(n).padStart(5, '0'), async () => {}, async () => -1, { setItem() {} });
  assert.equal(await f('i'), 206); assert.equal(JSON.parse(docs['costs/seq'].j).i, 206); assert.equal(await f('i'), 207);
});
// SAMEDAY1 (2026-12-26): the day's closing was saved in the morning, then every payment dated that same day was refused.
test('a payment dated today is accepted after today was closed; earlier days stay the owner\'s only', () => {
  const r = mk([{ d: '2026-12-24' }, { d: '2026-12-26' }], [], '2026-12-26');
  assert.equal(r.oldPayD('2026-12-26'), false); assert.equal(r.oldPayD('2026-12-25'), true); assert.equal(r.oldPayD('2026-12-24'), true);
  assert.equal(mk([{ d: '2026-12-26' }], [], '2026-12-27').oldPayD('2026-12-26'), true);
});
test('today\'s payment after the closing enters the cash of the day', () => {
  const r = mk([{ d: '2026-12-26' }], [{ id: 'b', pays: [{ d: '2026-12-26', a: 3000, mt: 'cash' }] }], '2026-12-26');
  assert.equal(r.insAll('2026-12-26').reduce((t, x) => t + x.a, 0), 3000);
});
