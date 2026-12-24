// 2026-12-23: late saves are reported, closed days that changed and slot clashes raise a card.
// Runs the exact blocks from index.html with stubs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between, line } from './lib.mjs';
const late = between('/*LATESV1 ', '/*LATESV1-END*/');
const big = between('function bigAlerts(', "let BIGK=''").replace(/let BIGK=''$/, '');
const H = { m: { n: 'Marassi' }, l: { n: 'Lamour' } };
const dmy = (d) => String(d).split('-').reverse().join('/');
function mkLate() {
  const logs = [];
  const f = new Function('HALLS', 'dmy', 'DT', 'meName', 'lg', 'BKC', late + '\nreturn obxLate;')(H, dmy, (x) => x, () => 'U', (a, ref, n) => logs.push({ a, ref, n }), { 7: 1 });
  return { f, logs };
}
const old = () => Date.now() - 40 * 3600e3;
test('a booking that waited 40 hours is reported with hall and date', () => {
  const t = mkLate(); t.f({ c: 'bookings', d: '1', t: Date.now(), t0: old(), v: { no: 'MC-1', hall: 'm', date: '2027-04-22' } });
  assert.equal(t.logs.length, 1); assert.match(t.logs[0].a, /^⏰ حفظ متأخر/); assert.match(t.logs[0].n.bd, /Marassi 22\/04\/2027/);
});
test('normal saves, deletes and internal lists stay quiet', () => {
  const t = mkLate(); t.f({ c: 'bookings', d: '1', t: Date.now(), v: {} }); t.f({ c: 'costs', d: 'ntf', t: old(), v: {} });
  t.f({ c: 'log', d: 'x', t: old(), v: {} }); t.f({ c: 'costs', d: 'exg', t: old(), del: true }); assert.equal(t.logs.length, 0);
  t.f({ c: 'costs', d: 'exg', t: old(), v: {} }); assert.equal(t.logs.length, 1);
});
const mkBig = (o) => new Function('S', 'ME', 'CLS', 'B', 'HALLS', 'dmy', 'PAYM', 'mn', 'perN', line('const clsWhy=') + big + '\nreturn bigAlerts;')(
  { owner: o.owner }, { role: o.role || '' }, o.CLS || [], o.B || [], H, dmy, { cash: 'كاش' }, String, () => 'مسائي');
const cls = (df, ts = '2026-12-23T10:00') => ({ v: 2, d: '2026-12-21', c: { cash: 100 }, df: { cash: df }, h: [{ ts, why: 'w', sys: { cash: [100, 100 - df] } }] });
const S0 = '2026-12-22';
test('closed day that no longer matches → owner card once, until acknowledged', () => {
  const f = mkBig({ owner: true, CLS: [cls(-5000)] }); const L = f(S0, {});
  assert.equal(L.length, 1); assert.equal(f(S0, { [L[0].k]: 1 }).length, 0);
});
test('still matching, older than this device, or not the owner → no card', () => {
  assert.equal(mkBig({ owner: true, CLS: [cls(0)] })(S0, {}).length, 0);
  assert.equal(mkBig({ owner: true, CLS: [cls(-5000, '2026-12-01')] })(S0, {}).length, 0);
  assert.equal(mkBig({ role: 'book', CLS: [cls(-5000)] })(S0, {}).length, 0);
});
test('slot clash → owner and bookings desk, not accounts', () => {
  const B = [{ id: '1', no: 'MC-2', hall: 'm', date: '2027-04-22', per: 'e', slotPend: 't', slotClash: { no: 'MC-1' } }];
  assert.equal(mkBig({ owner: true, B })(S0, {}).length, 1); assert.equal(mkBig({ role: 'book', B })(S0, {}).length, 1);
  assert.equal(mkBig({ role: 'acc', B })(S0, {}).length, 0);
});
