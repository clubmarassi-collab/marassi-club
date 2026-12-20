// Owner 20/12: the moment he approves a discount or an edit, it shows on the employee's screen — silent, clear (what, booking, hall, date, next step).
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const i = HTML.indexOf('/*APPR1*/'), j = HTML.indexOf('function refresh(){', i);
const code = HTML.slice(i, j);
function run({ owner = false, role = 'book', me = 'نسمة', B = [], seen = {} } = {}) {
  const store = { mcapprseen: JSON.stringify(seen) }, els = {}, clicks = [];
  const document = { getElementById: id => els[id] || null, createElement: () => ({ style: {}, innerHTML: '', remove() { delete els.apprbar } }), body: { appendChild: el => { els.apprbar = el } }, addEventListener: (k, f) => clicks.push(f) };
  const localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } };
  const esc = s => String(s), money = a => a + ' ج', HALLS = { m: { n: 'Marassi Club' }, l: { n: 'Lamour' } };
  const f = new Function('S', 'ME', 'B', 'meName', 'document', 'localStorage', 'esc', 'money', 'HALLS', 'toast', 'go', 'openBooking', 'pendOwn', 'printC', 'window', code + '\nreturn apprScan;');
  const scan = f({ owner }, { role }, B, () => me, document, localStorage, esc, money, HALLS, () => {}, () => {}, () => {}, () => false, () => {}, {});
  scan(); return { bar: els.apprbar, store };
}
const now = new Date().toISOString(), old = new Date(Date.now() - 5 * 3600e3).toISOString();
const bk = o => ({ id: 'b1', no: 'MC-0100', gn: 'أحمد', hall: 'l', date: '2027-04-10', disc: 5800, cu: 'نسمة', ...o });
test('discount approved: clear silent bar with booking, hall, date and next step; print button', () => {
  const { bar } = run({ B: [bk({ discAt: now, discOk: 1 })] });
  assert.ok(bar); assert.match(bar.innerHTML, /وافق على الخصم 5800/); assert.match(bar.innerHTML, /MC-0100 – أحمد · Lamour · فرح 10\/04\/2027/);
  assert.match(bar.innerHTML, /اطبعيه دلوقتي/); assert.match(bar.innerHTML, /data-appr="print"/);
  assert.ok(!/Audio|beep/i.test(code), 'no sound');
});
test('shown once per device', () => {
  const r1 = run({ B: [bk({ discAt: now, discOk: 1 })] });
  const r2 = run({ B: [bk({ discAt: now, discOk: 1 })], seen: JSON.parse(r1.store.mcapprseen) });
  assert.equal(r2.bar, undefined);
});
test('never on the owner screen; nothing older than 3 h; still-pending request not shown', () => {
  assert.equal(run({ owner: true, B: [bk({ discAt: now, discOk: 1 })] }).bar, undefined);
  assert.equal(run({ B: [bk({ discAt: old, discOk: 1 })] }).bar, undefined);
  assert.equal(run({ B: [bk({ discAt: now, discReq: 5800 })] }).bar, undefined);
});
test('item edit allowed / refused and free-text edit done show with their next step', () => {
  const { bar } = run({ B: [bk({ erq: [{ id: 'q1', lab: 'عدد المعازيم', u: 'نسمة', st: 'ok', okAt: now }], rq: [{ t: 'تغيير التاريخ', u: 'نسمة', ts: 't1', ok: now, no: now }] })] });
  assert.match(bar.innerHTML, /سمحلك تعدّلي: عدد المعازيم/); assert.match(bar.innerHTML, /عدّلي البند ده/);
  assert.match(bar.innerHTML, /رفض طلب التعديل: تغيير التاريخ/);
});
test('a booking still waiting to be sent shows the offline mark in its header', () => {
  assert.ok(HTML.includes("OBX.some(o=>o&&o.c=='bookings'&&o.d==b.id))?'<span style=\"color:var(--warn)\">⏳ محفوظ على الجهاز"));
});
