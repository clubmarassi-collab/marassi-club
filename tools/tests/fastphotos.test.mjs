// Tests for the fast group pull, the official-number photos and the stall alerts. They run the real lines from index.html
// inside a sandbox with fake PowerShell / database / Worker. Nothing touches WhatsApp or a real PC.
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { between } from './lib.mjs';

const CAP = between('function mcCap(text, msgMs) {', '  return out;\n}');
const RUN = between('const WP_FAST_EVERY', 'setInterval(wpWatch,5*60000);');
const WO = between('let WOBUSY=false', 'window.woPull=woPull;');
const CARD = between('async function wpCard(', "nm}}");
const TRF = between('async function wpTrf(', ',amt}}');
const T0 = Date.parse('2026-12-17T14:00:00+02:00');

function box(extra = {}) {
  const ls = new Map();
  const c = {
    console, Date, JSON, Math, String, Number, Promise, RegExp, Object, Array, Intl, isFinite, isNaN, btoa: (s) => Buffer.from(s, 'binary').toString('base64'), unescape, encodeURIComponent,
    navigator: { userAgent: 'Mozilla/5.0 (Windows NT 10.0)', onLine: true }, window: {},
    localStorage: { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), _m: ls },
    setInterval: () => 0, setTimeout, tmo: (p) => p,
    S: { authReady: true }, db: { doc: (p) => ({ get: async () => { const v = c._docs[p]; return v ? { exists: true, data: () => v } : { exists: false }; } }) }, _docs: {},
    DESK: { childProcess: {}, notification: { show: async (o) => { c._notes.push(o.body); } } }, _notes: [],
    WP_PC: 'DESKTOP-UM19QKO', WP_FROM: '2026-12-17 00:00', WP_EVERY: 8 * 60000, WP_IDLE: 120, WPBUSY: false, WPLAST: 0,
    WPG: [{ k: 'card', n: 'بطاقة حجز' }, { k: 'trf', n: 'دفعات الانستاباي و المحفظة' }, { k: 'elc', n: 'كروت الشحن *' }],
    WPF_VER: 'v1', WPF_FILES: { 'wa-fast.ps1': 'QQ==' }, PCIDLE: { v: 0 },
    _diag: [], _dbw: [], _ps: [], _lg: [], _alerts: [],
    wpDiag: (a, b) => c._diag.push(a + ' ' + b), dbw: (col, id, v) => { c._dbw.push([id, v]); c._docs[col + '/' + id] = v; },
    lg: (...a) => c._lg.push(a), dvAlert: (...a) => c._alerts.push(a),
    scanSub: () => {}, wpSm: async () => null, pcIdleS: async () => c._idle ?? 300, _idle: 300, pcNameLearn: async () => {},
    wpT: (x) => { const t = new Date(x).getTime(); return isNaN(t) ? 0 : t; },
    wpSince: (k) => ls.get('mcwp_' + k) || '2026-12-17 00:00', wpSetSince: (k, v) => { if (v > (ls.get('mcwp_' + k) || '')) ls.set('mcwp_' + k, v); },
    wpPs: (g) => 'OLD ' + g, _one: [], wpOne: async (g, it) => { c._one.push(g.k + ' ' + it.msgTime); return c._oneRes ? c._oneRes(g, it) : 'ok'; },
    psRun: async (ps) => { c._ps.push(ps); return { stdout: c._psOut(ps) }; }, _psOut: () => '',
    ...extra,
  };
  return vm.createContext(c);
}
const load = (c, code, names) => vm.runInContext(code + '\n;Object.assign(globalThis,{' + names + '});', c);
const lines = (...o) => o.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join('\r\n');

test('caption reader in the app is the same as in the Worker', async () => {
  const { mcCap } = await import('../../../worker/src/photocap.js').catch(() => ({}));
  const c = box(); load(c, CAP, 'mcCap');
  for (const s of ['دفعه 5000 فرح 23/12 مراسي', 'بطاقة ٢٣/١٢ لامور', 'عداد المكتب', 'صورة', 'تحويل 12,500 يوم 30 ديسمبر']) {
    const a = c.mcCap(s, T0); assert.ok(a.kind !== undefined);
    if (mcCap) assert.deepEqual(JSON.stringify(a), JSON.stringify(mcCap(s, T0)), s);
  }
  assert.equal(c.mcCap('دفعه 5000 فرح 23/12 مراسي', T0).date, '2026-12-23');
});

test('fast path: photos come in with nobody waiting for the mouse to stop, «since» moves, success is recorded', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO'); c._idle = 0;   // someone is working on the PC right now
  c._psOut = (ps) => /Marassi-wa-fast';New-Item/.test(ps) ? 'WROTE' : /wa-fast\.ps1/.test(ps) ? lines({ out: 'C:\\x\\a.jpg', msgTime: '2026-12-17 13:05:10', sender: 'نسمة', caption: 'بطاقة 23/12 مراسي', file: 'wa_a.jpg' }, 'FASTOK 1') : '';
  load(c, RUN, 'wpRun,wpWatch');
  const r = await c.wpRun();
  assert.match(r, /card:ok/);
  assert.equal(c._ps.filter((p) => /^OLD/.test(p)).length, 0, 'old (mouse) method not used');
  assert.equal(c.localStorage.getItem('mcwp_card'), '2026-12-17 13:06');
  assert.ok(c._dbw.some(([id]) => id === 'wapull_ok'));
  assert.equal(await c.wpRun(), 'wait', 'next fast run after 30 s');
});

test('fast path closed → turns it on (WhatsApp restarted only when the PC is idle); the old mouse method stays off (WhatsApp never on screen)', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO'); c._idle = 300;
  c._psOut = (ps) => /New-Item -ItemType Directory/.test(ps) ? 'HAVE' : /wa-fast-setup\.ps1/.test(ps) ? (/-Restart/.test(ps) ? 'SET policy\r\nPORT_OPEN' : 'SET policy\r\nNEEDS_RESTART') : /wa-fast\.ps1/.test(ps) ? 'NOCDP' : /^OLD/.test(ps) ? lines({ out: 'C:\\o.jpg', msgTime: '2026-12-17 13:10:00', sender: 'x', file: 'o.jpg' }) : '';
  load(c, RUN, 'wpRun');
  const r = await c.wpRun();
  await new Promise((res) => setTimeout(res, 20));
  assert.equal(c._ps.filter((p) => /^OLD/.test(p)).length, 0, 'old method never runs (owner 2026-12-18)');
  assert.equal(r, 'wait');
  assert.ok(c._ps.some((p) => /wa-fast-setup\.ps1.*-Restart/.test(p)), 'setup restarted WhatsApp while idle');
  assert.ok(c._diag.some((d) => /fastsetup .*PORT_OPEN/.test(d)));
});

test('setup never restarts WhatsApp while someone is using the PC', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO'); c._idle = 5;
  c._psOut = (ps) => /New-Item -ItemType Directory/.test(ps) ? 'HAVE' : /wa-fast-setup\.ps1/.test(ps) ? 'SET policy\r\nNEEDS_RESTART' : /wa-fast\.ps1/.test(ps) ? 'NOCDP' : '';
  load(c, RUN, 'wpRun');
  assert.equal(await c.wpRun(), 'wait');
  await new Promise((res) => setTimeout(res, 20));
  assert.equal(c._ps.filter((p) => /-Restart/.test(p)).length, 0);
  assert.equal(c._ps.filter((p) => /^OLD/.test(p)).length, 0);
});

test('every block leaves a reason: on the PC, in diag, and as a Windows notice when the database is gone', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO'); c.db = null;
  load(c, RUN, 'wpRun,wpSkip');
  const r = await c.wpRun(); assert.equal(r, 'nodb'); c.wpSkip(r);
  assert.match(c.localStorage.getItem('mcwp_log'), /nodb/);
  await new Promise((res) => setTimeout(res, 5));
  assert.match(c._notes[0], /سحب صور الواتساب واقف/);
});

test('owner PC whose name was never learned learns it and keeps going', async () => {
  const c = box(); c.pcNameLearn = async () => c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO');
  c._psOut = (ps) => /New-Item -ItemType Directory/.test(ps) ? 'HAVE' : 'FASTOK 0';
  load(c, RUN, 'wpRun'); assert.match(await c.wpRun(), /fast|sm:/);
});

test('another office PC stays quiet (no diag noise)', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-TEHV4CL');
  load(c, RUN, 'wpRun,wpSkip'); const r = await c.wpRun(); c.wpSkip(r);
  assert.equal(r, 'notpc'); assert.equal(c._diag.length, 0);
});

test('internet down: nothing is processed and nothing is skipped over', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO'); c.navigator.onLine = false;
  load(c, RUN, 'wpRun'); assert.equal(await c.wpRun(), 'offline'); assert.equal(c._ps.length, 0);
});

test('a photo that could not be saved (net) holds «since» so it is pulled again', async () => {
  const c = box(); c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO');
  c._oneRes = (g, it) => (it.msgTime === '2026-12-17 13:20:00' ? 'net' : 'ok');
  c._psOut = (ps) => /New-Item -ItemType Directory/.test(ps) ? 'HAVE' : /wa-fast\.ps1/.test(ps) && /QmF0YXFh|2KjYt9in2YLYqSDYrdis2LI=/.test(ps) ? lines({ out: 'a', msgTime: '2026-12-17 13:10:00', file: 'a' }, { out: 'b', msgTime: '2026-12-17 13:20:00', file: 'b' }, { out: 'c', msgTime: '2026-12-17 13:30:00', file: 'c' }, 'FASTOK 3') : 'FASTOK 0';
  load(c, RUN, 'wpRun'); await c.wpRun();
  assert.equal(c.localStorage.getItem('mcwp_card'), '2026-12-17 13:11');
});

test('watchdog: no successful pull for 30 minutes in working hours → bell + owner WhatsApp once, with the reason', async () => {
  const c = box();
  c._docs['diag/wapull_ok'] = { t: new Date(Date.now() - 45 * 60000).toISOString() };
  c._docs['diag/wapull_last'] = { t: new Date(Date.now() - 60000).toISOString(), r: 'notidle', why: 'فيه حد شغال على الجهاز' };
  c.Intl = { DateTimeFormat: function () { return { format: () => '14' }; } };
  load(c, RUN, 'wpWatch');
  await c.wpWatch(); await c.wpWatch();
  assert.equal(c._lg.length, 1); assert.equal(c._alerts.length, 1);
  assert.match(c._lg[0][0], /واقف من 45 دقيقة — فيه حد شغال على الجهاز/); assert.equal(c._lg[0][2].k, 'prnh');
});

test('watchdog is quiet at night', async () => {
  const c = box(); c._docs['diag/wapull_ok'] = { t: '2026-01-01T00:00:00Z' };
  c.Intl = { DateTimeFormat: function () { return { format: () => '2' }; } };
  load(c, RUN, 'wpWatch'); await c.wpWatch(); assert.equal(c._lg.length, 0);
});

// ---- caption dates in the matchers ----
const bk = (o) => ({ id: o.no, st: 'مؤكد', hall: 'm', gn: 'محمد علي', ...o });
function matchBox(B, ai = null) {
  const c = box({ B, P: (b) => b.pays || [], pKey: (p) => p.no, trfImgs: () => [], money: (n) => String(n), today: () => '2026-12-17', wpHasCard: () => false, wpNameHit: () => false, wpAsk: async () => ai, METERS: {}, wpNorm: (s) => s });
  load(c, CAP + '\n' + CARD + '\n' + TRF, 'wpCard,wpTrf'); return c;
}
test('ID card photo: wedding date + venue in the caption picks the booking (no ID number read)', async () => {
  const c = matchBox([bk({ no: 'MC-0001', date: '2026-12-23' }), bk({ no: 'LM-0002', date: '2026-12-23', hall: 'l' }), bk({ no: 'MC-0003', date: '2026-12-24' })]);
  const r = await c.wpCard({ msgTime: '2026-12-17 13:00:00', caption: 'بطاقة فرح 23/12 لامور', sender: 'x' }, 'data:', null);
  assert.equal(r.b.no, 'LM-0002');
  const r2 = await c.wpCard({ msgTime: '2026-12-17 13:00:00', caption: 'بطاقة 23/12', sender: 'x' }, 'data:', null);
  assert.equal(r2.b, undefined); assert.match(r2.why, /أفراح يوم 2026-12-23/);
});
test('payment photo: «دفعه 5000 فرح 23/12 مراسي» links to that wedding\'s 5000 payment, even if entered days ago', async () => {
  const B = [bk({ no: 'MC-0001', date: '2026-12-23', pays: [{ no: 'P1', a: 3000, mt: 'insta', ts: '2026-12-01T10:00:00' }, { no: 'P2', a: 5000, mt: 'insta', ts: '2026-12-02T10:00:00' }] }), bk({ no: 'MC-0009', date: '2026-12-30', pays: [{ no: 'P9', a: 5000, mt: 'insta', ts: '2026-12-17T12:50:00' }] })];
  const c = matchBox(B);
  const r = await c.wpTrf({ msgTime: '2026-12-17 13:00:00', caption: 'دفعه 5000 فرح 23/12 مراسي' }, 'data:');
  assert.equal(r.b.no, 'MC-0001'); assert.equal(r.p.no, 'P2');
});

// ---- official number ----
function woBox(o = {}) {
  const calls = [];
  const c = box({ B: o.B || [], OFF: () => false, waApiOn: () => true, staff: () => true, devId: () => 'pc', SCN: {}, chain: async (k, f) => f(), wpImg: async () => 'data:image/jpeg;base64,xx', wpHasCard: () => false, wpD: (ms) => new Date(ms).toISOString().slice(0, 10), wpHash: (s) => String(s.length), wpAsk: async () => o.ai || null, wpLocal: () => {},
    waApiCall: async (p, b) => { calls.push([p, b]); if (o.api) return o.api(p, b); if (p === '/photos/next') return { ok: true, photos: o.photos || [] }; if (p.startsWith('/photos/data')) return { ok: true, b64: 'AAAA' }; return { ok: true }; } });
  c.db.doc = () => ({ set: async () => {}, get: async () => ({ exists: false }) });
  c.wpOne = async (g, it) => { c._one.push([g.k, it.caption, it.id]); const k = o.link ? o.link(g, it) : 'wain'; c.SCN[it.id] = { k, t: k === 'wain' ? '' : 'بطاقة العريس — MC-0001', r: 'MC-0001', why: 'x' }; return 'ok'; };
  load(c, WO, 'woPull,woOne'); c.calls = calls; return c;
}
const ph = (o) => ({ id: 7, at: '2026-12-17T11:00:00.000Z', num: '201011112222', cap: '', extra: '', cp: {}, ...o });
test('official number: linked photo → «✓ اتسجلت» back to the sender', async () => {
  const c = woBox({ photos: [ph({ cap: 'بطاقة 23/12 مراسي', cp: { kind: 'card', date: '2026-12-23', hall: 'm' } })], link: () => 'card' });
  await c.woPull();
  const d = c.calls.find(([p]) => p === '/photos/done'); assert.match(d[1].text, /^اتسجلت: بطاقة العريس — MC-0001/);
});
test('official number: not sure → asks the sender with the weddings to pick from', async () => {
  const B = [bk({ no: 'MC-0001', date: '2026-12-23' }), bk({ no: 'LM-0002', date: '2026-12-23', hall: 'l' })];
  const c = woBox({ B, photos: [ph({ cap: 'بطاقة 23/12', cp: { kind: 'card', date: '2026-12-23' } })] });
  await c.woPull();
  const a = c.calls.find(([p]) => p === '/photos/ask'); assert.deepEqual(a[1].options.map((x) => x.v), ['MC-0001', 'LM-0002']);
  assert.match(a[1].text, /البطاقة دي لأنهي فرح/);
});
test('official number: meter without which meter → three buttons', async () => {
  const c = woBox({ photos: [ph({ cap: 'عداد', cp: { kind: 'elc', mtr: '' } })] });
  await c.woPull();
  const a = c.calls.find(([p]) => p === '/photos/ask'); assert.equal(a[1].options.length, 3);
});
test('official number: type unknown and no answer → «محتاجة ربط», never guessed onto a booking', async () => {
  const c = woBox({ photos: [ph({})] });
  await c.woPull();
  assert.equal(c._one.length, 0, 'not matched to any booking');
  assert.equal(c.calls.find(([p]) => p === '/photos/done')[1].ref, 'wain');
});
test('official number: old Worker (no photos yet) → waits 10 minutes, no errors', async () => {
  const c = woBox({ api: () => ({ ok: false, http: 404 }) });
  await c.woPull(); await c.woPull();
  assert.equal(c.calls.length, 1);
});
test('official number: internet down while linking → left for the next try (nothing marked done)', async () => {
  const c = woBox({ photos: [ph({ cp: { kind: 'card' } })], api: (p) => (p === '/photos/next' ? { ok: true, photos: [ph({ cp: { kind: 'card' } })] } : p.startsWith('/photos/data') ? { ok: false, retryable: true } : { ok: true }) });
  await c.woPull();
  assert.equal(c.calls.filter(([p]) => p === '/photos/done').length, 0);
});

test('live watcher: a photo in queue.json goes into the system within the next tick and is acknowledged (no window, no idle wait)', async () => {
  const LIVE = between('const WPL_D=', '}finally{WPL.busy=false}}');
  const files = {}, now = new Date();
  const z = (n) => String(n).padStart(2, '0');
  const mt = now.getFullYear() + '-' + z(now.getMonth() + 1) + '-' + z(now.getDate()) + ' ' + z(now.getHours()) + ':' + z(now.getMinutes()) + ':' + z(now.getSeconds());
  files['alive.txt'] = new Date().toISOString() + ' LIVE 1';
  files['queue.json'] = JSON.stringify([{ seq: 1, gk: 'trf', out: 'C:\\m\\wa_1.jpg', msgTime: mt, sender: 'x', caption: 'تحويل 10000', file: 'wa_1.jpg', id: 'false_1@g.us_ABC' }]);
  const c = box({ WPFINST: true, _idle: 0, wpOk: () => {}, wpLocal: (k, v) => c._loc.push(k + ' ' + v), _loc: [] });
  c.DESK.fs = { readFile: async (p, e) => { const k = p.split('\\').pop(); if (e === 'base64') return 'QUJD'; if (!(k in files)) throw new Error('nofile'); return files[k]; }, writeFile: async (p, d) => { files[p.split('\\').pop()] = d; } };
  c.localStorage.setItem('mcpcname', 'DESKTOP-UM19QKO');
  load(c, LIVE, 'wplTick,WPL');
  await c.wplTick();
  assert.deepEqual(c._one.map((x) => x.split(' ')[0]), ['trf']);
  assert.equal(files['ack.txt'], '1');
  assert.ok(JSON.parse(files['groups.json']).length === 3 && files['ping.txt']);
  await c.wplTick(); assert.equal(c._one.length, 1, 'not taken twice');
  assert.equal(c._ps.length, 0, 'no PowerShell started while the watcher is alive');
});
