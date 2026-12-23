// SUPPAY1 (2026-12-23, owner's 21/12 rule): a supplier payment waits 10 min (a typo fixed or deleted never goes), an unusual amount waits for the owner in the bell,
// and a voucher that was sent and then deleted gets one bell line.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a); assert.ok(i >= 0, a); return HTML.slice(i, HTML.indexOf(b, i)); };
const lib = seg('/*SUPPAY1*/const SUP_PAY_WAIT', "document.addEventListener('click',async e=>{const a=e.target.closest&&e.target.closest('[data-act=suppayok]");
const mk = (env) => new Function(...Object.keys(env), lib + ';return {supPayOdd,supPayHold,supDelWatch,SUP_PAY_WAIT}')(...Object.values(env));
const base = () => { const st = { lg: [], sv: 0 }; return { st, env: { NTF: {}, SUP: [], money: (a) => String(a), DT: String, waHash: String, lg: (...a) => st.lg.push(a), sv: async () => { st.sv++ } } } };
test('normal amounts go; a huge jump or a huge first payment is unusual', () => {
  const { env } = base(), { supPayOdd } = mk(env);
  const s = { l: [{ k: 'p', a: 5000, ts: 't1' }, { k: 'p', a: 8000, ts: 't2' }] };
  assert.equal(supPayOdd(s, { k: 'p', a: 9000, ts: 't3' }), '');
  assert.match(supPayOdd(s, { k: 'p', a: 30000, ts: 't3' }), /3 أضعاف/);
  assert.equal(supPayOdd({ l: [] }, { k: 'p', a: 20000, ts: 'x' }), '');
  assert.match(supPayOdd({ l: [] }, { k: 'p', a: 60000, ts: 'x' }), /أول دفعة/);
  assert.equal(supPayOdd({ l: [{ k: 'p', a: 100, ts: 'a' }] }, { k: 'p', a: 900, ts: 'b' }), '', 'small sums never held');
});
test('the hold writes one bell line with the owner buttons, once', async () => {
  const { st, env } = base(), { supPayHold } = mk(env);
  await supPayHold({ n: 'شكري' }, { k: 'p', a: 60000, d: '2026-12-23' }, 'awv|s1|t', 'why'); await supPayHold({ n: 'شكري' }, { k: 'p' }, 'awv|s1|t', 'why');
  assert.equal(st.lg.length, 1); assert.equal(st.lg[0][2].wa.t, 'payhold'); assert.ok(env.NTF['suppay|awv|s1|t']);
});
test('a sent voucher deleted afterwards → one bell line; a refused one or one still there → none', async () => {
  const { st, env } = base(); const now = new Date().toISOString();
  env.SUP = [{ id: 's1', n: 'شكري', l: [{ ts: 'kept' }] }];
  env.NTF = { 'awv|s1|gone': { ts: now }, 'awv|s1|kept': { ts: now }, 'awv|s1|no': { ts: now, no: 1 }, 'awv|s1|old': { ts: '2026-01-01T00:00:00Z' } };
  const { supDelWatch } = mk(env); await supDelWatch(); await supDelWatch();
  assert.equal(st.lg.length, 1); assert.match(st.lg[0][0], /اتمسح بعدها/); assert.ok(env.NTF['supdel|awv|s1|gone']);
});
test('the send loop waits 10 min, holds unusual amounts before anything is rendered or posted', () => {
  const t = seg('async function supApiTick(){', '/* monthly orders + their changes */');
  const w = t.indexOf('SUP_PAY_WAIT'), o = t.indexOf('supPayOdd(s,e)'), j = t.indexOf('supApiJob(');
  assert.ok(w > 0 && o > w && j > o); assert.ok(t.includes("NTF['supok|'+key]!==1"));
  assert.equal(mk(base().env).SUP_PAY_WAIT, 600000);
});
test('the bell shows owner buttons for a held voucher', () => {
  assert.match(HTML, /else if\(w\.t=='payhold'&&w\.key\)btn=S\.owner/); assert.match(HTML, /data-act="suppayok"/); assert.match(HTML, /data-act="suppayno"/);
});
