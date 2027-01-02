// PAYHIDE1 (24/12/2026): what a hidden employee (hid) is paid must not reach the accountant's or the booking screens, not by name, not by amount and not inside a total.
// DRAWHIDE1 (29/12/2026): the same for a monthly line that is the owner's own (not home, not charity): its name, its payments and its amounts.
// The same made-up accounts are opened twice with only the hidden employee's pay changed; every screen, window and paper a staff login can open must read exactly the same.
//   node payhide.mjs <dir-with-index.html>          sample accounts (every name below is invented)
//   DATA=<file.json> NOW=<iso> node payhide.mjs <dir>   the same on a private copy of real data, never in this public repo's runs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const NOW = process.env.NOW || '2026-12-20T16:00:00Z', T = new Date(NOW).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }), YM = T.slice(0, 7);
const pay = (d, a, no, k = 'day') => ({ d, a, mt: 'cash', no, k, m: d.slice(0, 7), ts: d + 'T18:00:00Z', u: 'تجربة' });
const bk = (id, no, hall, date) => ({ id, no, hall, date, per: 'e', st: 'مؤكد', gn: 'عريس ' + no, bn: 'عروسة ' + no, gp: '01000000000', guests: 200, cts: '2026-11-20T10:00:00Z', cd: '2026-11-20', adds: {}, extras: [], shows: [], pays: [{ d: '2026-11-21', a: 8000, mt: 'cash', no: 'R-' + id, ts: '2026-11-21T18:00:00Z', u: 'تجربة' }] });
function sample() {
  return { cfg: { halls: { m: { p: 25000 }, l: { p: 15000 } }, open: { cash: 10000, cus: 0, insta: 0, wallet: 0, bank: 0 } }, B: [bk('b1', 'MC-9001', 'm', '2026-12-19'), bk('b2', 'LM-9001', 'l', '2026-12-20')],
    emp: [
      { id: 'h1', n: 'موظف مخفي شهري', t: 'm', r: 7000, c: 1, h: '', hid: true, l: [{ ...pay(T, 500, 'V-9001', 'adv'), fs: 1 }, { ...pay('2026-12-10', 700, 'V-9002', 'sal'), fs: 1 }, { ...pay(T, 2000, 'V-9014', 'adv'), loan: 1, fs: 1 }, { ...pay('2026-12-12', 2100, 'V-9015', 'adv'), loan: 1, mt: 'wallet' }, { ...pay(T, -250, 'V-9016', 'adv'), loan: 1, rp: 1, fs: 1 }, { d: T, a: 300, k: 'sal', m: YM, mt: 'loan', i: 'خصم من السلفة', ts: NOW, u: 'تجربة' }] }, // OWNLOAN1: a loan on its own, a part paid back, and a part taken off it
      { id: 'h2', n: 'موظف مخفي يومي', t: 'd', r: 300, c: 1, h: '', hid: true, l: [{ ...pay('2026-12-19', 100, 'V-9003'), fs: 1 }] },
      { id: 'w1', n: 'ستاف تجربة', t: 'd', r: 200, c: 2, h: 'm', l: [pay('2026-12-19', 150, 'V-9004')] },
      { id: 'w2', n: 'شهري تجربة', t: 'm', r: 6000, c: 1, h: '', l: [pay('2026-12-10', 1000, 'V-9005', 'adv')] },
    ], exg: [{ id: 'e1', d: T, cat: 'أخرى', i: 'تجربة', a: 70, mt: 'cash', no: 'V-9006', u: 'تجربة', ts: NOW }], fix: [
      { id: 'f1', n: 'بند خاص تجربة', a: 5000, k: 'draw', l: [{ ...pay(T, 900, 'V-9007'), fs: 1 }, { ...pay('2026-12-10', 800, 'V-9008'), fs: 1 }, pay('2026-12-11', 333, 'V-9011'), { ...pay('2026-12-11', 444, 'V-9012'), mt: 'insta' }] }, { id: 'f5', n: 'رد فلوس حجز تجربة', a: 0, k: 'draw', l: [pay('2026-12-11', 222, 'V-9013')] },
      { id: 'f2', n: 'البيت تجربة', a: 0, k: 'draw', l: [pay(T, 60, 'V-9009')] }, { id: 'f3', n: 'صدقة تجربة', a: 0, k: 'draw', l: [pay(T, 40, 'V-9010')] }, { id: 'f4', n: 'إيجار تجربة', a: 100, k: 'exp', l: [] }], att: [{ id: 'a1', d: '2026-12-10', e: 'h1', in: '16:00' }, { id: 'a2', d: '2026-12-10', e: 'w2', in: '16:00' }] };
}
function real(file) {
  const D = JSON.parse(readFileSync(file, 'utf8')).docs, o = { logs: Object.entries(D).filter(([p]) => /^log\//.test(p)).map(([, v]) => v) };
  o.B = Object.entries(D).filter(([p]) => /^bookings\/[^/]+$/.test(p)).map(([p, v]) => ({ ...v, id: p.split('/')[1] }));
  for (const k of ['cfg', 'ads', 'bsv', 'pxh', 'emp', 'exg', 'oth', 'elc', 'fix', 'loc', 'sup', 'home', 'cus', 'trf', 'cls', 'att', 'adj', 'usr']) try { o[k] = JSON.parse(D['costs/' + k].j) } catch (_) { }
  return o;
}
const load = () => process.env.DATA ? real(process.env.DATA) : sample();
const html0 = readFileSync(join(process.argv[2] || '.', 'index.html'), 'utf8'), at = html0.indexOf('\n}\n</script>', html0.indexOf('BOOTT1-END'));
if (at < 0) { console.log('::error::payhide: the end of the main code was not found in index.html'); process.exit(1) }
const page0 = html0.slice(0, at) + '\nwindow.__ev=c=>eval(c);' + html0.slice(at);
const srv = createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end((q.url || '/').split('?')[0] == '/' ? page0 : '') });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = 'http://127.0.0.1:' + srv.address().port + '/', br = await chromium.launch();

async function read(D, role) {
  const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block' });
  await ctx.route('**/*', r => r.request().url().startsWith(url) ? r.continue() : r.abort()); // nothing leaves: no server, no messages
  await ctx.addInitScript(() => { const cl = { use: k => k == 'db' ? new Promise(() => { }) : Promise.resolve(null) }; Object.defineProperty(window, 'claude', { get: () => cl, set: () => { } }); window.print = () => { } });
  const p = await ctx.newPage(); await p.clock.setFixedTime(new Date(NOW)); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__ev, null, { timeout: 30000 }); await p.waitForTimeout(1200);
  const o = await p.evaluate(([c, a]) => window.__ev('(' + c + ')')(a), [(async ({ D, role, T, YM }) => {
    B = D.B; for (const k in D) if (Array.isArray(D[k]) && !['B', 'logs'].includes(k)) setList(k, D[k]); Object.assign(CFG, D.cfg); applyHalls(); S.logs = D.logs || [];
    S.owner = false; S.asOwn = true; S.ready = true; S.authReady = true; S.mode = 'db'; ME = { n: 'تجربة', role }; paintShell();
    const w = ms => new Promise(r => setTimeout(r, ms)), o = {}, q = s => document.querySelector(s), keep = (k, el) => { if (el) o[k] = (el.innerText || '') + ' ' + [...el.querySelectorAll('input,select,textarea')].map(x => x.value).join('|') + ' ' + [...el.querySelectorAll('[title],[data-a],[placeholder]')].map(x => [x.title, x.dataset.a, x.placeholder].join(' ')).join('|') };
    const dg = (k, f) => { q('#modal').innerHTML = ''; q('#pr').innerHTML = ''; try { f() } catch (e) { o[k + ' !'] = String(e) } keep(k, q('#modal')); keep(k + ' (paper)', q('#pr')) }, press = (act, x) => { const b = document.createElement('button'); b.dataset.act = act; Object.assign(b.dataset, x || {}); q('#view').append(b); b.click(); b.remove() };
    const pm = new Date(+YM.slice(0, 4), +YM.slice(5) - 2, 15).toLocaleDateString('en-CA').slice(0, 7), days = [...new Set(EMP.concat(FIX).flatMap(e => (e.l || []).map(x => x.d)).concat(T))].sort();
    for (const r of ROUTES.filter(x => x && x != 'sep' && x != 'new')) for (const m of [YM, pm]) { S.acc.em = m; go(r); for (let i = 0; i < 40 && S.route != r; i++) await w(5); if (S.route != r) continue; renderView(); keep('screen ' + r + ' ' + m, q('#view')) }
    if (role == 'acc') { for (const d of days) dg('day list ' + d, () => moneyToday(d)); for (const m of [YM, pm]) dg('attendance paper ' + m, () => printAtt(m)) }
    for (const k of ['sup', 'emp', 'fix', 'bk']) dg('pick ' + k, () => moneyPick(k)); dg('money hub', () => moneyHub()); dg('day wages', () => wageBulk());
    for (const b of B.filter(b => b.date <= T && b.date >= addD(T, -4))) dg('day wages ' + b.id, () => wageBulk(b.id)); if (typeof bellModal == 'function') dg('bell', () => press('bell'));
    if (role == 'acc') for (const e of EMP.filter(e => e.hid)) { dg('pay window', () => press('emppay', { id: e.id })); dg('edit window', () => press('empedit', { id: e.id })); (e.l || []).slice(0, 2).forEach((x, i) => dg('voucher ' + i, () => press('empv', { id: e.id, i }))) }
    FIX.forEach((x, i) => { if (accFix(x)) return; dg('line pay window ' + i, () => press('fixpay', { i })); (x.l || []).slice(0, 2).forEach((y, z) => dg('line voucher ' + i + ' ' + z, () => press('fixv', { i, z }))) });
    for (const b of B) { openBooking(b.id, true); keep('booking ' + b.no, q('#drawer')) } closeDrawer();
    o['tasks list'] = JSON.stringify(tasks().map(x => [x.t, x.s, x.amt])); return o }).toString(), { D, role, T, YM }]);
  await ctx.close(); return o;
}
const vary = (D, r, a) => { D.emp.filter(e => e.hid).forEach(e => { e.r = r; (e.l || []).forEach((x, i) => { x.a = a + i }) }); own(D).forEach(x => { x.a = r + 7; (x.l || []).forEach((y, i) => { if (y.fs || (y.mt || 'cash') != 'cash') y.a = a + 50 + i }) /* one that left the accountant's own cash is meant to show, without a name */ }); return D };
const own = D => (D.fix || []).filter(x => x.acc == null ? x.k == 'draw' && !/البيت|الوالد|صدق|زكا|خير|تبرع|رد فلوس|حجز/.test(x.n) : x.acc === false);
const cash = /النقدية لديكِ|الكاش اللي معاكي دلوقتي|المبلغ المراد توريده/, bad = []; let n = 0, cashSeen = new Set();
const hidden = load().emp.filter(e => e.hid), lines = own(load()), nos = hidden.concat(lines).flatMap(e => (e.l || []).map(x => x.no)).filter(Boolean);
for (const role of ['acc', 'book']) {
  const a = await read(vary(load(), 73019, 1301), role), b = await read(vary(load(), 91057, 4703), role);
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    n++; const A = String(a[k] ?? '').split('\n'), Bb = String(b[k] ?? '').split('\n'), df = A.map((x, i) => [A[i - 1], x, Bb[i]]).filter(z => z[1] !== z[2]);
    const real = df.filter(z => !process.env.DATA || !cash.test(z[0] + z[1])); if (df.length > real.length) cashSeen.add(k); // real data only: payments before 25/12/2026 were counted from the accountant's cash; since then they leave the office safe (fs)
    if (/ !$/.test(k) || A.length != Bb.length || real.length) bad.push(role + ': ' + k + (process.env.DATA ? ' → ' + JSON.stringify(df.slice(0, 4)) : ''));
    for (const v of nos) if (String(a[k]).includes(v)) bad.push(role + ': ' + k + ' shows voucher ' + v);
    for (const x of lines) if (String(a[k]).includes(x.n)) bad.push(role + ': ' + k + ' shows a hidden line');
  }
  if (role == 'acc' && !process.env.DATA) { const t = String(a['day list 2026-12-11']); n++; if ((t.match(/حركة خاصة بالمالك/g) || []).length != 1 || !/−333/.test(t.replace(/[٬,\s]/g, '')) || !/رد فلوس حجز تجربة/.test(t) || Object.entries(a).some(([k, v]) => k != 'day list 2026-12-11' && v.includes('حركة خاصة بالمالك'))) bad.push('acc: the day of a hidden payment from her own cash does not show it once, unnamed → ' + t.slice(0, 600)) }
  if (process.env.SHOW) console.log(role, Object.keys(a).length, 'places');
}
await br.close(); srv.close();
const msg = 'payhide: ' + n + ' screens, windows and papers read twice, ' + bad.length + ' show a hidden employee\'s pay' + (cashSeen.size ? ' (cash in hand differs on: ' + [...cashSeen].join(', ') + ')' : '');
console.log(msg); bad.forEach(x => console.log('::error::' + x)); if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, msg + '\n'); process.exit(bad.length ? 1 : 0);
