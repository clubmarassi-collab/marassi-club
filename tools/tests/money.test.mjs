// Money check on the Firestore EMULATOR (never real data), owner 2026-12-23 «دي فلوس عملاء… مينفعش يبقي في اعطال».
// Runs the app's own lines: the database wrapper (enc/dec), bkCommit (payments), the outbox (dbw + obxFlush + obxMerge) for the income/expense lists,
// the owner edit (oedSave) and the treasury sums (insAll / outsAll / cusBal). Two "devices" share one emulator database.
import test from 'node:test';
import assert from 'node:assert/strict';
import firebase from 'firebase/compat/app';
import 'firebase/compat/firestore';
import { between, HTML } from './lib.mjs';
globalThis.window = globalThis.window || {};
const HOST = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const fs = firebase.initializeApp({ projectId: 'demo-marassi' }, 'money').firestore(); fs.useEmulator(HOST[0], +HOST[1]);
const SHIM = (() => { const i = HTML.indexOf('const enc = v =>'), j = HTML.indexOf('/* ---------- the window.claude stand-in', i); return HTML.slice(i, j) })();
const { dbShim, dec } = new Function('window', SHIM + '\nreturn {dbShim,dec};')(globalThis.window);
const db = dbShim(fs);
const seg = (a, b) => { const i = HTML.indexOf(a), j = HTML.indexOf(b, i); assert.ok(i >= 0 && j > i, a); return HTML.slice(i, j) };
const MERGE = between('function obxMerge(c,d,base,mine,srv)', 'm.forEach(x=>{const k=obxK(x);if(seen.has(k))return;if(b&&BM.has(k))return;out.push(x)});return out}');
const FLUSH = between('let obxBusy=false,obxRo=false;', 'finally{obxBusy=false;try{netBar()}catch(_){}}}');
const DBW = seg('function dbw(c,d,v,del){', '\nsetInterval(obxFlush,8000)');
const BKC = seg('async function bkCommit(x,ms,base){', '\n/* a try that timed out');
const BKFIN = seg('const bkFin=b=>', '\n');
const OED = seg('const OED_KN=', 'function expModal(q)') + '\n' + seg('function oedMore(', '/* a cancelled booking: its date');
const OUTS = seg('function outsAll(upto){', '\nfunction insAll(upto)'), INS = seg('function insAll(upto){', '\nconst chTrf=');
const CUS = seg('const cusHand=u=>', '\nconst drawerCash=') ;
const HOMEF = seg('const chTrf=', '\nconst homeIn=');
const OWNOUT = seg('const ownOut=u=>', ';\nconst chBal=') + ';';
const SEQ1 = seg('/*SEQROAD1', 'async function nextNo(k)'), WHY = seg("let SVWHY='';", '/* the page is still open on') + 'const svDead=()=>{};';
const CODE = [WHY, MERGE, FLUSH, DBW, BKFIN, BKC, OED, OUTS, INS, HOMEF, CUS, OWNOUT].join('\n');
const NAMES = ['db', 'OBX', 'SRV', 'B', 'EXG', 'OTH', 'SUP', 'EMP', 'ELC', 'FIX', 'LOC', 'HOME', 'CUS', 'TRF', 'CFG', 'S', 'BKM', 'BKR', 'BKERR', 'window', 'navigator', 'clean', 'total', 'paid', 'P', 'tmo', 'obxSave', 'obxHeal', 'obxLate', 'obxRestTry', 'netBar', 'awDiag', 'diagPut', 'devKey', 'toast', 'paintShell', 'CATS', 'CH', 'meName', 'lg', 'closeModal', '$', 'money', 'DT', 'esc', 'mtSel', 'modal', 'CLS', 'mLbl', 'HALLS', 'refW', 'sv', 'refresh', 'put', 'ask', 'PAYM', 'chBal', 'METERS', 'setTimeout', 'setInterval', 'clearInterval', 'clearTimeout', 'Promise', 'Date'];
const P_ = (b) => b.pays || [];
function device(name, owner = true, dbx = db) {
  const env = { db: dbx, OBX: [], SRV: {}, B: [], EXG: [], OTH: [], SUP: [], EMP: [], ELC: [], FIX: [], LOC: [], HOME: [], CUS: [], TRF: [], CFG: {}, S: { owner }, BKM: {}, BKR: {}, BKERR: '', window: {}, navigator: { onLine: true },
    clean: (o) => JSON.parse(JSON.stringify(o)), total: (b) => (b.free ? +b.freeAmt || 0 : 0), paid: (b) => P_(b).reduce((s, x) => s + (+x.a || 0), 0), P: P_, tmo: (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({ code: 'timeout' }), ms || 15000))]),
    obxSave() {}, obxHeal() {}, obxLate() {}, obxRestTry: async () => false, netBar() {}, awDiag() {}, diagPut() {}, devKey: () => name, toast() {}, paintShell() {},
    CATS: ['البيت', 'صيانة سباكة', 'إكراميات'], CH: ['cash', 'insta', 'wallet', 'bank'], meName: () => (owner ? 'المالك' : 'نسمة'), lg() {}, closeModal() {}, $: () => ({ set textContent(v) {} }), money: String, DT: String, esc: String, mtSel: () => '', modal() {}, CLS: [{ d: '2026-12-21' }],
    mLbl: String, HALLS: { m: { n: 'Marassi' }, l: { n: 'Lamour' } }, refW: String, sv: (k, v) => env._sv(k, v), refresh() {}, put: async () => {}, ask: async () => true, PAYM: { cash: 'كاش', insta: 'انستا', wallet: 'محفظة', bank: 'بنك' }, chBal: () => 0, METERS: {}, setTimeout, setInterval, clearInterval, clearTimeout, Promise, Date };
  const f = new Function(...NAMES, CODE + '\nreturn {obxMerge,obxFlush,dbw,bkCommit,oedSave,oedPayRm,insAll,outsAll,cusBal,homeBal,chTrf};')(...NAMES.map((k) => env[k]));
  const sv = (k, v) => f.dbw('costs', k, { j: JSON.stringify(v) }); env._sv = sv;
  env.CLS = [];
  const pull = async (k) => { const g = await db.doc('costs/' + k).get(); const v = g.exists ? g.data() : null; env.SRV['costs/' + k] = v ? JSON.parse(JSON.stringify(v)) : null; const L = v ? JSON.parse(v.j) : []; env[k.toUpperCase()].splice(0, Infinity, ...L); return L };
  const pullB = async (id) => { const g = await db.doc('bookings/' + id).get(); const v = g.data(); env.SRV['bookings/' + id] = JSON.parse(JSON.stringify(v)); const i = env.B.findIndex((x) => x.id == id); if (i >= 0) env.B[i] = { ...v, id }; else env.B.push({ ...v, id }); return v };
  return { env, ...f, sv, pull, pullB };
}
const serverList = async (k) => { const g = await db.doc('costs/' + k).get(); return g.exists ? JSON.parse(g.data().j) : [] };
const settle = async (d) => { for (let i = 0; i < 20 && d.env.OBX.length; i++) { await d.obxFlush(); await new Promise((r) => setTimeout(r, 50)) } };
async function clear() { await fetch(`http://${HOST.join(':')}/emulator/v1/projects/demo-marassi/databases/(default)/documents`, { method: 'DELETE' }) }
const BK = { id: 'tbk1', no: 'MC-9001', hall: 'm', date: '2027-01-10', st: 'مؤكد', free: 1, freeAmt: 30000, pays: [{ d: '2026-12-01', a: 10000, mt: 'cash', no: 'R-90001' }] };

test('payments: add, the same Save twice, two devices at once, a try that timed out, edit, re-date, delete — paid and remaining right after each', async () => {
  await clear(); await db.doc('bookings/tbk1').set(BK);
  const A = device('A'), Bd = device('B'); await A.pullB('tbk1'); await Bd.pullB('tbk1');
  const rem = (b) => 30000 - b.pays.reduce((s, x) => s + x.a, 0);
  // add
  let x = { ...A.env.B[0], pays: [...A.env.B[0].pays, { d: '2026-12-23', a: 5000, mt: 'cash', no: 'R-90002' }] };
  assert.equal(await A.bkCommit(x, 0, A.env.SRV['bookings/tbk1']), 'ok'); let s = await A.pullB('tbk1'); assert.equal(s.pays.length, 2); assert.equal(rem(s), 15000);
  // same Save pressed again (same receipt number)
  assert.equal(await A.bkCommit(x, 0, A.env.SRV['bookings/tbk1']), 'ok'); s = await A.pullB('tbk1'); assert.equal(s.pays.length, 2, 'no double entry');
  // two devices at once, each from the old copy
  const xa = { ...A.env.B[0], pays: [...A.env.B[0].pays, { d: '2026-12-23', a: 1000, mt: 'cash', no: 'R-90003' }] }, xb = { ...Bd.env.B[0], pays: [...Bd.env.B[0].pays, { d: '2026-12-23', a: 2000, mt: 'wallet', no: 'R-90004' }] };
  const [ra, rb] = await Promise.all([A.bkCommit(xa, 0, A.env.SRV['bookings/tbk1']), Bd.bkCommit(xb, 0, Bd.env.SRV['bookings/tbk1'])]);
  assert.deepEqual([ra, rb], ['ok', 'ok']); s = await A.pullB('tbk1'); await Bd.pullB('tbk1');
  assert.deepEqual(s.pays.map((p) => p.no).sort(), ['R-90001', 'R-90002', 'R-90003', 'R-90004'], 'no lost entry'); assert.equal(rem(s), 12000);
  // a try that timed out on this device (it may still reach the server): the retry with the same receipt lands once
  const xt = { ...A.env.B[0], pays: [...A.env.B[0].pays, { d: '2026-12-23', a: 500, mt: 'cash', no: 'R-90005' }] };
  const r1 = await A.bkCommit(xt, 1, A.env.SRV['bookings/tbk1']); await new Promise((r) => setTimeout(r, 400));
  const r2 = await A.bkCommit(xt, 0, A.env.SRV['bookings/tbk1']); assert.equal(r2, 'ok'); s = await A.pullB('tbk1');
  assert.equal(s.pays.filter((p) => p.no == 'R-90005').length, 1, 'first try ' + r1 + ', retry ok, one entry'); assert.equal(rem(s), 11500);
  // owner edits amount and re-dates one payment, deletes another
  const cur = A.env.B[0], ed = { ...cur, pays: cur.pays.map((p) => (p.no == 'R-90002' ? { ...p, a: 4500, d: '2026-12-22' } : p)).filter((p) => p.no != 'R-90003') };
  assert.equal(await A.bkCommit(ed, 0, A.env.SRV['bookings/tbk1']), 'ok'); s = await A.pullB('tbk1');
  const p2 = s.pays.find((p) => p.no == 'R-90002'); assert.equal(p2.a, 4500); assert.equal(p2.d, '2026-12-22'); assert.ok(!s.pays.some((p) => p.no == 'R-90003'), 'deleted'); assert.equal(rem(s), 13000);
  // offline: nothing is said to be saved
  A.env.navigator.onLine = false; assert.equal(await A.bkCommit({ ...s, id: 'tbk1', pays: [...s.pays, { a: 9, no: 'R-90009' }] }, 0, s), 'net'); A.env.navigator.onLine = true;
  s = await A.pullB('tbk1'); assert.ok(!s.pays.some((p) => p.no == 'R-90009'));
});

/* SEQROAD1 2026-12-25: receipt numbers on two roads at the same moment, on a real database engine: the page's own channel, and the plain web address used when that channel is silent */
test('receipt numbers: PCs on the normal channel and PCs on the second road at the same moment never get the same number, and nothing else in the counter changes', async () => {
  await clear(); await db.doc('costs/seq').set({ j: JSON.stringify({ i: 500, c: 70, bm: 60, bl: 40 }), at: 5 });
  const base = `http://${HOST.join(':')}/v1/projects/demo-marassi/databases/(default)/documents/`, mk = (dbx) => new Function('db', 'B', 'SEQ', 'P', 'rcNo', 'seqNeed', 'nextNo', 'localStorage', 'obxSave', 'obxIdle', 'awDiag', 'firebase', 'tmo', 'obxUrl', 'obxFetch', SEQ1 + ';return {srvNo,srvBkNo}')(dbx, [], {}, P_, (k, n) => k + n, async () => {}, null, { setItem() {} }, () => {}, () => false, () => {},
    { auth: () => ({ currentUser: { getIdToken: async () => 'owner' } }) }, (p) => p, (c, d) => base + c + '/' + d, (u, o) => fetch(u, o));
  const silent = { tx: async () => { throw Object.assign(new Error('x'), { code: 'unavailable' }) } }, PCS = [mk(db), mk(silent), mk(db), mk(silent)], got = [];
  for (let k = 0; k < 6; k++) got.push(...(await Promise.allSettled(PCS.map((p) => p.srvNo('i')))).filter((r) => r.status == 'fulfilled').map((r) => r.value));
  assert.equal(new Set(got).size, got.length, 'every number once: ' + got.join(' ')); assert.ok(got.length >= 20, 'almost all answered: ' + got.length); assert.ok(Math.min(...got) > 500);
  assert.match(await PCS[1].srvBkNo('l'), /^LM-0041$/); const g = (await db.doc('costs/seq').get()).data(), j = JSON.parse(g.j); assert.equal(g.at, 5); assert.equal(j.c, 70); assert.equal(j.bm, 60); assert.equal(j.i, Math.max(...got));
});

test('income and expenses: two devices add at the same moment, owner edits amount/date/source, deletes; the accountant\'s cash follows exactly', async () => {
  await clear(); await db.doc('costs/exg').set({ j: '[]' }); await db.doc('costs/oth').set({ j: '[]' }); await db.doc('costs/cfg').set({ j: '{}' });
  const A = device('A'), Bd = device('B', false);
  for (const d of [A, Bd]) { await d.pull('exg'); await d.pull('oth') }
  const cash = async (d) => { await d.pull('exg'); await d.pull('oth'); return d.cusBal() };
  assert.equal(await cash(A), 0);
  A.env.EXG.push({ id: 'e1', d: '2026-12-23', cat: 'البيت', a: 3400, mt: 'cash', no: 'V-1', ts: 't1' }); Bd.env.EXG.push({ id: 'e2', d: '2026-12-23', cat: 'إكراميات', a: 1200, mt: 'cash', no: 'V-2', ts: 't2' });
  await Promise.all([A.sv('exg', A.env.EXG), Bd.sv('exg', Bd.env.EXG)]); await settle(A); await settle(Bd);
  assert.deepEqual((await serverList('exg')).map((e) => e.id).sort(), ['e1', 'e2'], 'both expenses kept'); assert.equal(await cash(A), -4600);
  A.env.OTH.push({ id: 'o1', k: 'buf', d: '2026-12-23', a: 1000, mt: 'cash', cat: 'إيجار البوفيه' }); await A.sv('oth', A.env.OTH); await settle(A); assert.equal(await cash(A), -3600);
  // same Save twice
  await A.sv('oth', A.env.OTH); await settle(A); assert.equal((await serverList('oth')).length, 1);
  // owner edits: amount + date of the expense, then source → office safe (out of the accountant's cash)
  await A.pull('exg'); const i1 = A.env.EXG.findIndex((e) => e.id == 'e1');
  const form = (v, k = 'exg', id = '', i = i1) => ({ dataset: { k, id, i: String(i) }, _v: v });
  globalThis.FormData = class { constructor(f) { this.m = f._v } get(k) { return this.m[k] ?? null } has(k) { return k in this.m } };
  assert.equal(await A.oedSave(form({ a: '3500', d: '2026-12-22', mt: 'cash', cat: 'البيت', h: '', i: '', src: '' })), true); await settle(A);
  let e1 = (await serverList('exg')).find((e) => e.id == 'e1'); assert.equal(e1.a, 3500); assert.equal(e1.d, '2026-12-22'); assert.equal(e1.hx[0].old.a, 3400); assert.equal(e1.hx[0].u, 'المالك'); assert.equal(await cash(A), -3700);
  assert.equal(await A.oedSave(form({ a: '3500', d: '2026-12-22', mt: 'cash', cat: 'البيت', h: '', i: '', src: 'fs' })), true); await settle(A); assert.equal(await cash(A), -200, 'moved to the office safe');
  // income edit
  await A.pull('oth'); assert.equal(await A.oedSave(form({ a: '1100', d: '2026-12-23', mt: 'cash', cat: 'إيجار البوفيه', w: 'حسن' }, 'oth', 'o1', NaN)), true); await settle(A); assert.equal(await cash(A), -100);
  // staff refused, nothing changes on the server
  await Bd.pull('exg'); const before = JSON.stringify(await serverList('exg'));
  assert.equal(await Bd.oedSave(form({ a: '1', d: '2026-12-23', mt: 'cash' }, 'exg', '', Bd.env.EXG.findIndex((e) => e.id == 'e2'))), false); await settle(Bd); assert.equal(JSON.stringify(await serverList('exg')), before);
  // a device edits while another adds, both from the same copy
  await A.pull('exg'); await Bd.pull('exg');
  const i2 = A.env.EXG.findIndex((e) => e.id == 'e2'); Bd.env.EXG.push({ id: 'e3', d: '2026-12-23', cat: 'صيانة سباكة', a: 4500, mt: 'cash', no: 'V-3', ts: 't3' });
  await Promise.all([A.oedSave(form({ a: '1300', d: '2026-12-23', mt: 'cash', cat: 'إكراميات', h: 'm', i: '', src: '' }, 'exg', '', i2)), Bd.sv('exg', Bd.env.EXG)]); await settle(A); await settle(Bd);
  const L = await serverList('exg'); assert.deepEqual(L.map((e) => e.id).sort(), ['e1', 'e2', 'e3']); assert.equal(L.find((e) => e.id == 'e2').a, 1300); assert.equal(await cash(A), -100 - 100 - 4500);
  // owner deletes the plumbing line
  await A.pull('exg'); A.env.EXG.splice(A.env.EXG.findIndex((e) => e.id == 'e3'), 1); await A.sv('exg', A.env.EXG); await settle(A);
  assert.ok(!(await serverList('exg')).some((e) => e.id == 'e3')); assert.equal(await cash(A), -200);
});

test('dropped connection on a list save: the save waits on the device, is not lost, and lands once when the line is back', async () => {
  await clear(); await db.doc('costs/exg').set({ j: '[]' });
  let down = true; const flaky = { ...db, tx: (fn) => (down ? Promise.reject({ code: 'unavailable' }) : db.tx(fn)), collection: (c) => { const r = db.collection(c); return { ...r, doc: (d) => { const x = r.doc(d); return { ...x, set: (v) => (down ? Promise.reject({ code: 'unavailable' }) : x.set(v)), get: (o) => (down ? Promise.reject({ code: 'unavailable' }) : x.get(o)) } } } } };
  const A = device('A', true, flaky); await A.pull('exg');
  A.env.EXG.push({ id: 'e9', d: '2026-12-23', cat: 'البيت', a: 700, mt: 'cash', no: 'V-9', ts: 't9' }); await A.sv('exg', A.env.EXG); await A.obxFlush();
  assert.equal((await serverList('exg')).length, 0); assert.equal(A.env.OBX.length, 1, 'still waiting on the device');
  down = false; A.env.OBX.forEach((o) => delete o.na); await settle(A);
  assert.deepEqual((await serverList('exg')).map((e) => e.id), ['e9']); assert.equal(A.env.OBX.length, 0);
});

const fform = (v, k, id = '', i = 0) => ({ dataset: { k, id, i: String(i) }, _v: v });
test('owner edits a client payment (amount, re-date), then deletes another; paid and remaining follow on both devices; staff refused; nothing changes for staff', async () => {
  await clear(); await db.doc('bookings/tbk1').set({ ...BK, pays: [{ d: '2026-12-01', a: 10000, mt: 'cash', no: 'R-90001' }, { d: '2026-12-20', a: 4000, mt: 'cash', no: 'R-90002' }] });
  globalThis.FormData = class { constructor(f) { this.m = f._v } get(k) { return this.m[k] ?? null } has(k) { return k in this.m } };
  const A = device('A'), St = device('S', false); await A.pullB('tbk1'); await St.pullB('tbk1');
  const rem = (b) => 30000 - b.pays.reduce((s, x) => s + x.a, 0);
  assert.equal(await St.oedSave(fform({ a: '1', d: '2026-12-20', mt: 'cash' }, 'pay', 'tbk1', 1)), false, 'staff refused');
  let s = await A.pullB('tbk1'); assert.equal(rem(s), 16000);
  assert.equal(await A.oedSave(fform({ a: '4500', d: '2026-12-21', mt: 'wallet' }, 'pay', 'tbk1', 1)), true);
  s = await St.pullB('tbk1'); const p = s.pays.find((x) => x.no == 'R-90002');
  assert.deepEqual([p.a, p.d, p.mt, p.hx[0].old.a, p.hx[0].u], [4500, '2026-12-21', 'wallet', 4000, 'المالك']); assert.equal(rem(s), 15500, 'the other device sees the new remaining');
  assert.equal(s.pays.length, 2, 'no payment added or lost');
  await A.pullB('tbk1'); await St.oedPayRm('tbk1', 0); s = await A.pullB('tbk1'); assert.equal(s.pays.length, 2, 'staff cannot delete');
  await A.oedPayRm('tbk1', 0); s = await St.pullB('tbk1'); assert.deepEqual(s.pays.map((x) => x.no), ['R-90002']); assert.equal(rem(s), 25500);
});
test('owner edits cash handed to the accountant, a home-safe move and a transfer: accountant cash, home safe and channel balances follow', async () => {
  await clear(); for (const k of ['exg', 'oth', 'cus', 'home', 'trf']) await db.doc('costs/' + k).set({ j: '[]' });
  const A = device('A'); for (const k of ['exg', 'oth', 'cus', 'home', 'trf']) await A.pull(k);
  A.env.CUS.push({ id: 'c1', d: '2026-12-23', k: 'in', a: 5000, ts: 't' }); await A.sv('cus', A.env.CUS);
  A.env.HOME.push({ id: 'h1', d: '2026-12-23', k: 'in', a: 20000, mt: 'cash', ts: 't' }); await A.sv('home', A.env.HOME);
  A.env.TRF.push({ id: 't1', d: '2026-12-23', from: 'cash', to: 'insta', a: 3000, ts: 't' }); await A.sv('trf', A.env.TRF); await settle(A);
  for (const k of ['cus', 'home', 'trf']) await A.pull(k);
  // NETFIX1 (owner approved 24/12/2026): cash moved to another channel leaves the accountant's cash too: 5,000 − 3,000
  assert.equal(A.cusBal(), 5000 - 3000); assert.equal(A.homeBal(), 20000); assert.equal(A.chTrf('insta'), 3000);
  assert.equal(await A.oedSave(fform({ a: '4000', d: '2026-12-23', i: '' }, 'cus', 'c1')), true);
  assert.equal(await A.oedSave(fform({ a: '25000', d: '2026-12-22', mt: 'cash', i: '' }, 'home', 'h1')), true);
  assert.equal(await A.oedSave(fform({ a: '3500', d: '2026-12-23', from: 'cash', to: 'wallet', i: '' }, 'trf', 't1')), true); await settle(A);
  for (const k of ['cus', 'home', 'trf']) await A.pull(k);
  assert.equal(A.cusBal(), 4000 - 3500); assert.equal(A.homeBal(), 25000); assert.equal(A.chTrf('insta'), 0); assert.equal(A.chTrf('wallet'), 3500); assert.equal(A.chTrf('cash'), -3500);
  assert.equal(A.env.CUS[0].hx[0].old.a, 5000); assert.equal(A.env.TRF[0].hx[0].old.to, 'insta'); assert.ok(!('mt' in A.env.CUS[0]), 'no stray field');
  assert.equal(await A.oedSave(fform({ a: '1', d: '2026-12-23', from: 'cash', to: 'cash' }, 'trf', 't1')), false, 'same channel refused');
});
test('the app reopens by itself with a save still waiting (and once right after it reached the server): the save lands once, never lost', async () => {
  await clear(); await db.doc('costs/exg').set({ j: '[]' });
  const dead = { ...db, tx: () => Promise.reject({ code: 'unavailable' }), collection: (c) => { const r = db.collection(c); return { ...r, doc: (d) => { const x = r.doc(d); return { ...x, set: () => Promise.reject({ code: 'unavailable' }), get: () => Promise.reject({ code: 'unavailable' }) } } } } };
  const A = device('A', true, dead); A.env.EXG.splice(0, Infinity); A.env.SRV['costs/exg'] = { j: '[]' };
  A.env.EXG.push({ id: 'r1', d: '2026-12-24', cat: 'البيت', a: 300, mt: 'cash', no: 'V-R1', ts: 'tr1' });
  await A.sv('exg', A.env.EXG);
  const kept = JSON.parse(JSON.stringify(A.env.OBX)); assert.equal(kept.length, 1, 'kept on the device before the reopen');
  // reopen #1: a new page starts from what was kept on the device
  const B = device('B'); B.env.OBX.push(...JSON.parse(JSON.stringify(kept))); await B.pull('exg'); await settle(B);
  // reopen #2 started from the same kept copy (the first page sent it but closed before it could clear it)
  const C = device('C'); C.env.OBX.push(...JSON.parse(JSON.stringify(kept))); await C.pull('exg'); await settle(C);
  const L = await serverList('exg'); assert.deepEqual(L.map((e) => e.id), ['r1']); assert.equal(L[0].a, 300);
});
