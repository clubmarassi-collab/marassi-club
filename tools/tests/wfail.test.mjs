// Owner 23/12 (photo): «worker 131026 Message undeliverable» ×4 with no name or booking. A client message that did not arrive now says who, which booking (hall + date), what, the number and what to do; one line per message.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, line, between } from './lib.mjs';
const block = between('/*WFAIL-BEGIN', '/*WFAIL-END*/'), pure = block.slice(0, block.indexOf('/* the window behind the line */'));
const bk = { id: 'b1', no: 'MC-0900', gn: 'عريس تجربة', gp: '01000000001', bp: '01000000002', hall: 'm', date: '2026-12-23', pays: [{ no: 'R-1', a: 1000 }] };
function world(o = {}) {
  const env = { B: [bk], NTF: {}, OBXL: null, S: { logs: [] }, out: [], ...o };
  return Object.assign(env, new Function('env', `
    let B=env.B,NTF=env.NTF,OBXL=env.OBXL;const S=env.S,P=b=>b.pays,money=a=>a+' ج',wakNum=x=>String(x||'').replace(/^\\+?2(?=01)/,''),dg=String,phK=wakNum;
    const ntHall=x=>x.hall=='l'?'لامور':'مراسي',dmy=d=>d.split('-').reverse().join('/'),waHash=s=>'h'+s,sv=async()=>{},lg=(a,ref,n,id)=>env.out.push({a,ref,n,id}),waApiCall=async()=>({ok:true,rows:env.rows||[]});
    const awJobs=()=>env.jobs||[];
    ${line('function awIdem(')}
    ${between('function bellOnce(', 'return true})}')}
    ${pure}*/
    return {awIdem,wfAlert,wfOld,wfRows,bellOnce,wfWhat};`.replace(/\*\/\n    return \{awIdem/, '\n    return {awIdem'))(env));
}
const j = { b: bk, ph: '01000000001', needC: true, am: [2, 3], rs: [0], q: 'm3' };
test('the alert names the client, booking, hall, date, what and number; no English text', async () => {
  const w = world(); const id = w.awIdem(bk, j); w.rows = [{ idem: id + '|p1', to_num: '201000000001' }];
  await w.wfAlert(id, { codes: ['131026'] }, 'worker 131026', { b: bk, j });
  assert.equal(w.out.length, 1); const { a, n, id: did } = w.out[0];
  for (const s of ['عريس تجربة', 'MC-0900', 'مراسي 23/12/2026', '01000000001', 'ملحق 2 و3', 'R-1']) assert.ok(a.includes(s), s);
  assert.ok(!/131026|undeliverable|worker/i.test(a + n.ti + n.bd)); assert.ok(did.startsWith('wfail_'), 'fixed id: several devices write one line');
  await w.wfAlert(id, { codes: ['131026'] }, '', { b: bk, j }); assert.equal(w.out.length, 1, 'once');
  assert.equal(w.NTF['apip|' + id].ph, '01000000001');
});
test('same number → same id (never sent twice); a new number in the booking → one new id', async () => {
  const w = world(), id = w.awIdem(bk, j); assert.equal(w.awIdem(bk, j), id);
  w.NTF['apip|' + id] = { ts: '', ph: '01000000001' }; assert.equal(w.awIdem(bk, j), id);
  const id2 = w.awIdem(bk, { ...j, ph: '01000000002' }); assert.notEqual(id2, id); assert.ok(!(id2 + '|p1').startsWith(id + '|p'));
  w.NTF['apip|' + id] = { ts: '' }; assert.equal(w.awIdem(bk, { ...j, ph: '01000000002' }), id, 'number not known → no resend');
});
const pg = (id, n, what, text, at = '2026-12-23T19:25:03Z') => ({ dev: 'outbox', what, at, ref: 'MC-0900', text, act: 'confirm:201000000001', idem: id + '|p' + n });
test('four pages of one contract = one line, and none when the app already wrote it', () => {
  const L = [1, 2, 3, 4].map(n => pg('aw|b1|x', n, 'failed', '❌ عقد MC-0900 ماتبعتتش: الرقم ده مفيش عليه واتساب أو الرقم غلط'));
  const w = world(), r = w.wfRows(L); assert.equal(r.length, 1); assert.ok(r[0].n.bd.includes('مراسي 23/12/2026') && r[0].n.bd.includes('01000000001'));
  const w2 = world({ S: { logs: [{ t: '1', a: '', n: { ti: 'x', wf: { ids: ['aw|b1|x'] } } }] } }); assert.equal(w2.wfRows(L).length, 0);
});
test('supplier and summary lines pass through untouched', () => {
  const s = { dev: 'outbox', what: 'summary', at: '2026-12-22T20:00:00Z', text: '📊 ملخص' }, v = { dev: 'outbox', what: 'failed', at: '2026-12-22T20:00:00Z', ref: 'V-1', text: '❌ إيصال مورد V-1 ماتبعتتش: x', idem: 'awv|s|p1' };
  const r = world().wfRows([s, v]); assert.deepEqual(r, [s, v]);
});
test('an old English alert is shown the new way, and two devices\' copies show once', () => {
  const w = world(), id = w.awIdem(bk, j), t = '2026-12-23T19:21:26.000Z'; w.NTF['apip|' + id] = { ts: t }; w.jobs = [{ ...j }];
  const old = d => ({ t: d, a: '⚠️ رسالة واتساب من الرقم الرسمي (b1) جزء منها', n: { k: 'wa', ti: '⚠️ رسالة رسمية ناقصة', bd: 'worker 131026 131026 Message undeliverable' } });
  const r = w.bellOnce([old('2026-12-23T19:22:21Z'), old(t)].map(w.wfOld)); assert.equal(r.length, 1); assert.ok(r[0].n.ti.includes('عريس تجربة') && !/undeliverable/.test(r[0].n.bd));
});
test('nothing is sent to another number from the window: only the groom number in the booking or the owner\'s button', () => {
  assert.ok(!/\/enqueue|waApiPost\(/.test(block)); assert.match(block, /if\(!S\.owner\)\{toast\('للمالك بس',true\);return\}/);
});
test('the owner look has dark scroll bars and no sideways bar in windows', () => { assert.match(HTML, /scrollbar-color:rgba\(91,231,255,\.45\) #04101C/); assert.match(HTML, /html\.jvx #modal:not\(\.lxfull\)\{overflow-x:hidden!important\}/) });
