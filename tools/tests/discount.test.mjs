// 2026-12-20: Nesma made a booking with a 5,800 discount (over her limit). The booking was saved and held for the owner,
// but nothing told her why: the contract «didn't print» and no receipt came out. These tests run the real lines from index.html.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between } from './lib.mjs';

const pick = (a, b) => between(a, b).slice(0, -b.length);
const discCode = pick('const SEAS=', 'const base=');
const pendCode = pick('const pendOwn=', 'function waTemplates(');
const prCode = pick('function dqHint(){', '/* ===== wizard ===== */');

function load({ owner = false, wiz = null, cfg = {} } = {}) {
  const log = { toasts: [], docs: [] };
  const S = { owner, wiz };
  const CFG = { discMax: 1000, ...cfg };
  const HALLS = { m: { p: 30000 }, l: { p: 20000 } };
  const B = [];
  const env = {
    S, CFG, HALLS, B,
    P: b => b.pays || [], payPair: () => null, rKey: (b, i) => b.id + i,
    printR: (b, i) => env.printDoc('R' + i, 'receipt ' + i + ' of ' + b.no),
    printC: b => { if (env.pendOwn(b)) { log.toasts.push('contract blocked'); return } env.printDoc('C', 'contract ' + b.no) },
    printDoc: (n, inner, wa) => log.docs.push({ n, inner, wa }),
    capDoc: fn => { let out = ['', '']; const o = env.printDoc; env.printDoc = (n, inner) => { out = [n, inner] }; try { fn() } finally { env.printDoc = o } return out },
    toast: (m) => log.toasts.push(m), ntM: a => String(+a || 0), money: a => (+a || 0) + ' ج',
    waSend: () => log.docs.push({ wa: 'sent' }), waCtext: () => '', wv: d => ({ ...d, disc: +d.disc || 0 }),
  };
  const names = Object.keys(env);
  const f = new Function(...names, discCode + pendCode + prCode + '\nreturn {discMx,pendOwn,dqHint,printCR};');
  const api = f(...names.map(k => env[k]));
  env.pendOwn = api.pendOwn; env.discMx = api.discMx;
  // printCR/dqHint read discMx/pendOwn from their closure (same scope), printC stub reads env.pendOwn
  return { ...api, log, S, CFG };
}

test('limit: global discMax, a season limit wins inside its dates, 0 means owner only', () => {
  const { discMx } = load({ cfg: { discMax: 1500, seas: [{ f: '2027-01-01', t: '2027-01-31', dm: 500 }] } });
  assert.equal(discMx({ date: '2026-12-30' }), 1500);
  assert.equal(discMx({ date: '2027-01-10' }), 500);
  assert.equal(load({ cfg: { discMax: 0 } }).discMx({ date: '2026-12-30' }), 0);
});

test('staff new booking over the limit gets discReq (the real save line)', () => {
  const line = HTML.split('\n').find(l => l.includes('if(!S.owner&&!saved){const mx=discMx(x);'));
  assert.ok(line, 'save line still there');
  const { discMx } = load();
  const run = (owner, saved, disc) => { const x = { date: '2026-12-30', disc }; new Function('S', 'saved', 'x', 'discMx', line.trim())({ owner }, saved, x, discMx); return x };
  assert.equal(run(false, false, 5800).discReq, 5800);
  assert.equal(run(false, false, 900).discReq, undefined);
  assert.equal(run(true, false, 5800).discReq, undefined);
});

test('held contract: receipts still print on paper, nothing goes to WhatsApp, and the reason is said', () => {
  const { printCR, log } = load();
  printCR({ id: 'b1', no: 'MC-0100', date: '2026-12-30', disc: 5800, discReq: 5800, pays: [{ a: 5000 }, { a: 1000 }] });
  assert.equal(log.docs.length, 1, 'one print job');
  assert.match(log.docs[0].inner, /receipt 0[\s\S]*receipt 1/);
  assert.equal(log.docs[0].wa, null, 'no WhatsApp after this print');
  assert.ok(!log.docs.some(d => d.wa === 'sent'));
  assert.match(log.toasts[0], /5800/);
  assert.match(log.toasts[0], /1000/);
  assert.match(log.toasts[0], /الإيصال بيتطبع/);
});

test('held contract with no payment: no empty print, still a clear message', () => {
  const { printCR, log } = load();
  printCR({ id: 'b2', no: 'MC-0101', date: '2026-12-30', disc: 5800, discReq: 5800, pays: [] });
  assert.equal(log.docs.length, 0);
  assert.match(log.toasts[0], /موافقة المالك/);
});

test('approved discount: contract + receipts print together as before', () => {
  const { printCR, log } = load();
  printCR({ id: 'b3', no: 'MC-0102', date: '2026-12-30', disc: 5800, pays: [{ a: 5000 }] });
  assert.equal(log.docs.length, 1);
  assert.match(log.docs[0].inner, /contract MC-0102[\s\S]*receipt 0/);
});

test('wizard warning: staff over the limit only; never for the owner or when the owner edits', () => {
  const wiz = { d: { date: '2026-12-30', disc: '5800' }, editId: null };
  assert.match(load({ wiz }).dqHint(), /أكبر من المسموح/);
  assert.equal(load({ wiz: { ...wiz, d: { ...wiz.d, disc: '800' } } }).dqHint(), '');
  assert.equal(load({ wiz, owner: true }).dqHint(), '');
  assert.equal(load({ wiz: { ...wiz, editId: 'b1' } }).dqHint(), '');
  assert.equal(load({ wiz: null }).dqHint(), '');
});

test('a save that fails online shows an error (never silent)', () => {
  assert.ok(HTML.includes("toast('⚠️ الحجز ما اتحفظش ("), 'error toast in the save catch');
});

test('the phone notification opens the live system, not a claude.ai copy', () => {
  assert.ok(!HTML.includes("encodeURIComponent('https://claude.ai/artifact/"));
});
