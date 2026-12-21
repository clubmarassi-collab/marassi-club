// 2026-12-21: MC-0018's wedding reminder got Meta 131026 «Message undeliverable» (the groom has no WhatsApp the official number can reach).
// Every device warned again on every open and the job never closed. Now: the job is closed once, one bell line, warnings shown once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, line, between } from './lib.mjs';

const stateSrc = between('async function waApiState(', "{s:'sent'}:{s:'queued'}}");
const jobSrc = between('async function supApiJob(', "return st.s!='err'}");
const undelSrc = [line('const WA_UNDEL='), line('const waUndel=')].join('\n');
const bellSrc = between('function bellOnce(', 'return true})}');

function world(messages) {
  const env = { APIR: {}, SUPAH: {}, NTF: {}, warns: [], diag: [], posts: 0 };
  const waApiCall = async () => ({ ok: true, messages });
  const f = new Function('env', 'waApiCall', `
    let APIR=env.APIR,SUPAH=env.SUPAH,NTF=env.NTF;
    const awDiag=(a,b)=>env.diag.push(a);const apiMine=()=>true;const apiPrBusy=()=>false;const sv=async()=>{};
    const supWarn=(k,ti,bd)=>env.warns.push(ti);
    ${undelSrc}
    ${stateSrc}
    ${jobSrc}
    return {waApiState,supApiJob,waUndel};`);
  return Object.assign(env, f(env, waApiCall));
}
const failed = code => [{ idem: 'nt|w|b1|2026-12-23|p1', status: 'failed', err_code: code, err_text: code + ' x', wamid: 'wamid.X', of_n: 1 }];

test('131026 closes the job once and never posts again', async () => {
  const w = world(failed('131026'));
  const st = await w.waApiState('nt|w|b1|2026-12-23');
  assert.equal(st.s, 'failed'); assert.deepEqual(st.codes, ['131026']); assert.ok(w.waUndel(st));
  let gave = 0;
  const r = await w.supApiJob('nt|w|b1|2026-12-23', 'aww|b1|2026-12-23', 0, async () => { w.posts++; return 'queued'; }, async () => {}, 'رسالة تذكير بالفرح', 'MC-0018', async () => { gave++; });
  assert.equal(r, false); assert.equal(gave, 1); assert.equal(w.posts, 0); assert.deepEqual(w.warns, [], 'no «will try again» warning');
});
test('without giveUp (suppliers) the old behaviour stays: one warning, no new post', async () => {
  const w = world(failed('131026'));
  await w.supApiJob('x', 'k', 0, async () => { w.posts++; return 'queued'; }, async () => {}, 'إيصال', 'y');
  assert.equal(w.posts, 0); assert.equal(w.warns.length, 1);
});
test('another failure code is not treated as undeliverable', async () => {
  const w = world(failed('131000'));
  const st = await w.waApiState('nt|w|b1|2026-12-23');
  assert.equal(w.waUndel(st), false);
  let gave = 0;
  await w.supApiJob('nt|w|b1|2026-12-23', 'aww|b1|2026-12-23', 0, async () => 'queued', async () => {}, 't', 'b', async () => { gave++; });
  assert.equal(gave, 0);
});
test('the bell shows a repeated «will try again» warning once (the newest), other lines untouched', () => {
  const bellOnce = new Function(bellSrc + '\nreturn bellOnce;')();
  const W = (t, dv) => ({ t, a: '⚠️ رسالة تذكير بالفرح ما اتبعتتش كاملة من الرقم الرسمي — MC-0018 — هيحاول تاني لوحده', un: dv, n: { k: 'wa', ti: '⚠️ رسالة تذكير بالفرح ما اتبعتتش كاملة من الرقم الرسمي', bd: 'MC-0018' } });
  const other = { t: '2026-12-21T16:40', a: '📲 اتبعت للعميل', n: { k: 'wa', ti: 'x', bd: 'y' } };
  const L = [W('2026-12-21T16:45', 'غاده'), W('2026-12-21T16:43', 'المالك'), other, W('2026-12-21T16:35', 'نسمه'), W('2026-12-21T16:05', 'غاده')];
  const out = bellOnce(L);
  assert.equal(out.length, 2); assert.equal(out[0].t, '2026-12-21T16:45'); assert.equal(out[1], other);
});
test('the app wires it: client notices pass ntUndel, the closing line has a fixed id', () => {
  assert.match(HTML, /async\(id,st\)=>\{await ntUndel\(J,id,st\)\}\);/);
  assert.match(between('async function ntUndel(', 'async function ntApiTick('), /'undel_'\+waHash\(J\.key\)/);
  assert.match(line('function supWarn('), /'supw_'\+waHash\(key\+'\|'\+ti\)/);
});
