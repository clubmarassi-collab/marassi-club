// NETFIX1 / CXBK1 (owner approved 24/12/2026): the month's net takes every income and cost once; refunds, transfers and absent days. Sample data only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, PXNOW } from './lib.mjs';
const line = a => { const k = HTML.indexOf(a); assert.ok(k > 0, a); return HTML.slice(k, HTML.indexOf('\n', k)) };
const fn = (a, b) => { const k = HTML.indexOf(a), e = HTML.indexOf(b, k); assert.ok(k > 0 && e > k, a); return HTML.slice(k, e) };
const inM = (d, ym) => String(d || '').slice(0, 7) == ym, forM = x => x.fm || String(x.d || '').slice(0, 7);
const PX = PXNOW.replace('gexOf=(x)=>!x.bid', 'px0=0');
const run = (names, code, env) => { const e = { inM, forM, today: () => '2026-12-24', ...env }; return new Function(...Object.keys(e), PX + code + `;return {${names}}`)(...Object.values(e)) };
const B = [{ id: 'a', no: 'M-1', date: '2026-12-10', hall: 'm' }, { id: 'b', no: 'M-2', date: '2026-12-15', hall: 'm' }, { id: 'x', no: 'M-3', date: '2026-12-20', hall: 'm', st: 'ملغي' }];
const STAFF = line('const empOff=') + '\n' + fn('function empDayAlloc(e,out){', '\n/*ONESTAFF1') + '\n';
test('staff bonuses and extra days beyond the wedding wage are a cost of the month; the wage itself is not counted twice', () => {
  const EMP = [{ id: 'w', t: 'd', r: 200, c: 1, l: [{ d: '2026-12-10', a: 200, k: 'day', bid: 'a' }, { d: '2026-12-15', a: 200, k: 'day', bid: 'b' }, { d: '2026-12-18', a: 250, k: 'day' }, { d: '2026-12-15', a: 60, k: 'bon', bid: 'b' }] }, { id: 's', t: 'm', r: 6000, l: [{ d: '2026-12-05', a: 500, k: 'bon' }, { d: '2026-12-05', a: 6000, k: 'pay' }] }];
  const { staffX } = run('staffX', STAFF + line('const staffX='), { B, EMP });
  assert.equal(staffX('2026-12'), 250 + 60 + 500); assert.equal(staffX('2026-11'), 0);
});
test('«إضافة مستحق» on a supplier is a cost; an opening balance and a stock item are not', () => {
  const { supX } = run('supX', line('const supX='), { SUP: [{ id: 's', l: [{ k: 'b', d: '2026-12-09', a: 200 }, { k: 'b', ob: 1, d: '2026-12-01', a: 9000 }, { k: 'b', it: 'can', d: '2026-12-02', a: 700 }, { k: 'p', d: '2026-12-03', a: 50 }] }, { id: 'u', mode: 'use', l: [{ k: 'b', d: '2026-12-09', a: 99 }] }] });
  assert.equal(supX('2026-12'), 200);
});
test('photo-location income counts in the month it was paid, without cancelled ones', () => {
  const { locM } = run('locM', line('const locPays='), { LOC: [{ pays: [{ d: '2026-12-02', a: 1000 }, { d: '2027-01-02', a: 300 }] }, { st: 'ملغي', pays: [{ d: '2026-12-02', a: 500 }] }] });
  assert.equal(locM('2026-12'), 1000);
});
test('an expense on a cancelled wedding stays in the month; one on a live wedding is in the wedding\'s own cost', () => {
  const { gexM } = run('gexM', line('const gexOf=') + '\n' + line('const gexM='), { B, EXG: [{ d: '2026-12-10', a: 100 }, { d: '2026-12-10', a: 40, bid: 'a' }, { d: '2026-12-19', a: 300, bid: 'x' }] });
  assert.equal(gexM('2026-12'), 400);
});
test('a second refund keeps the first one\'s amount, date and method; an old single refund still reads', () => {
  const { cxBks, cxBack } = run('cxBks,cxBack', line('const cxBks=') + '\n' + line('const cxBack='), { B: [{ st: 'ملغي', cx: { back: 1500, d: '2027-01-05', bks: [{ d: '2026-12-20', a: 1000, mt: 'cash' }, { d: '2027-01-05', a: 500, mt: 'ip' }] } }, { st: 'ملغي', cx: { back: 700, d: '2026-12-02', mt: 'cash' } }] });
  assert.equal(cxBack('2026-12'), 1700); assert.equal(cxBack('2027-01'), 500); assert.deepEqual(cxBks(null), []); assert.equal(cxBks({ back: 700, d: '2026-12-02', mt: 'cash' })[0].mt, 'cash');
});
test('cash moved to another channel leaves the accountant\'s cash, so safe + accountant = cash', () => {
  const zero = () => 0;
  const { cusBal, chBal, drawerCash } = run('cusBal,chBal,drawerCash', ['const chTrf=', 'const chBal=', 'const cusBal=', 'const drawerCash='].map(line).join('\n'), { CFG: { open: { cash: 100 } }, TRF: [{ d: '2026-12-20', a: 400, from: 'cash', to: 'ip' }, { d: '2026-12-21', a: 150, from: 'wal', to: 'cash' }], cusOpen: zero, chIn: () => 1000, chOut: () => 200, homeMv: zero, ownOut: zero, cusHand: () => 300, cusSweep: () => 50, fsOut: () => 20 });
  assert.equal(chBal('cash', '2026-12-24'), 100 + 1000 - 200 - 250); assert.equal(drawerCash('2026-12-24') + cusBal('2026-12-24'), chBal('cash', '2026-12-24'));
});
test('an absent day is not due, and a bonus never pays part of a salary', () => {
  const e = { id: 'w', t: 'd', r: 200, c: 1, off: [{ d: '2026-12-10' }], l: [] };
  const { empDayAlloc, pmDue } = run('empDayAlloc,pmDue', STAFF + line('const pmDue='), { B, esc: String, mLbl: String, money: String, mslBtn: () => '' });
  assert.deepEqual(empDayAlloc(e), { b: 0 });
  const s = { id: 's', t: 'm', r: 6000, l: [{ d: '2026-12-05', a: 500, k: 'bon', fm: '2026-12' }, { d: '2026-12-30', a: 5000, k: 'pay', fm: '2026-12' }] };
  assert.match(pmDue(s, '2027-01'), /فاضل منه 1000/);
});
test('the month summary and the printed month report use the same net', () => {
  const a = HTML.slice(HTML.indexOf('function auditSummary('), HTML.indexOf('function auditSummary(') + 2500); assert.match(a, /netX\(ym\)/); assert.match(a, /locM\(ym\)/);
  assert.match(HTML, /auditSummary\([^)]*\)\.net/);
});
