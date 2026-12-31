// «مراجعة الفلوس» (owner only) + his two switches. Made-up data only (tools/moneyrev/sample.mjs); the money functions are the real ones from index.html.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
import { sample } from '../moneyrev/sample.mjs';
process.env.TZ = 'Africa/Cairo';
const cut = (a, b) => { const x = between(a, b); return x.slice(0, -b.length) };
const biz = cut('const HALLS={m:', 'const attDays=');
const blk = cut('/*MREV1-BEGIN', '/*MREV1-END*/') + '';
const pick = re => { const m = re.exec(HTML); assert.ok(m, String(re)); return m[0] };
function rig(over = {}) {
  const D = { ...sample(), ...over }, clicks = [];
  const head = `const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),ntM=n=>Math.round(+n||0).toLocaleString('en-US'),I=()=>'',wakNum=x=>x,LS={get:(k,d)=>d,set(){}},db=null,S={owner:${over.owner !== false},route:'moneyrev',acc:{},logs:D.logs},ME={n:D.S1,role:'book'},SCN={},WKQ={},OFF=()=>false;`;
  const src = head + biz + `
${pick(/^const bWhen=.*$/m)}
${pick(/^const PCNM=.*$/m).replace(/\{.*\}/, "{A:'الحجوزات',B:'المالك'}")}
const DVMAP={};${line('function devNm(')}
${pick(/^const DT=t=>.*$/m)}
${line('const clsWhy=')}
${pick(/^const drHM=.*$/m)}
${pick(/^const pKey=.*$/m)}
const trfImgs=()=>[],DRAK={sup:'الموردين',emp:'الموظفين'},wfWhy=()=>'ماوصلتش',meName=()=>S.owner?'المالك':ME.n,logAll=()=>S.logs,AW_GO='2026-12-11T06:30:00.000Z',VSTART='2026-01-01',awJobs=()=>[],awIdem=()=>'x',dmy=d=>String(d||'').split('-').reverse().join('/');
${pick(/^function trfPend\(\).*$/m)}
const lockView=t=>'LOCK',head=(a,b,c)=>a+b+(c||''),empty=()=>'',refresh=()=>{},renderView=()=>{},go=()=>{},scrollTo=()=>{},toast=()=>{},ask=async()=>true;clicks.length=0;const ask0=0,sv=async(k,v)=>{sent.push([k,JSON.stringify(v)])},lg=a=>sent.push(['lg',a]),paintShell=()=>{},shellSoon=()=>{};
` + blk + `
Object.assign(CFG,D.CFG);B=D.B;ADS=D.ADS;NTF=D.NTF;SUP=D.SUP;EMP=D.EMP;EXG=D.EXG;CLS=D.CLS;CUS=D.CUS;SEQ=D.SEQ;MR.ok={};MR.aud=Object.fromEntries(D.audit.map((e,i)=>[i,e]));
return {rows:d=>mrRows(d==null?30:d),MR,CFG,view:()=>{if(!S.owner)return vMoneyRev();S.mrg='';let h=vMoneyRev();MRG.forEach(([g])=>{S.mrg=g;h+=vMoneyRev()});S.mrg='';return h},mrOpen,mrOk,mrGifts,discMx,pendOwn,giftW,total,paid,insAll,outsAll,chBal,sent,S,B:()=>B,hook:window.__mcMoneyRev};`;
  const api = new Function('D', 'sent', 'setTimeout', 'setInterval', 'document', 'window', 'addEventListener', 'clicks', src)(D, [], () => 0, () => 0, { hidden: false, head: { insertAdjacentHTML() {} }, addEventListener: (k, f) => clicks.push(f) }, {}, () => {}, clicks);
  return { ...api, D, click: (act, data = {}) => Promise.all(clicks.map(f => f({ target: { closest: () => ({ dataset: { act, ...data } }) }, preventDefault() {} }))) };
}
const of = (R, g) => R.filter(r => r.g == g);

test('gifts: who, which booking, cost, and whether the condition is met', () => {
  const { rows, D } = rig(), G = of(rows(), 'gift');
  assert.equal(G.length, 3); assert.ok(G.every(r => r.a === 700 && r.by === D.S1 && r.sp === 'المصور'));
  const by = id => G.find(r => r.b.id == id);
  assert.equal(by('b1').f, 0); assert.match(by('b1').why, /مستوفي الشرط/);
  assert.equal(by('b2').f, 1); assert.match(by('b2').why, /أقل من تكلفة الهدية/);
  assert.equal(by('b3').f, 1); assert.match(by('b3').why, /من غير وجبات ولا رسوم/);
});
test('a paid add-on is not a gift; a gift outside its months or twice is said', () => {
  const D = sample(); D.B[0].adds = { a_sf: { q: 1, p: 300 }, gcake: { q: 2, p: 0 } };
  const G = of(rig({ B: D.B }).rows(), 'gift').filter(r => r.b.id == 'b1');
  assert.equal(G.length, 1); assert.equal(G[0].a, 900); assert.match(G[0].why, /بره شهور العرض/); assert.match(G[0].why, /العدد 2/);
});
test('discounts: only the ones that passed without the owner need a look; reason always shown', () => {
  const X = of(rig().rows(), 'disc');
  assert.deepEqual(X.map(r => [r.b.id, r.a, r.f]), [['b3', 3000, 1], ['b4', 5000, 0], ['b5', 5000, 1]]);
  assert.match(X[0].why, /قريب عميل قديم/);
});
test('a receipt changed after it reached the client: old and new amount; a staff PC makes it need a look', () => {
  const r = of(rig().rows(), 'rc').find(x => /R-00105 اتعدل بعد ما اتبعت/.test(x.ti));
  assert.ok(r); assert.match(r.why, /20,000.ج وبقى 19,000.ج/); assert.equal(r.f, 1);
  const D = sample(); D.logs = []; const own = of(rig({ logs: [] }).rows(), 'rc').find(x => /R-00105/.test(x.ti)); assert.equal(own.f, 0, 'his own edit is only folded');
});
test('removed receipts and missing numbers; a number that was removed is not «missing» too', () => {
  const R = of(rig().rows(), 'rc'); assert.ok(R.some(x => /R-00108 اتمسح/.test(x.ti)));
  assert.ok(!R.some(x => /استلام/.test(x.ti)), 'R-00108 explained'); assert.ok(R.some(x => /صرف/.test(x.ti) && /V-00011/.test(x.why)));
  const D = sample(); assert.ok(of(rig({ logs: [] }).rows(), 'rc').some(x => /استلام/.test(x.ti) && /R-00108/.test(x.why)));
});
test('receipts that did not reach the client, payment after the wedding said plainly', () => {
  const W = of(rig().rows(), 'wa'); assert.deepEqual(W.map(r => r.rc).sort(), ['R-00103', 'R-00109', 'R-00110']);
  assert.match(W.find(r => r.rc == 'R-00110').why, /بعد الفرح/);
});
test('open money: the same total and paid the booking shows', () => {
  const { rows, total, paid } = rig(), X = of(rows(), 'due'); assert.deepEqual(X.map(r => r.b.id).sort(), ['b5', 'b6']);
  X.forEach(r => assert.equal(r.a, total(r.b) - paid(r.b))); assert.match(X.find(r => r.b.id == 'b6').why, /عدى من يومين/); assert.match(X.find(r => r.b.id == 'b5').why, /بعد 3 أيام/);
});
test('safe: a counted difference, a handover counted lower, a cash day without closing', () => {
  const X = of(rig().rows(), 'box'); assert.ok(X.some(r => r.a === -500 && /ناقص 500/.test(r.ti))); assert.ok(X.some(r => r.a === -200)); assert.ok(!X.some(r => /فرق.*0/.test(r.ti)));
});
test('total cut after the contract, a payment dated another day, removals from money lists', () => {
  const R = rig().rows(); assert.equal(of(R, 'cut')[0].a, 6000); const O = of(R, 'oth').map(r => r.ti).join('|');
  assert.match(O, /R-00109 بتاريخ غير يوم تسجيله/); assert.match(O, /مسح من «الموردين»/); assert.match(O, /تغيير سعر في «الموظفين»/); assert.match(O, /V-00010 من غير بيان/);
});
test('nothing in the data or the totals changes by looking', () => {
  const a = rig(), b0 = JSON.stringify(a.D), t = () => JSON.stringify([a.insAll(), a.outsAll(), a.chBal('cash'), a.B().map(a.total), a.B().map(a.paid)]), t0 = t();
  a.rows(0); a.view(); assert.equal(t(), t0); assert.equal(JSON.stringify(a.D), b0); assert.equal(a.sent.length, 0);
});
test('cancelled bookings and an empty system are quiet', () => {
  const D = sample(); assert.equal(of(rig({ B: D.B.map(b => ({ ...b, st: 'ملغي' })) }).rows(), 'due').length, 0);
  assert.deepEqual(rig({ B: [], EXG: [], CLS: [], CUS: [], logs: [], audit: [] }).rows(), []);
});
test('period: a week shows less than everything', () => { const { rows } = rig(); assert.ok(of(rows(7), 'disc').length < of(rows(0), 'disc').length) });
test('«تمام» hides a line, and the line comes back when its amount changes', async () => {
  const a = rig(), k = 'disc|b3|3000'; const n = a.mrOpen().length; await a.click('mrok', { k }); assert.ok(a.mrOk(k)); assert.equal(a.mrOpen().length, n - 1);
  a.B().find(b => b.id == 'b3').disc = 4000; assert.equal(a.mrOpen().length, n);
});
test('a closing whose computed number changed later, and the owner account used on an office PC', () => {
  const D = sample(); D.CLS[1].h = [{ ts: D.CLS[1].ts, by: D.S1, why: 'المحسوب اتغيّر بعد الحفظ' }]; const R = rig({ CLS: D.CLS }).rows();
  assert.ok(of(R, 'box').some(r => /اتغير بعد ما اتقفل/.test(r.ti))); assert.ok(of(R, 'oth').some(r => /بحسابك من جهاز المكتب/.test(r.ti)));
});
test('a closing that went back to what was counted leaves the list; one still off says why, without a wrong name', () => {
  const h = [{ ts: sample().CLS[1].ts, by: sample().S1, why: 'المحسوب اتغيّر لوحده بعد: 📲 رسالة', sys: { cash: [5, 0] } }], C = df => { const D = sample(); Object.assign(D.CLS[0], { v: 2, sys: { cash: D.CLS[0].c.cash - df }, df: { cash: df }, h }); return of(rig({ CLS: D.CLS }).rows(), 'box').filter(r => /اتغير بعد ما اتقفل/.test(r.ti)) };
  assert.equal(C(0).length, 0); const L = C(-300); assert.equal(L.length, 1); assert.equal(L[0].by, '');
});
test('staff: the screen is locked, no clicks work, the camera hook gives nothing', async () => {
  const a = rig({ owner: false }); assert.equal(a.view(), 'LOCK'); await a.click('mrsw', { k: 'discAll' }); assert.equal(a.sent.length, 0); assert.deepEqual(a.hook.rows(), []);
  assert.match(HTML, /\['moneyrev','scan','مراجعة الفلوس','o'\]/);
});
test('wording: a look, never a charge or a score; every open line has a reason', () => {
  const a = rig(), v = a.view(); assert.doesNotMatch(v, /سرق|سرقة|اختلاس|حرامي|عمولة|نصب|شك|undefined|NaN|\[object/); assert.ok(a.rows().filter(r => r.f).every(r => r.why && r.ti)); assert.match(v, /مش إن حد غلط/);
});
test('names and text typed by people are escaped', () => { const D = sample(); D.B[2].discWhy = '<img src=x onerror=1>'; const v = rig({ B: D.B }).view(); assert.ok(!v.includes('<img src=x')) });
test('camera hook: picture by receipt, extra lines, and a broken provider breaks nothing', () => {
  const a = rig(); a.hook.clip(r => r.rc == 'R-00103' ? '<i>CLIP</i>' : ''); a.hook.add(() => [{ k: 'c1', ti: 'سطر من بره', why: 'سبب' }]); a.hook.add(() => { throw 1 }); const v = a.view(); assert.match(v, /CLIP/); assert.ok(a.rows().some(r => r.ti == 'سطر من بره'));
});
// ---- the switches ----
test('both switches are off by default and nothing changes while off', () => {
  const a = rig(); assert.ok(!a.CFG.discAll && !a.CFG.giftAll); assert.equal(a.discMx({ date: '2027-04-01', hall: 'm' }), 5000);
});
test('discount switch: every staff discount waits', async () => { const a = rig(); await a.click('mrsw', { k: 'discAll' }); assert.equal(a.CFG.discAll, 1); assert.equal(a.discMx({ date: '2027-04-01', hall: 'm' }), 0); assert.ok(a.sent.some(x => x[0] == 'cfg')); await a.click('mrsw', { k: 'discAll' }); assert.equal(a.CFG.discAll, 0) });
const giftLine = HTML.split('\n').find(l => l.includes("const gq=CFG.giftAll?"));
const save = (owner, saved, giftAll, adds) => { const x = { adds }; new Function('S', 'saved', 'x', 'CFG', 'ADS', giftLine.trim())({ owner }, saved, x, { giftAll }, sample().ADS); return x.giftReq };
test('gift switch: a staff gift on a new booking waits; the owner, a paid add-on and the switch off do not', () => {
  const g = { gph: { q: 1, p: 0 } }; assert.equal(save(false, false, 1, g), 'سيشن هدية'); assert.equal(save(false, false, 0, g), undefined); assert.equal(save(true, false, 1, g), undefined); assert.equal(save(false, false, 1, { a_sf: { q: 1 } }), undefined);
  const { pendOwn, giftW } = rig(); assert.ok(pendOwn({ giftReq: 'س' })); assert.ok(giftW({ giftReq: 'س' })); assert.ok(!giftW({ giftReq: 'س', discReq: 100 })); assert.ok(!pendOwn({ giftReq: 'س', st: 'ملغي' })); assert.ok(!pendOwn({}));
});
const act = (k, b, ok = true) => { const src = HTML.split('\n').find(l => l.trimStart().startsWith("case '" + k + "'")).trim(); let out = null; return new Function('b', 'S', 'clean', 'put', 'lg', 'toast', 'ask', 'ADS', `return (async()=>{switch('${k}'){${src}}})()`)(b, { owner: true }, o => JSON.parse(JSON.stringify(o)), async x => { out = x }, () => {}, () => {}, async () => ok, sample().ADS).then(() => out) };
test('owner approves: the gift stays; refuses: only the gift goes, meals and money stay', async () => {
  const b = { id: 'b1', no: 'MC-1', m2: 100, giftReq: 'سيشن هدية', adds: { gph: { q: 1, p: 0 }, a_sf: { q: 1, p: 300 } }, pays: [{ a: 100 }] };
  const y = await act('gfok', b); assert.ok(!y.giftReq && y.giftOk === 1 && y.adds.gph && y.giftBy == 'المالك');
  const n = await act('gfno', b); assert.ok(!n.giftReq && n.giftOk === 0 && !n.adds.gph && n.adds.a_sf.p === 300 && n.m2 === 100 && n.pays.length === 1); assert.equal(await act('gfno', b, false), null);
});
test('gift switch on: staff cannot add a gift to a saved booking, the owner still can', () => {
  const L = pick(/^const giftNo=.*$/m), f = (owner, giftAll, x, d) => new Function('CFG', 'S', L + 'return giftNo')({ giftAll }, { owner })(x, d), g = { cond: 'hosp' };
  assert.equal(f(false, 1, g, { cts: 'x' }), true); assert.equal(f(false, 1, g, {}), false); assert.equal(f(true, 1, g, { cts: 'x' }), false); assert.equal(f(false, 0, g, { cts: 'x' }), false); assert.equal(f(false, 1, {}, { cts: 'x' }), false);
});
// ---- owner-only deletes (his rule of 2026-12-24) ----
const del = (kase, owner, extra = {}) => { const src = HTML.split('\n').find(l => l.trimStart().startsWith("case '" + kase + "'")).trim(), st = { sv: [], toast: [], lg: [], asked: 0 };
  const L = { SUP: [{ id: 'a', n: 'م1', l: [] }, { id: 'b', n: 'م2', l: [] }], EMP: [{ id: 'a', n: 'ع1', l: [] }], FIX: [{ n: 'ب', l: [] }], ADJ: [{ d: 'x', q: 1 }] };
  return new Function('S', 'SUP', 'EMP', 'FIX', 'ADJ', 'id', 'i', 'a', 'toast', 'ask', 'sv', 'lg', 'closeModal', 'st', `return (async()=>{switch('${kase}'){${src}}})()`)({ owner }, L.SUP, L.EMP, L.FIX, L.ADJ, 'a', 0, { dataset: { i: '0' } }, m => st.toast.push(m), async () => { st.asked++; return true }, async k => st.sv.push(k), m => st.lg.push(m), () => {}, st).then(() => ({ ...st, L })) };
test('staff cannot delete a supplier, employee, monthly item or stock settlement, even by calling the action itself; the owner can', async () => {
  for (const [k, n, was] of [['supdel', 'SUP', 2], ['empdel', 'EMP', 1], ['fixdel', 'FIX', 1], ['adjrm', 'ADJ', 1]]) {
    const s = await del(k, false); assert.equal(s.L[n].length, was, k); assert.equal(s.sv.length + s.asked, 0, k); assert.match(s.toast[0], /للمالك بس/);
    const o = await del(k, true); assert.equal(o.L[n].length, was - 1, k); assert.equal(o.sv.length, 1, k) }
});
test('the delete buttons are drawn for the owner only', () => {
  for (const k of ['supdel', 'empdel']) assert.match(HTML, new RegExp('\\$\\{id&&S\\.owner\\?`<button type="button" class="btn btn-g" data-act="' + k));
  const B = HTML.match(/.{16}<button class="ib" data-act="adjrm"/g); assert.equal(B.length, 2); assert.ok(B.every(x => x.includes('S.owner?`')));
});
const keep = (owner, k, old, v) => { const t = [], src = pick(/^const obxK=.*$/m) + pick(/^const OWNDEL=.*$/m) + pick(/^function ownKeep\(.*$/m); const n = new Function('S', 'AUDRAW', 'toast', src + ';return ownKeep')({ owner }, old ? { [k]: 'j' + JSON.stringify(old) } : {}, m => t.push(m))(k, v); return { n, v, t } };
test('a staff save from any path cannot drop one of them; edits and additions in the same save pass', () => {
  const old = [{ id: 'a', n: '1' }, { id: 'b', n: '2' }, { id: 'c', n: '3' }];
  const r = keep(false, 'sup', old, [{ id: 'a', n: 'جديد' }, { id: 'c', n: '3' }, { id: 'd', n: '4' }]); assert.equal(r.n, 1); assert.deepEqual(r.v.map(x => x.id), ['a', 'b', 'c', 'd']); assert.equal(r.v[0].n, 'جديد'); assert.equal(r.t.length, 1);
  assert.equal(keep(false, 'emp', old, []).v.length, 3); assert.equal(keep(false, 'adj', [{ id: 'z', d: '1', q: 5 }], []).v.length, 1);
  assert.equal(keep(true, 'sup', old, []).v.length, 0, 'owner deletes'); assert.equal(keep(false, 'sup', old, JSON.parse(JSON.stringify(old))).n, 0); assert.equal(keep(false, 'sup', null, []).n, 0); assert.equal(keep(false, 'exg', old, []).v.length, 0, 'other lists untouched');
  assert.match(HTML, /async function sv\(k,v\)\{ownKeep\(k,v\);/);
});
test('the approval settings have no button on the screen', () => assert.doesNotMatch(rig().view(), /mrsw|شغلها/));
test('an old item without an id is never doubled when staff edit it; an owner delete that arrived is not undone', () => {
  const old = [{ n: 'إيجار', a: 1000, l: [] }, { id: 'k', n: 'نت', a: 200, l: [] }];
  const r = keep(false, 'fix', old, [{ n: 'إيجار', a: 1000, l: [{ d: '2026-12-01', a: 1000 }] }, old[1]]); assert.equal(r.n, 0); assert.equal(r.v.length, 2); assert.equal(r.v.reduce((x, y) => x + y.a, 0), 1200); assert.equal(r.t.length, 0);
  assert.equal(keep(false, 'fix', old, [old[0]]).v.length, 2, 'dropped one with an id returns');
  const after = [{ id: 'a' }]; /* the staff device already has the server copy without «b» */ assert.deepEqual(keep(false, 'sup', after, [{ id: 'a', n: 'x' }]).v.map(x => x.id), ['a']);
});
test('the staff device takes the new server copy and its list in the same step, so the guard never holds an older one', () => assert.match(HTML, /RAWC\[x\.id\]=raw;AUDRAW\[x\.id\]=raw;[\s\S]{0,1400}setList\(x\.id,j\)/));
const audRig = () => { const calls = [], st = { S: { owner: true, route: 'moneyrev' }, MR: { d: 30, aud: {} }, now: Date.parse('2026-12-24T10:00:00Z'), fail: 0, cache: false };
  const q = c => ({ where: (f, o, v) => q([...c, [o, v]]), get: async () => { calls.push(c); if (st.fail) throw 1; return { docs: [{ id: 'e' + calls.length, data: () => ({ t: 'x' }) }], metadata: { fromCache: st.cache } } } });
  class D extends Date { static now() { return st.now } } const src = pick(/^const mrAudD=.*$/m) + '\n' + HTML.slice(HTML.indexOf('async function mrAud(){'), HTML.indexOf('function mrRow(r)'));
  const run = new Function('S', 'MR', 'db', 'refresh', 'Date', src + ';return mrAud')(st.S, st.MR, { collection: () => q([]) }, () => {}, D); const days = v => Math.round((st.now - Date.parse(v)) / 864e5 * 100) / 100; return { st, calls, run, days } };
test('change history: one week on the first open, nothing again on redraw, older part only on his tap, then only the new', async () => {
  const { st, calls, run, days } = audRig(); await run(); await run(); assert.equal(calls.length, 1); assert.equal(days(calls[0][0][1]), 7);
  st.MR.pick = 1; await run(); assert.equal(calls.length, 2); assert.equal(days(calls[1][0][1]), 30); assert.equal(calls[1][1][0], '<'); assert.equal(days(calls[1][1][1]), 7); await run(); assert.equal(calls.length, 2);
  st.MR.d = 7; await run(); st.MR.d = 30; await run(); assert.equal(calls.length, 2, 'no second read for a period already held');
  st.now += 11 * 60e3; await run(); assert.equal(calls.length, 3); assert.ok(days(calls[2][0][1]) * 1440 <= 45); await run(); assert.equal(calls.length, 3);
});
test('change history: never on another screen or for staff; a failure waits a minute and is said', async () => {
  const a = audRig(); a.st.S.route = 'dashboard'; await a.run(); a.st.S.route = 'moneyrev'; a.st.S.owner = false; await a.run(); assert.equal(a.calls.length, 0);
  a.st.S.owner = true; a.st.fail = 1; await a.run(); await a.run(); assert.equal(a.calls.length, 1); assert.equal(a.st.MR.audE, 1); a.st.fail = 0; a.st.now += 61e3; await a.run(); assert.equal(a.calls.length, 2); assert.equal(a.st.MR.audE, 0);
  assert.equal(HTML.match(/mrAud\b/g).length, 2 + (HTML.match(/setTimeout\(mrAud,0\)/g).length - 1), 'called from the screen only');
});

test('papers the owner removed or cancelled are not «missing»; a number nobody explains still is (MRGONE1)', () => {
  const D = sample(), ts = new Date(Date.now() - 36e5).toISOString(), mk = (id, n) => ({ id, d: ts.slice(0, 10), cat: 'أخرى', i: 'تجربة', a: 50, no: 'V-00' + n, ts, u: D.S1, mt: 'cash' });
  const log = a => ({ t: ts, a, un: 'المالك', dv: '' }), EXG = [mk('x1', 400), mk('x2', 409)];
  const logs = [log('🗑️ المالك مسح المصروف V-00401 50 ج · أخرى'), log('🗑️ المالك مسح الصرف V-00402 50 ج'), log('🗑️ المالك مسح الحركة V-00403 50 ج'), log('🗑️ المالك مسح حركة خزنة البيت V-00404 50 ج'), log('🚫 إلغاء وصل صرف V-00405 (اتسجل بالغلط)'), log('🖨️ اتطبع V-00406 — نسخة رقم 1'), log('مسحوبات شخصية 50 ج — إيصال V-00407')];
  const R = of(rig({ EXG, logs }).rows(), 'rc'), gap = R.filter(r => /^rc\|gap\|V/.test(r.k)).map(r => r.why).join(' ');
  for (const n of [401, 402, 403, 404, 405]) { assert.ok(!gap.includes('V-00' + n), 'removed ' + n); assert.ok(R.some(r => r.k == 'rc|rm|V-00' + n), 'still shown as removed ' + n) }
  for (const n of [406, 407, 408]) assert.ok(gap.includes('V-00' + n), 'unexplained ' + n);
});
