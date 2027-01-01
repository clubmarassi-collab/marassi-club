// OWNEDIT1 (2026-12-23, owner «المالك يعرف يعدل في اي حاجه حتي الايراد حتي المصاريف المالك بس»): owner-only in-place edit of money lines, old value kept.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML } from './lib.mjs';
const seg = (a, b) => { const i = HTML.indexOf(a); assert.ok(i >= 0, a); return HTML.slice(i, HTML.indexOf(b, i)); };
const src = seg('/*LOANPAIR1-BEGIN', '/*LOANPAIR1-END*/') + '\n' + seg('const OED_KN=', 'function expModal(q)') + '\n' + seg('/*OWNOPEN1-BEGIN', "document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-oop]')");
function rig(owner = true) {
  const st = { sv: [], lg: [], toast: [], closed: 0, err: '' };
  const env = { S: { owner }, EXG: [{ d: '2026-12-23', cat: 'البيت', h: '', i: '', a: 3400, no: 'V-1', mt: 'cash', ts: 't' }], OTH: [{ id: 'o1', k: 'buf', d: '2026-12-23', a: 1000, mt: 'cash', cat: 'إيجار', w: 'حسن' }], ELC: [{ d: '2026-12-23', mtr: 'l', a: 1000, r: 0, mt: 'cash' }],
    EMP: [{ id: 'e1', n: 'عامل', t: 'd', l: [{ d: '2026-12-23', a: 250, k: 'day', mt: 'cash' }] }], SUP: [{ id: 's1', n: 'شكري', l: [{ k: 'p', d: '2026-12-20', a: 5000, mt: 'cash', ts: 'x' }] }],
    CATS: ['البيت', 'صيانة سباكة'], CH: ['cash', 'insta', 'wallet', 'bank'], meName: () => 'المالك', sv: async (k, v) => st.sv.push([k, JSON.parse(JSON.stringify(v))]), lg: (...a) => st.lg.push(a), closeModal: () => st.closed++, toast: (t) => st.toast.push(t),
    $: () => ({ set textContent(v) { st.err = v } }), money: String, DT: String, METERS: { m: 'مراسي', l: 'لامور' }, today: () => '2026-12-23', uid: () => 'u', esc: String, mtSel: () => '', modal: () => {}, lastCls: () => '2026-12-22', TRF: [], CUS: [], HOME: [], FIX: [], LOC: [], B: [], P: (b) => b.pays || [], CLS: [], ask: async () => true };
  const r = new Function(...Object.keys(env), src + ';return {oedSave,oedRef,oedModal}')(...Object.values(env));
  const form = (k, id, i, v) => ({ dataset: { k, id, i: String(i) }, _v: v });
  global.FormData = class { constructor(f) { this.m = f._v } get(k) { return this.m[k] ?? null } has(k) { return k in this.m } };
  return { st, env, r, form };
}
test('owner edits an expense: amount, item, source; old values kept on the line; one save, one history line', async () => {
  const { st, env, r, form } = rig();
  assert.equal(await r.oedSave(form('exg', '', 0, { a: '3500', d: '2026-12-23', mt: 'cash', cat: 'صيانة سباكة', h: 'm', i: 'خلاط', src: 'fs' })), true);
  const o = env.EXG[0]; assert.equal(o.a, 3500); assert.equal(o.cat, 'صيانة سباكة'); assert.equal(o.fs, 1); assert.equal(o.no, 'V-1', 'number kept');
  assert.equal(o.hx.length, 1); assert.equal(o.hx[0].old.a, 3400); assert.equal(o.hx[0].old.cat, 'البيت'); assert.equal(st.sv.length, 1); assert.equal(st.sv[0][0], 'exg'); assert.equal(st.lg.length, 1);
});
test('income, electricity, staff payment and supplier line can be edited too', async () => {
  const { env, r, form } = rig();
  await r.oedSave(form('oth', 'o1', NaN, { a: '1200', d: '2026-12-23', mt: 'cash', cat: 'إيجار', w: 'حسن' })); assert.equal(env.OTH[0].a, 1200);
  await r.oedSave(form('elc', '', 0, { a: '900', d: '2026-12-23', mt: 'cash', r: '5', i: '' })); assert.equal(env.ELC[0].a, 900);
  await r.oedSave(form('emp', 'e1', 0, { a: '300', d: '2026-12-23', mt: 'cash', k: 'adv', i: '' })); assert.equal(env.EMP[0].l[0].a, 300); assert.equal(env.EMP[0].l[0].loan, 1, 'a daily worker advance is a loan');
  await r.oedSave(form('sup', 's1', 0, { a: '4000', d: '2026-12-20', mt: 'cash', i: '' })); assert.equal(env.SUP[0].l[0].a, 4000); assert.equal(env.SUP[0].l[0].ts, 'x', 'same line, no new voucher');
});
test('staff cannot save an edit; nothing changes when nothing changed; a deleted line is refused', async () => {
  { const { env, r, form } = rig(false); assert.equal(await r.oedSave(form('exg', '', 0, { a: '1', d: '2026-12-23' })), false); assert.equal(env.EXG[0].a, 3400) }
  { const { st, r, form } = rig(); await r.oedSave(form('exg', '', 0, { a: '3400', d: '2026-12-23', mt: 'cash', cat: 'البيت', h: '', i: '', src: '' })); assert.equal(st.sv.length, 0); assert.match(st.toast[0], /مفيش حاجة اتغيرت/) }
  { const { st, r, form } = rig(); assert.equal(await r.oedSave(form('exg', '', 9, { a: '1', d: '2026-12-23' })), false); assert.match(st.err, /اتمسحت/) }
});
test('the edit sends nothing (no WhatsApp call) and the ✏️ button shows for the owner only on every money list', () => {
  assert.ok(!/waApiPost|awTick|supApiTick/.test(src));
  for (const k of ['oth', 'elc', 'emp', 'sup']) assert.ok(HTML.includes('${S.owner?`<button class="ib" data-act="oed" data-k="' + k + '"'), k);
  assert.match(HTML, /function oedB\(r,pr\)\{if\(!r\|\|!S\.owner\|\|pr\)return ''/, 'the expenses page and the treasury use the owner-only pencil');
  assert.match(HTML, /case 'oed':oedModal\(a\.dataset\.k,id,i\);break;/); assert.match(HTML, /case 'oedf':\{const pr=[^\n]*?if\(!await oedSave\(f\)\)\{btn\.disabled=false;break\}if\(pr&&no\)oaRe\(/);
});
test('deleting income, expenses, electricity, supplier lines and monthly-item payments is owner-only, hidden for staff, and logged with the old line', () => {
  for (const k of ['exprm', 'othrm', 'elcrm', 'suprm', 'fixrm']) {
    const i = HTML.indexOf("case '" + k + "':"); assert.ok(i > 0, k); assert.match(HTML.slice(i, i + 60), /^case '\w+':await delRow\('\w+',/, k + ' goes through the one delete road');
    if (k == 'exprm') continue; /* since ALLOUT1 an expense is deleted from its edit window */
    const b = HTML.indexOf('data-act="' + k + '"'); assert.ok(HTML.slice(b - 260, b).includes('${S.owner?`<button class="ib" '), k + ' button');
  }
  const d = HTML.indexOf('async function delRow('), D = HTML.slice(d, d + 1900); assert.match(D, /^async function delRow\(k,id,i,s\)\{if\(!S\.owner\)\{toast\('الحذف للمالك بس',true\);return false\}/); assert.ok(D.includes("lg('🗑️ المالك مسح"), 'logged');
});
