// Official WhatsApp «render at save, server delivers»: the real index.html code
// that decides which PC posts, what it posts to /enqueue, and when it hands a
// message back to the desktop sender. The Worker is faked.
import test from 'node:test';
import assert from 'node:assert/strict';
import { between } from './lib.mjs';

const code = between("/* the PC that saved: render once, post every page in one /enqueue", "const APIR={};let AWAPIBUSY=false;").replace(/const APIR=\{\};let AWAPIBUSY=false;$/, '');

function load({ answer, pr } = {}) {
  const calls = [], giveUps = [], diag = [], APIR = {}, saved = [];
  let clock = 1_000_000_000_000;
  const Date2 = class extends Date { static now() { return clock; } };
  const waApiCall = async (path, body) => { calls.push({ path, body }); return answer(path, body, calls); };
  const put = async (b) => { saved.push(b.id); return b; }, sv = async () => {};
  const f = new Function('waApiCall', 'awDiag', 'waJpeg', 'put', 'sv', 'apiGiveUp', 'APIR', 'Date', '$',
    code + '\nreturn {waApiPost, waApiState, awApiJob, apiMine, SAVEDB, put:(b)=>put(b), sv:(k,v)=>sv(k,v), getS:()=>SAVEDS};');
  const api = f(waApiCall, (...a) => diag.push(a.join(' ')), async (x) => 'B64' + x, put, sv, async (k, w) => { giveUps.push([k, w]); }, APIR, Date2, (q) => (q == '#pr' ? (pr || null) : null));
  return { ...api, calls, giveUps, APIR, saved, tick: (ms) => { clock += ms; }, now: () => clock };
}
const ok = (items) => ({ ok: true, http: 200, items: items.map((x) => ({ idem: x.idem, ok: true, status: 'queued' })) });
const rows = (...st) => ({ ok: true, http: 200, messages: st.map((s, i) => ({ idem: 'aw|b1|h|p' + (i + 1), status: s, of_n: st.length })) });

test('all pages go in ONE /enqueue: idem|p1, idem|p2, same group, image header, booking no. as {{1}}', async () => {
  const L = load({ answer: (p, b) => ok(b.items) });
  const r = await L.waApiPost({ idem: 'aw|b1|h', to: '01012345678', kind: 'contract', ref: 'MC-0001', name: 'marassi_booking_contract', body: ['MC-0001'], imgs: ['i1', 'i2'] });
  assert.equal(r, 'queued'); assert.equal(L.calls.length, 1); assert.equal(L.calls[0].path, '/enqueue');
  const it = L.calls[0].body.items;
  assert.deepEqual(it.map((x) => [x.idem, x.grp, x.to, x.kind]), [['aw|b1|h|p1', 'aw|b1|h', '01012345678', 'contract'], ['aw|b1|h|p2', 'aw|b1|h', '01012345678', 'contract']]);
  assert.deepEqual(it[0].msg, { type: 'template', name: 'marassi_booking_contract', lang: 'ar', header_image: { b64: 'B64i1', mime: 'image/jpeg' }, body: ['MC-0001'] });
  const L2 = load({ answer: (p, b) => ok(b.items) });
  await L2.waApiPost({ idem: 'sv|s1|t', to: '0100', kind: 'supplier', ref: 'x', name: 'marassi_receipt', imgs: ['i'] });
  assert.equal('body' in L2.calls[0].body.items[0].msg, false, 'receipt template has no variables');
});

test('enqueue answers: paused (423), signed out (401), server error, network, retry item → retry; refused number → fail', async () => {
  for (const [ans, want] of [
    [{ ok: false, http: 423, status: 'blocked' }, 'retry'], [{ ok: false, http: 401 }, 'retry'], [{ ok: false, http: 500 }, 'retry'],
    [{ ok: false, retryable: true, error: 'net' }, 'retry'], [{ ok: false, http: 503, items: [{ status: 'retry' }] }, 'retry'],
    [{ ok: false, http: 409, items: [{ status: 'blocked' }] }, 'fail'], [{ ok: false, http: 409, items: [{ status: 'optout' }] }, 'fail'],
  ]) {
    const L = load({ answer: () => ans });
    assert.equal(await L.waApiPost({ idem: 'aw|x', to: '0', kind: 'receipt', name: 'marassi_receipt', imgs: ['i'] }), want, JSON.stringify(ans));
  }
});

test('status: nothing / only some pages → none; all sent → sent; any failed or cancelled → failed; waiting → queued', async () => {
  const st = async (a) => (await load({ answer: () => a }).waApiState('aw|b1|h')).s;
  assert.equal(await st({ ok: true, messages: [] }), 'none');
  assert.equal(await st({ ok: true, messages: [{ idem: 'aw|b1|h|p1', status: 'queued', of_n: 2 }] }), 'none');
  assert.equal(await st(rows('sent', 'delivered')), 'sent');
  assert.equal(await st(rows('read')), 'sent');
  assert.equal(await st(rows('sent', 'queued')), 'queued');
  assert.equal(await st(rows('sent', 'failed')), 'failed');
  assert.equal(await st(rows('cancelled')), 'failed');
  assert.equal(await st({ ok: false, http: 500 }), 'err');
  const L = load({ answer: () => rows('sent') }); await L.waApiState('aw|b1|h'); assert.equal(L.calls[0].path, '/status?prefix=' + encodeURIComponent('aw|b1|h|p'));
});

test('the PC that saved posts at once; another PC waits 3 minutes before taking over', async () => {
  const L = load({ answer: (p, b) => (p === '/enqueue' ? ok(b.items) : { ok: true, messages: [] }) });
  let posts = 0; const post = async () => { posts++; return 'queued'; };
  await L.put({ id: 'b1' });
  assert.equal(L.saved.length, 1, 'put still saves'); assert.ok(L.SAVEDB.b1);
  assert.equal(await L.awApiJob('aw|b1|h', 'aw|b1|h', L.SAVEDB.b1, post, async () => {}), true); assert.equal(posts, 1);
  assert.equal(await L.awApiJob('aw|b2|h', 'aw|b2|h', undefined, post, async () => {}), false); assert.equal(posts, 1, 'other PC waits');
  L.tick(170e3); assert.equal(await L.awApiJob('aw|b2|h', 'aw|b2|h', undefined, post, async () => {}), false);
  L.tick(15e3); assert.equal(await L.awApiJob('aw|b2|h', 'aw|b2|h', undefined, post, async () => {}), true); assert.equal(posts, 2, 'after 3 min');
  await L.sv('sup', []); assert.ok(L.getS() > 0, 'saving the suppliers list marks this PC');
});

test('already on the server: no second render; marked done only when every page went out', async () => {
  let ans = rows('queued', 'queued');
  const L = load({ answer: () => ans });
  let posts = 0, done = 0; const post = async () => { posts++; return 'queued'; }, fin = async () => { done++; };
  await L.awApiJob('aw|b1|h', 'aw|b1|h', L.now(), post, fin); assert.deepEqual([posts, done], [0, 0]);
  L.tick(30e3); await L.awApiJob('aw|b1|h', 'aw|b1|h', L.now(), post, fin); assert.equal(L.calls.length, 1, 'asks again only after 60 s');
  ans = rows('sent', 'delivered'); L.tick(31e3); await L.awApiJob('aw|b1|h', 'aw|b1|h', L.now(), post, fin); assert.deepEqual([posts, done], [0, 1]);
  assert.equal(L.giveUps.length, 0);
});

test('server says failed → handed back to the desktop sender at once (with the give-up key); 5 retries → handed back', async () => {
  const L = load({ answer: () => rows('failed') });
  await L.awApiJob('sv|s1|t', 'sv|s1|t:raw', L.now(), async () => 'queued', async () => { throw new Error('must not mark'); });
  assert.deepEqual(L.giveUps.map((g) => g[0]), ['sv|s1|t:raw']);
  const R = load({ answer: () => ({ ok: true, messages: [] }) }); let posts = 0;
  for (let i = 0; i < 5; i++) { await R.awApiJob('aw|b9|h', 'aw|b9|h', R.now(), async () => { posts++; return 'retry'; }, async () => {}); R.tick(121e3); }
  assert.equal(posts, 5); assert.equal(R.giveUps.length, 1);
  const F = load({ answer: () => ({ ok: true, messages: [] }) });
  await F.awApiJob('aw|b8|h', 'aw|b8|h', F.now(), async () => 'fail', async () => {}); assert.equal(F.giveUps.length, 1, 'refused → at once');
});

test('print page open on the saving PC: waits (no Worker call, no retry count, no hand-back), then posts on the next tick once it closes', async () => {
  const pr = { className: 'show' }; let posts = 0;
  const L = load({ answer: () => ({ ok: true, messages: [] }), pr });
  for (let i = 0; i < 12; i++) { assert.equal(await L.awApiJob('aw|b7|h', 'aw|b7|h', L.now(), async () => { posts++; return 'queued'; }, async () => {}), false); L.tick(60e3); }
  assert.deepEqual([posts, L.calls.length, L.giveUps.length, 'aw|b7|h' in L.APIR], [0, 0, 0, false]);
  pr.className = ''; L.tick(20e3);
  assert.equal(await L.awApiJob('aw|b7|h', 'aw|b7|h', L.now() - 13 * 60e3, async () => { posts++; return 'queued'; }, async () => {}), true);
  assert.equal(posts, 1);
});
