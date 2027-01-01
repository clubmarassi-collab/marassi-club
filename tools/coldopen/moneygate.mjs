// MONEYGATE1 (24/12/2026): opens the page that will go live in a real browser with made-up sample accounts, works out every figure here on its own
// from the raw entries, and compares it with what the screens, the printed papers and the brain show. One difference = the update does not ship.
//   node moneygate.mjs <dir-with-index.html>          sample accounts (every name below is invented)
//   DATA=<file.json> NOW=<iso> node moneygate.mjs <dir>   the same checks on a private copy of real data, never in this public repo's runs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const f = x => +x || 0, sum = (L, g) => L.reduce((s, x) => s + f(g(x)), 0);
const pay = (d, a, mt = 'cash', no = '') => ({ d, a, mt, no, ts: d + 'T18:00:00Z', u: 'تجربة' });
const BK = (id, no, hall, date, o) => ({ id, no, hall, date, per: 'e', st: 'مؤكد', gn: 'عريس ' + no, bn: 'عروسة ' + no, gp: '01000000000', guests: 200, cts: '2026-11-20T10:00:00Z', cd: '2026-11-20', adds: {}, extras: [], shows: [], pays: [], ...o });
function sample() {
  const B = [
    BK('b1', 'MC-9001', 'm', '2026-12-05', { m2: 100, disc: 500, pays: [pay('2026-11-21', 8000, 'cash', 'R-9001'), pay('2026-12-04', 20000, 'wallet', 'R-9002')] }),            // 25,000 + 100×35 − 500 = 28,000
    BK('b2', 'LM-9001', 'l', '2026-12-05', { extras: [{ t: 'بند تجربة', p: 1000, c: 400, sp: 's1' }], pays: [pay('2026-12-01', 13000, 'cash', 'R-9003')] }),                   // 16,000, still owes 3,000 after the day
    BK('b3', 'MC-9002', 'm', '2026-12-12', { adds: { dj: { q: 1, p: 2000 } }, pays: [pay('2026-12-02', 27000, 'insta', 'R-9004')] }),                                          // 27,000, supplier share 1,200
    BK('b4', 'MC-9003', 'm', '2026-12-26', { adds: { dj: { q: 1, p: 2000 } }, pays: [pay('2026-12-03', 5000, 'cash', 'R-9005')] }),                                           // 27,000, late
    BK('b5', 'LM-9002', 'l', '2027-01-20', { m1: 100, pays: [pay('2026-12-10', 7500, 'cash', 'R-9006')] }),                                                                  // 15,000 + 100×15 = 16,500
    BK('bx', 'MC-9004', 'm', '2026-12-08', { st: 'ملغي', cx: { keep: 1000, back: 500, d: '2026-12-07', mt: 'cash' }, pays: [pay('2026-11-25', 1500, 'cash', 'R-9007')] }),
  ];
  const day = (d, a, bid, k = 'day') => ({ ...pay(d, a), k, ...(bid ? { bid } : {}), m: d.slice(0, 7) });
  return {
    B, cfg: { halls: { m: { p: 25000 }, l: { p: 15000 } }, seas: [], p1: 15, p2: 35, gat: 8, canPack: 240, canQty: 24, forkPack: 900, forkQty: 3000, platesOwned: 5000, open: { cash: 10000, cus: 0, insta: 0, wallet: 0, bank: 0 } },
    ads: [{ id: 'dj', n: 'دي جي تجربة', p: 2000, c: 1200, opts: [], g: 'أخرى', sp: 's2' }], bsv: [], pxh: [],
    emp: [
      { id: 'w1', n: 'ستاف التقديم – مراسي', t: 'd', r: 200, c: 2, h: 'm', l: [day('2026-12-05', 400, 'b1'), day('2026-12-12', 400, 'b3'), day('2026-12-14', 150)] },                // one day without a wedding = 150 over
      { id: 'w2', n: 'ستاف التقديم – لامور', t: 'd', r: 150, c: 1, h: 'l', l: [day('2026-12-05', 100, 'b2')] },
      { id: 'w3', n: 'مشتريات تجربة', t: 'd', r: 180, c: 1, h: '', l: [day('2026-12-05', 180, 'b2')] },
      { id: 'w4', n: 'محاسب تجربة', t: 'm', r: 6000, c: 1, h: '', l: [day('2026-12-10', 1000, '', 'adv'), day('2026-12-11', 300, '', 'bon')] },
    ],
    exg: [{ id: 'e1', d: '2026-12-06', cat: 'أخرى', i: 'تجربة', a: 700, mt: 'cash', no: 'V-9001' }, { id: 'e2', d: '2026-12-12', cat: 'أخرى', i: 'على فرح', a: 300, mt: 'cash', bid: 'b3', no: 'V-9002' }, { id: 'e3', d: '2026-12-08', cat: 'أخرى', i: 'على ملغي', a: 100, mt: 'cash', bid: 'bx', no: 'V-9003' }],
    oth: [{ id: 'o1', k: 'oth', d: '2026-12-06', a: 900, mt: 'cash', cat: 'إيراد تجربة' }], elc: [{ id: 'l1', d: '2026-12-10', mtr: 'm', a: 500, r: 100, mt: 'cash' }],
    fix: [{ id: 'f1', n: 'إيجار تجربة', a: 2500, k: 'exp', l: [{ ...pay('2026-12-05', 2500), m: '2026-12' }] }, { id: 'f2', n: 'مسحوبات تجربة', a: 0, k: 'draw', l: [{ ...pay('2026-12-09', 350), m: '2026-12' }] }],
    loc: [{ id: 'p1', no: 'PH-9001', gn: 'جلسة تجربة', date: '2026-12-15', hall: 'm', f: '15:00', t: '16:00', a: 1000, st: 'مؤكد', pays: [pay('2026-12-13', 600)] }],
    sup: [{ id: 's1', n: 'مورد بنود تجربة', d: 'بنود', its: [], l: [{ ...pay('2026-12-06', 250), k: 'p' }] }, { id: 's2', n: 'مورد دي جي تجربة', d: 'دي جي', its: [], mf: 750, mfs: '2026-12', l: [{ d: '2026-12-09', k: 'b', a: 200, i: 'مستحق زيادة' }, { ...pay('2026-12-13', 1000), k: 'p' }] }],
    home: [{ id: 'h1', d: '2026-12-15', k: 'in', a: 3000, mt: 'cash' }], cus: [{ id: 'c1', d: '2026-12-14', k: 'out', a: 4000 }], trf: [{ id: 't1', d: '2026-12-16', a: 400, from: 'cash', to: 'wallet' }], cls: [], att: [], adj: [],
  };
}
function real(file) {
  const D = JSON.parse(readFileSync(file, 'utf8')).docs, J = k => { try { return JSON.parse(D['costs/' + k].j) } catch (_) { return [] } }, o = { real: true };
  o.B = Object.entries(D).filter(([p]) => /^bookings\/[^/]+$/.test(p)).map(([p, v]) => ({ ...v, id: p.split('/')[1] }));
  for (const k of ['cfg', 'ads', 'bsv', 'pxh', 'emp', 'exg', 'oth', 'elc', 'fix', 'loc', 'sup', 'home', 'cus', 'trf', 'cls', 'att', 'adj']) o[k] = J(k);
  return o;
}
const D = process.env.DATA ? real(process.env.DATA) : sample(), NOW = process.env.NOW || '2026-12-20T16:00:00Z', T = new Date(NOW).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
const inM = (d, m) => String(d || '').slice(0, 7) == m, mOf = x => x.m || String(x.d || '').slice(0, 7), live = D.B.filter(b => b.st != 'ملغي');

/* ---- the same figures, worked out here from the raw entries only ---- */
const paidOf = b => sum(b.pays || [], x => x.a);
const staff = (e, m) => {
  const L = (e.l || []).filter(x => mOf(x) == m), days = to => { const d = live.filter(b => inM(b.date, m) && b.date <= to && (!e.h || (b.hall || 'm') == e.h) && !(e.off || []).some(o => o.d == b.date)).map(b => b.date); return e.h ? d.length : new Set(d).size };
  const bon = sum(L.filter(x => x.k == 'bon'), x => x.a), w = to => e.t == 'm' ? f(e.r) : days(to) * f(e.r) * (f(e.c) || 1), paid = sum(L.filter(x => !(x.k == 'adv' && (x.loan || e.t == 'd'))), x => x.a);
  return { due: w(T) + bon, end: w('9999') + bon, paid };
};
const cashTotal = () => { // every pound that came in minus every pound that went out, whatever the channel
  const O = D.cfg.open || {}, to = x => String(x.d) <= T, all = L => L.filter(to);
  const inn = sum(D.B.flatMap(b => all(b.pays || [])), x => x.a) + sum(all(D.oth), x => x.a) + sum(D.loc.flatMap(l => all(l.pays || [])), x => x.a) + sum(D.sup.flatMap(s => all(s.l || []).filter(x => x.k == 'r')), x => x.a);
  const out = sum(all(D.exg), x => x.a) + sum(all(D.elc), x => x.a) + sum(D.emp.flatMap(e => all(e.l || []).filter(x => x.mt != 'loan')), x => x.a) + sum(D.fix.flatMap(x => all(x.l || [])), x => x.a) + sum(D.sup.flatMap(s => all(s.l || []).filter(x => x.k == 'p' && x.mt != 'loan')), x => x.a)
    + sum(D.B.filter(b => b.st == 'ملغي' && b.cx).flatMap(b => all(b.cx.bks || [{ d: b.cx.d, a: b.cx.back }])), x => x.a);
  const home = sum(all(D.home), x => x.k == 'out' ? -f(x.a) : f(x.a));
  return ['cash', 'cus', 'insta', 'wallet', 'bank'].reduce((s, k) => s + f(O[k]), 0) + inn - out - home;
};
const WANT = D.real ? null : { // by hand, from the sample above
  total: { b1: 28000, b2: 16000, b3: 27000, b4: 27000, b5: 16500 },
  // b1: 100 cakes×8 + 100 cans×10 + 100 forks×0.3 = 1,830, staff 400 + 180; b2: 400 + 150 (the 180 worker is counted once that day); b3: 1,200 + 300 + 400 + 180; b4: 1,200 + 400 + 180
  dd: { '2026-12': 1830 + 400 + 180 + 400 + 150 + 1200 + 300 + 400 + 180 + 1200 + 400 + 180 },
  // income 98,000 + 900 other + 600 photo + 1,000 kept; costs: salary 6,000, general 700 + 100, power 500, rent 2,500, supplier month 750, extras 150 + 300 + 200,
  // the 350 paid on the owner's monthly line (a cost since 29/12); the 30 of forks used is given back, since none were bought that month
  net: { '2026-12': 98000 + 900 + 600 + 1000 - 6820 - 6000 - 800 - 500 - 2500 - 750 - 650 - 350 + 30, '2026-11': -8500 },
  sup: { s1: 400 - 250, s2: 1200 + 200 + 750 - 1000 },
};

const html0 = readFileSync(join(process.argv[2] || '.', 'index.html'), 'utf8'), at = html0.indexOf('\n}\n</script>', html0.indexOf('BOOTT1-END'));
if (at < 0) { console.log('::error::moneygate: the end of the main code was not found in index.html'); process.exit(1) }
const page0 = html0.slice(0, at) + '\nwindow.__ev=c=>eval(c);' + html0.slice(at);
const srv = createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end((q.url || '/').split('?')[0] == '/' ? page0 : '') });
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const url = 'http://127.0.0.1:' + srv.address().port + '/', br = await chromium.launch();
const ctx = await br.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ar-EG', timezoneId: 'Africa/Cairo', serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36 marassi-club/1.0.300 Electron/33.2.1' });
await ctx.route('**/*', r => r.request().url().startsWith(url) ? r.continue() : r.abort()); // nothing leaves: no server, no messages
await ctx.addInitScript(() => { const cl = { use: k => k == 'db' ? new Promise(() => {}) : Promise.resolve(null) }; Object.defineProperty(window, 'claude', { get: () => cl, set: () => {} }); /* the server never answers: only the sample accounts are on the page */ localStorage.setItem('mc2trust', '1'); sessionStorage.setItem('mc2ok', '1'); window.print = () => {} });
const p = await ctx.newPage(), bad = [], n = { checks: 0 }; await p.clock.setFixedTime(new Date(NOW));
p.on('pageerror', e => bad.push('page error: ' + String(e && e.message || e).slice(0, 200)));
const ok = (c, what) => { n.checks++; if (!c) bad.push(what) }, near = (a, b) => a != null && Math.abs(a - b) < 1.01;
const ev = (fn, a) => p.evaluate(([c, a]) => window.__ev('(' + c + ')')(a), [fn.toString(), a]);
await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__ev, null, { timeout: 30000 }); await p.waitForTimeout(1200);
await ev(D => { B = D.B; for (const k in D) if (Array.isArray(D[k]) && k != 'B') setList(k, D[k]); Object.assign(CFG, D.cfg); if (!(D.cfg.seas || []).length && !D.real) CFG.seas = []; applyHalls(); S.owner = true; S.ready = true; S.mode = 'db'; return 1 }, D);

const months = [...new Set([T.slice(0, 7), ...live.map(b => b.date.slice(0, 7))])].sort(); months.unshift('2026-11'); const M = [...new Set(months)].slice(0, 14);
const R = await ev(async ({ M, T }) => {
  const w = ms => new Promise(r => setTimeout(r, ms)), o = { m: {}, b: {}, e: {}, s: {}, routes: {}, move: [] }, V = () => document.getElementById('view'), pr = () => document.querySelector('#pr')?.innerText || '';
  const N = t => { const m = String(t ?? '').replace(/[٬,]/g, '').replace(/−/g, '-').match(/-?\d+(\.\d+)?/); return m ? +m[0] : null }, all = t => (String(t).replace(/[٬,]/g, '').replace(/−/g, '-').match(/-?\d+(\.\d+)?/g) || []).map(Number), kpi = re => { const k = [...V().querySelectorAll('.kpi')].find(x => re.test(x.innerText)); return k ? N(k.querySelector('.v').innerText) : null };
  const open = async r => { go(r); for (let i = 0; i < 40 && S.route != r; i++) await w(15); renderView(); await w(40) }, after = (t, re) => { const m = String(t).replace(/[٬,]/g, '').replace(/−/g, '-').match(re); return m ? +m[1] : null };
  // 1. every screen opens, shows no broken text, and its figures are right from the first moment (they never «roll»)
  const figs = () => [...document.querySelectorAll('#view .kpi .v,#view .kpi .split b,#view .jvn,#view .lxm .v,#view .jvd [data-jvn],#nx .nx-kpis *')].filter(x => !x.children.length || x.matches('.v')).map(x => x.innerText.trim());
  for (const r of ROUTES.filter(x => x && x != 'sep' && x != 'new')) { try { go(r); for (let i = 0; i < 60 && S.route != r; i++) await w(4); renderView() } catch (e) { o.routes[r] = 'crash ' + e; continue } const seen = [figs()]; for (let i = 0; i < 8; i++) { await w(90); seen.push(figs()) } const z = seen[8].join('|'); if (seen.slice(0, 8).some(x => x.length == seen[8].length && x.join('|') != z)) o.move.push(r); const t = V().innerText || ''; o.routes[r] = t.length < 5 ? 'empty' : (t.match(/.{0,25}(NaN|undefined|\[object).{0,20}/) || [''])[0] }
  // NETOPEN1: every line of the month's net opens, and what is inside adds up to the line (a wedding inside «direct costs» opens too)
  const lines = (box, where) => { if (!box) return o.open.push([where, 'the card', 1, 0, 0]); for (const el of box.children) { const sp = el.matches('details') ? el.querySelector(':scope>summary>span:last-child') : el.querySelector(':scope>span:last-child'), v = Math.abs(N(sp?.innerText) || 0), name = (el.querySelector('span')?.innerText || '').split('اضغط')[0].trim(); if (el.matches('.big')) continue; if (!el.matches('details')) { if (v) o.open.push([where, name + ' does not open', v, 0, 0]); continue }
    el.open = true; if (el.dataset.lz) lzFill(el); const c = el.querySelector(':scope>div'), got = [...c.children].map(k => N((k.matches('details') ? k.querySelector(':scope>summary>span:last-child') : k.querySelector(':scope>span:last-child'))?.innerText) || 0); o.open.push([where, name, v, got.reduce((t, x) => t + x, 0), got.length]); [...c.children].filter(k => k.matches('details')).forEach(k => lines({ children: [k] }, where + ' › ' + name)) } }; o.open = [];
  // STKLOG1: what the weddings took of cans and water adds up to «مستهلك» on the store screen (a count is lent to the sample so the store has a start)
  { const k0 = ADJ.slice(), d0 = B.map(b => b.date).sort()[0]; if (!stockStart('can')) ADJ.push({ id: 'zc', d: d0, it: 'can', q: 5000, real: 5000 }); if (!stockStart('water')) ADJ.push({ id: 'zw', d: d0, it: 'water', q: 5000, real: 5000 }); const L = stkLog(); o.stk = ['can', 'water'].map(k => [k, L.reduce((t, r) => t + (r.q && r.q[k] || 0), 0), stock(k).uq, L.filter(r => r.q).length]); setList('adj', k0) }
  // 2. the month: expenses screen, accounts check, printed month report, brain
  const F = window.__brain.KB(true).F;
  for (const m of M) { S.acc.em = m; await open('expenses'); const x = { exp: kpi(/صافي الشهر/) }; lines(document.querySelector('#netcard .money'), 'expenses ' + m); S.audm = m; await open('audit'); x.audit = kpi(/صافي (ربح|خسارة)/); lines([...document.querySelectorAll('#view h2')].find(h => h.textContent == 'ربحية الشهر')?.closest('.card').querySelector('.money'), 'accounts check ' + m); printM(m); x.print = after(pr(), /الصافي\s*(-?[\d.]+)/); const a = auditSummary(m); x.net = a.net; x.dd = a.dd; if (m <= T.slice(0, 7)) x.brain = F['m' + m.replace('-', '') + 'net']?.v; o.m[m] = x }
  // 3. the main screen: this month's cards, the round gauge
  await open('dashboard'); await w(200); const lx = [...V().querySelectorAll('.lxm')].map(x => [x.innerText, N(x.querySelector('.v').innerText)]); o.dash = { net: lx.find(x => /صافي/.test(x[0]))?.[1], rev: lx.find(x => /إيراد/.test(x[0]))?.[1], ex: lx.find(x => /مصاريف/.test(x[0]))?.[1] };
  const J = l => { const x = [...V().querySelectorAll('.jvr')].find(x => x.querySelector('.lb').innerText.trim() == l); return x ? N(x.querySelector('.jvn').innerText) : null }; o.hero = { T: J('قيمة التعاقدات') ?? kpi(/قيمة التعاقدات/), P: J('المُحصّل'), L: J('المتبقي') };
  o.ask = N(String(window.__brain.answer('صافي الربح الشهر ده كام').say).match(/والصافي (-?[\d,]+)/)?.[1]);
  // 4. each booking: main code, side window, contract, receipts, cost sheet, reports
  await open('payments'); const due = Object.fromEntries([...document.querySelectorAll('.dayp .it')].map(x => [x.dataset.open, all(x.innerText)]));
  for (const b of B) { const x = o.b[b.id] = { t: total(b), rem: remOf(b), c: dc(b) }; openBooking(b.id, true); x.win = all(document.querySelector('#drawer').innerHTML.replace(/<[^>]+>/g, ' ')); x.dueList = due[b.id]; if (b.st != 'ملغي' && !(typeof pendOwn == 'function' && pendOwn(b))) { printC(b); x.con = all(pr()) } printK(b); x.cost = all(pr()); x.rc = (b.pays || []).map((q, i) => { if (rPair(b, i)) return null; printR(b, i); const c = pr(); return [after(c, /مبلغ وقدره:\s*([\d.]+)/), after(c, /إجمالي التعاقد\s*([\d.]+)/), after(c, /حتى هذا الإيصال\s*([\d.]+)/), after(c, /المتبقي(?: \([^)]*\))?\s*([\d.]+)/)] }) }
  closeDrawer(); document.querySelector('#pr').className = '';
  await open('clients'); o.cl = {}; clientList().forEach(c => { const r = [...document.querySelectorAll('#clist tr[data-k]')].find(x => x.dataset.k == c.key), g = l => N(r?.querySelector('[data-l="' + l + '"]')?.innerText); o.cl[c.key] = { ids: c.bk.map(b => b.id), v: [g('الإجمالي'), g('المدفوع'), g('المتبقي')] } });
  o.recv = F.recv.v; o.recvAudit = auditSummary(T.slice(0, 7)).recv;
  // 5. each worker, every month: staff screen and brain (asked by the worker's own name)
  for (const m of M.slice(0, 4)) { S.acc.em = m; await open('employees'); const rows = [...V().querySelectorAll('table tr')]; for (const e of EMP) { const r = rows.find(r => r.querySelector('td b')?.innerText.trim() == e.n.trim()), g = l => N(r?.querySelector('[data-l="' + l + '"]')?.innerText); (o.e[e.id] = o.e[e.id] || {})[m] = [g('المستحق'), g('المصروف'), g('المتبقي'), [...(r?.querySelectorAll('[data-pdo]') || [])].reduce((a, x) => a + N(x.innerText), 0), [...(r?.querySelectorAll('[data-pdx]') || [])].reduce((a, x) => a + N(x.innerText), 0)] } }
  for (const e of EMP) { const a = window.__brain.answer(e.n + ' ليه كام'), s = String(a.say || ''); o.e[e.id].brain = { who: s.startsWith(e.n), n: all(s.slice(s.indexOf(': '))) } }
  // 6. each supplier: balance, its month statement, brain total. 7. the safes
  for (const s of SUP) { const z = supMonAll(s, T.slice(0, 7)); o.s[s.id] = { bal: sbT(s), now: supSolo(s) ? supMs(s).reduce((t, q) => t + q.v.now, 0) : z.now, /* SUPSOLO1: his months stand alone, together they are the balance */ left: z.left, calc: z.bf + z.all + z.buy - z.pay } }
  o.supF = F.sup.v; S.acc.trd = T; await open('treasury'); const tv = V().innerText; o.cash = { screen: after(tv, /إجمالي الخزنة\s*(-?[\d.]+)/), total: trzTotal(T), office: drawerCash(T), acc: cusBal(T), cash: chBal('cash', T), brain: F.cash.v, home: homeBal(T) };
  return o }, { M, T });

for (const r in R.routes) ok(!R.routes[r], 'screen ' + r + ': ' + R.routes[r]);
ok(!R.move.length, 'figures that change by themselves while the screen opens: ' + R.move.join(', '));
for (const [k, a, b, c] of R.stk) ok(Math.abs(a - b) < 0.001 && (process.env.DATA || c > 0 && (a > 0 || k != 'can')), 'store ' + k + ': the weddings listed took ' + a + ' and «مستهلك» is ' + b);
for (const [w, k, v, g, c] of R.open) ok(Math.abs(v - g) <= 1 + c * 0.5, w + ': «' + k + '» = ' + v + ', what opens under it adds up to ' + g);
for (const m of M) { const x = R.m[m]; for (const k of ['exp', 'audit', 'print', ...(x.brain == null ? [] : ['brain'])]) ok(near(x[k], x.net), 'net of ' + m + ' on ' + k + ' = ' + x[k] + ', accounts = ' + x.net); if (WANT) { if (m in WANT.net) ok(near(x.net, WANT.net[m]), 'net of ' + m + ' = ' + x.net + ', by hand ' + WANT.net[m]); if (m in WANT.dd) ok(near(x.dd, WANT.dd[m]), 'wedding costs of ' + m + ' = ' + x.dd + ', by hand ' + WANT.dd[m]) } }
const cur = R.m[T.slice(0, 7)]; ok(near(Math.abs(R.dash.net), Math.abs(cur.net)), 'main screen net ' + R.dash.net + ', accounts ' + cur.net); ok(Math.abs(R.dash.rev - R.dash.ex - cur.net) < 2.1, 'main screen: income − costs ≠ net'); ok(near(R.ask, cur.net), 'brain answer net ' + R.ask + ', accounts ' + cur.net);
let owe = 0, tot = 0, got = 0; const has = (L, v) => (L || []).some(x => near(x, v));
for (const b of D.B) {
  const x = R.b[b.id], pd = paidOf(b), left = Math.max(0, x.t - pd), id = b.no + ' '; if (WANT && b.id in WANT.total) ok(near(x.t, WANT.total[b.id]), id + 'total ' + x.t + ', by hand ' + WANT.total[b.id]);
  if (b.st != 'ملغي') { owe += left; tot += x.t; got += pd; ok(near(x.rem, left), id + 'left ' + x.rem + ' ≠ ' + left); ok((left > .5) == !!x.dueList && (left <= .5 || has(x.dueList, left)), id + 'payments screen ≠ ' + left); if (x.con) ok(has(x.con, x.t) && (pd < 1 || has(x.con, pd)) && (left < 1 || has(x.con, left)), id + 'contract does not show total, paid and left') }
  ok(has(x.win, x.t) && (pd < 1 || has(x.win, pd)), id + 'booking window'); ok(has(x.cost, x.c) && has(x.cost, x.t - x.c), id + 'cost sheet');
  let run = 0; (b.pays || []).forEach((q, i) => { run += f(q.a); const r = x.rc[i]; if (r) ok(near(r[0], f(q.a)) && near(r[1], x.t) && near(r[2], run) && near(r[3], Math.max(0, x.t - run)), id + 'receipt ' + (i + 1) + ' shows ' + r.join('/')) });
}
for (const k in R.cl) { const L = D.B.filter(b => R.cl[k].ids.includes(b.id) && b.st != 'ملغي'), v = R.cl[k].v, t = sum(L, b => R.b[b.id].t), q = sum(L, paidOf); ok(near(v[0], t) && near(v[1], q) && near(v[2], t - q), 'clients screen, ' + L.map(b => b.no).join(' ') + ': ' + v.join('/') + ' ≠ ' + [t, q, t - q].join('/')) }
ok(near(R.hero.T, tot), 'main screen contracts ' + R.hero.T + ' ≠ ' + tot); if (R.hero.P != null) ok(near(R.hero.P, got) && near(R.hero.L, tot - got), 'main screen collected/left ' + R.hero.P + '/' + R.hero.L + ' ≠ ' + got + '/' + (tot - got));
ok(Math.abs(R.recv - owe) < D.B.length, 'brain: clients owe ' + R.recv + ' ≠ ' + owe); ok(near(R.recvAudit, owe), 'accounts check: clients owe ' + R.recvAudit + ' ≠ ' + owe);
for (const e of D.emp) { const handed = m => (e.l || []).filter(x => String(x.m || x.d).slice(0, 7) == m && x.k != 'adv' && x.mt != 'loan').reduce((a, x) => a + (+x.a || 0), 0) + D.fix.filter(x => x.wk == e.id).flatMap(x => x.l || []).filter(x => String(x.m || x.d).slice(0, 7) == m).reduce((a, x) => a + (+x.a || 0), 0);
  for (const m of M.slice(0, 4)) { const [d, q0, l, before = 0, items = 0] = R.e[e.id][m] || [], q = q0 + before - items, z = staff(e, m), hd = handed(m); ok(near(q0, hd), 'worker ' + e.id + ' ' + m + ' says paid ' + q0 + ', handed over ' + hd); if (!(D.pxh || []).some(h => String(h.k).startsWith('w.' + e.id) || String(h.k).startsWith('e.' + e.id))) ok(near(d, z.due) && near(q, z.paid) && near(l, z.due - z.paid), 'worker ' + e.id + ' ' + m + ' shows ' + [d, q, l].join('/') + ', worked out ' + [z.due, z.paid, z.due - z.paid].join('/')) }
  const z = staff(e, T.slice(0, 7)), a = R.e[e.id].brain; ok(a.who, 'the brain answered about someone else for worker ' + e.id); ok(has(a.n, z.end) && has(a.n, handed(T.slice(0, 7))), 'brain figures of worker ' + e.id + ': ' + a.n.join('/') + ', worked out ' + z.end + '/' + handed(T.slice(0, 7)));
}
for (const s of D.sup) { const x = R.s[s.id]; ok(near(x.bal, x.now), 'supplier ' + s.id + ': balance ' + x.bal + ', statement ' + x.now); ok(near(x.left, x.calc), 'supplier ' + s.id + ': statement does not add up'); if (WANT) ok(near(x.bal, WANT.sup[s.id]), 'supplier ' + s.id + ' = ' + x.bal + ', by hand ' + WANT.sup[s.id]) }
ok(Math.abs(R.supF - sum(Object.values(R.s), x => Math.max(0, x.bal))) < 8, 'brain: owed to suppliers ' + R.supF);
const ct = cashTotal(), c = R.cash; ok(near(c.total, ct), 'safes total ' + c.total + ', entries say ' + ct); ok(near(c.screen, ct), 'safe screen total ' + c.screen + ', entries say ' + ct); ok(near(c.brain, ct), 'brain safes ' + c.brain + ', entries say ' + ct); ok(near(c.office + c.acc, c.cash), 'office safe + accountant ≠ cash');

await br.close(); srv.close();
console.log((bad.length ? 'FAIL' : 'OK') + ' money check: ' + n.checks + ' comparisons, ' + bad.length + ' different'); bad.slice(0, 60).forEach(x => console.log((D.real ? '' : '::error::') + x));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, '### فحص الأرقام قبل النشر\n\n' + (bad.length ? '❌ ' + bad.length + ' رقم مختلف من ' + n.checks + '\n\n' + bad.slice(0, 30).map(x => '- ' + x).join('\n') : '✅ ' + n.checks + ' مقارنة، كلها مظبوطة') + '\n\n');
if (bad.length || D.real) process.exit(bad.length ? 1 : 0);
await import('./payhide.mjs'); // PAYHIDE1: what a hidden employee is paid never shows on a staff login (it ends the run itself, 1 = stops the update). Started here and not from build.yml, because any change to build.yml also rebuilds the Windows program
