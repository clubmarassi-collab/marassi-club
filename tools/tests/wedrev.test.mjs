// «مراجعة الحفلة» (owner only, read-only): one wedding's contract, payments, guests, meals and differences. Made-up data only; the money functions and both check lists are the real ones from index.html.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HTML, between, line } from './lib.mjs';
import { sample } from '../moneyrev/sample.mjs';
process.env.TZ = 'Africa/Cairo';
const cut = (a, b) => { const x = between(a, b); return x.slice(0, -b.length) };
const pick = re => { const m = re.exec(HTML); assert.ok(m, String(re)); return m[0] };
const biz = cut('const HALLS={m:', 'const attDays='), mrev = cut('/*MREV1-BEGIN', '/*MREV1-END*/'), blk = cut('/*WEDREV1-BEGIN', '/*WEDREV1-END*/'), voice = cut('/* «مراجعة الحفلة» by voice', '/* the other lists of the system');
const iss = cut('function auditIssues(){', '\nfunction auditSummary('), pair = line('function payPair(');
function rig(over = {}) {
  const D = sample(), clicks = [], sent = [], audits = []; if (over.edit) over.edit(D);
  const src = `const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),ntM=n=>Math.round(+n||0).toLocaleString('en-US'),I=()=>'',wakNum=x=>x,LS={get:(k,d)=>d,set(){}},db=null,S={owner:${over.owner !== false},route:'wedrev',acc:{},logs:D.logs},ME={n:D.S1,role:'book'},SCN={},WKQ={},OFF=()=>false;` + biz + `
${pick(/^const bWhen=.*$/m)}
${pick(/^const PCNM=.*$/m).replace(/\{.*\}/, "{A:'الحجوزات',B:'المالك'}")}
const DVMAP={};${line('function devNm(')}
${pick(/^const DT=t=>.*$/m)}
${line('const clsWhy=')}
${pick(/^const drHM=.*$/m)}
${pick(/^const pKey=.*$/m)}
const trfImgs=()=>[],scanBk=()=>{},scanHas=()=>true,DRAK={sup:'الموردين',emp:'الموظفين'},wfWhy=()=>'ماوصلتش',meName=()=>S.owner?'المالك':ME.n,logAll=()=>S.logs,AW_GO='2026-12-11T06:30:00.000Z',VSTART='2026-01-01',awJobs=()=>[],awIdem=()=>'x',dmy=d=>String(d||'').split('-').reverse().join('/'),couple=b=>b.gn+' و'+b.bn,logoTag=()=>'',printDoc=(n,h)=>sent.push(['print',n,h]),closeDrawer=()=>{};
${pick(/^function trfPend\(\).*$/m)}
${pair}
const lockView=t=>'LOCK',head=(a,b,c)=>a+b+(c||''),empty=()=>'',refresh=()=>{},renderView=()=>{},go=()=>{},scrollTo=()=>{},toast=()=>{},ask=async()=>true,sv=async k=>sent.push(['SAVE',k]),put=async()=>sent.push(['SAVE','booking']),lg=a=>sent.push(['lg',a]),paintShell=()=>{},shellSoon=()=>{};
const LV={bk:[]},lday=d=>/^\\d{4}-\\d\\d-\\d\\d$/.test(String(d||''))?d:'',kElse=()=>'',kHit=()=>true,lbooks=()=>'LIST',lfind=a=>B.filter(b=>(!a.number||b.no==a.number)&&(!a.name||b.gn==a.name)&&(!a.from||b.date==a.from)&&(!a.status?b.st!='ملغي':b.st=='ملغي'));
` + mrev + '\n' + iss + '\n' + blk + '\n' + voice + `
Object.assign(CFG,D.CFG);B=D.B;ADS=D.ADS;NTF=D.NTF;SUP=D.SUP;EMP=D.EMP;EXG=D.EXG;CLS=D.CLS;CUS=D.CUS;SEQ=D.SEQ;MR.ok={};
return {B,S,MR,WR,LV,total,paid,auditIssues,mrRows0,wrDiffs,wrData,wrText,wrTool,wrOpen,wrAud,wrId,view:()=>vWedRev(),b:id=>B.find(b=>b.id==id)};`;
  const win = { __mcAudit: async id => { audits.push(id); return over.audit ? over.audit(id) : [] } };
  const api = new Function('D', 'sent', 'setTimeout', 'setInterval', 'document', 'window', 'addEventListener', src)(D, sent, () => 0, () => 0, { hidden: false, head: { insertAdjacentHTML() {} }, addEventListener: (k, f) => clicks.push(f) }, win, () => {});
  return { ...api, D, sent, audits, click: (act, data = {}) => Promise.all(clicks.map(f => f({ target: { closest: () => ({ dataset: { act, ...data } }) }, preventDefault() {} }))) };
}
/* a held wedding with the same payment twice, a lowered contract, meals of three kinds */
const rich = D => { const x = D.B.find(b => b.id == 'b6'), p = x.pays[1]; Object.assign(x, { m2: 200, m4: 20, cans: 50, pays: x.pays.concat([{ ...p, no: 'R-00111', ts: new Date(Date.parse(p.ts) + 36e5).toISOString() }]), amd: [{ n: 1, d: p.d, ts: p.ts, by: D.S1, oldT: 52000, newT: 46000, add: [], rem: [], chg: [], meta: [] }] }) };

test('only the owner: staff get the locked page and Jarvis is the owner’s alone', () => {
  assert.equal(rig({ owner: false }).view(), 'LOCK'); assert.match(HTML, /\['wedrev','check','مراجعة الحفلة','o'\]/); assert.match(HTML, /S\.owner\?`<button class="btn btn-s" data-act="wedrev"/);
});
test('figures are the booking screen’s own, and the gap shows both sides', () => {
  const r = rig({ edit: rich }), b = r.b('b6'), x = r.wrData(b); assert.equal(x.t, r.total(b)); assert.equal(x.pd, r.paid(b)); assert.equal(x.rm, x.t - x.pd); assert.equal(x.pays.length, 3); assert.ok(x.pays.every(p => p.no && p.ts && p.d));
  const top = x.D[0]; assert.equal(top.ti, 'المدفوع أقل من قيمة العقد'); const n = v => Math.round(v).toLocaleString('en-US'); for (const v of [x.t, x.pd, x.rm]) assert.ok(top.tx.includes(n(v)), String(v));
});
test('the same payment twice: both receipt numbers and both hours', () => {
  const r = rig({ edit: rich }), d = r.wrDiffs(r.b('b6')).find(z => /دفعتين/.test(z.ti)); assert.match(d.tx, /R-00110.*\d\d:\d\d.*R-00111.*\d\d:\d\d/);
});
test('nothing that the two existing checks flag on a wedding is missing here', () => {
  const r = rig({ edit: rich }); let n = 0;
  r.B.forEach(b => { const D = r.wrDiffs(b); r.WR.memo = null;
    r.mrRows0(0, []).filter(z => z.b && z.b.id == b.id && z.f && z.g != 'disc').forEach(z => { n++; assert.ok(D.some(d => d.k == z.k), z.k) });
    r.auditIssues().filter(z => z.lv != 'info' && z.act && z.act.k == 'b' && z.act.id == b.id && !/وعليه باقي$/.test(z.t)).forEach(z => { n++; assert.ok(D.some(d => d.k.startsWith('aud|' + z.t)), z.t) }) }); assert.ok(n > 6);
});
test('no staff name in any difference, on the page or by voice', async () => {
  const r = rig({ edit: rich, audit: () => [] }); for (const b of r.B) { const t = r.wrText(b); for (const w of [r.D.S1, r.D.S2]) assert.ok(!t.includes(w), b.id); r.S.wrv = b.id; const v = r.view(); for (const w of [r.D.S1, r.D.S2]) assert.ok(!v.includes(w), b.id) }
  const o = await r.wrOpen(''); assert.match(o, /محتاجة مراجعة/); for (const w of [r.D.S1, r.D.S2]) assert.ok(!o.includes(w)); assert.match(o, /ولا تتهم حد/);
});
test('what nobody recorded says so, never zero', () => {
  const r = rig({ edit: rich }), t = r.wrText(r.b('b6')); assert.match(t, /اللي دخلوا فعلًا: مش متسجل/); assert.match(t, /وجبة 2: جاتوه \+ كانز 200.*اللي اتستلم فعلًا: مش متسجل/); r.S.wrv = 'b6'; assert.match(r.view(), /اللي دخلوا<\/span><span class="tnum"><b class="wrn">مش متسجل/);
});
test('a removed receipt comes from the booking’s own history, without who did it', async () => {
  const who = 'موظف تجربة', r = rig({ audit: id => id == 'b8' ? [{ t: '2026-12-20T10:00:00.000Z', c: 'bookings', d: 'b8', un: who, role: 'book', ch: [{ p: 'pays[no:R-00777]', o: JSON.stringify({ a: 2500, d: '2026-12-19' }), n: null }] }] : [] }), b = r.b('b8');
  assert.ok(!r.wrDiffs(b).some(z => /777/.test(z.ti))); await r.wrAud('b8'); const d = r.wrDiffs(b).find(z => /R-00777 اتمسح/.test(z.ti)); assert.ok(d); assert.match(d.tx, /2,500/); assert.ok(!r.wrText(b).includes(who)); await r.wrAud('b8'); assert.deepEqual(r.audits, ['b8'], 'read once');
});
test('history unreadable: it says so instead of looking complete', async () => { const r = rig({ audit: () => { throw 1 } }); await r.wrAud('b8'); assert.match(r.wrText(r.b('b8')), /ما اتقراش/) });
test('a line he already ticked is folded, not counted', () => { const r = rig({ edit: rich }), b = r.b('b6'), k = r.wrDiffs(b).find(z => /نزل بعد التعاقد/.test(z.ti)).k, n = r.wrData(b).D.length; r.MR.ok = { [k]: 'x' }; r.WR.memo = null; const x = r.wrData(b); assert.equal(x.D.length, n - 1); assert.equal(x.K.length, 1) });
test('it writes nothing: no save, no log, no message, in the page, the print or the voice', async () => {
  const r = rig({ edit: rich }), before = JSON.stringify(r.B); r.S.wrv = 'b6'; r.view(); await r.click('wrprint'); await r.click('wedrev', { id: 'b5' }); await r.wrTool({ number: 'MC-9006' }); await r.wrOpen(''); assert.equal(JSON.stringify(r.B), before); assert.deepEqual([...new Set(r.sent.map(x => x[0]))], ['print']);
  assert.doesNotMatch(blk + voice, /\bsv\(|\bput\(|\.set\(|\.delete\(|\blg\(|waSend|fetch\(/);
});
test('by voice: this wedding, which one, a day with two halls, and asks when unsure', async () => {
  const r = rig({ edit: D => { rich(D); D.B.find(b => b.id == 'b7').date = D.B.find(b => b.id == 'b6').date } }), d = r.b('b6').date; assert.match(await r.wrTool({}), /أنهي حفلة/); assert.match(await r.wrTool({ date: d }), /MC-9006[\s\S]*LM-9007/); assert.deepEqual(r.LV.bk, ['b6', 'b7']); assert.match(await r.wrTool({}), /LM-9007/); assert.match(await r.wrTool({ name: 'لا أحد' }), /مش لاقي/);
});
test('wired: tool, typed questions, record kind, and the no-accusing rule in the instructions', () => {
  assert.match(HTML, /f\('wedding_review'/); assert.match(HTML, /const KTYP=\[[^\]]*'wedding_review'\]/); assert.match(HTML, /if\(n=='wedding_review'\)return await wrTool\(a\)/); assert.match(HTML, /if\(k=='review'\)return await wrOpen\(q\)/); assert.match(HTML, /ممنوع تتهم حد أو تلمّح إن حد أخد حاجة/);
});
test('typed questions carry the rule too, and «not recorded» may be said without looking again', () => {
  const sys = cut('const SYS=()=>[', '].join('); assert.match(sys, /ما تذكرش اسم ولا وظيفة حد جنب الفرق/); const f = new Function('N', 'lnums', line('const lnorec=') + ';return lnorec')(x => x.replace(/ة/g, 'ه').replace(/[أإآ]/g, 'ا'), x => (x.match(/\d+/g) || []).map(Number));
  assert.ok(f('وكام وجبة استلمنا؟', 'عدد الوجبات المستلمة مش متسجل في السيستم لسه.')); assert.ok(f('كم واحد دخل الفرح؟', 'العدد مش بيتسجل في السيستم.')); assert.ok(!f('كام واحد دخل؟', 'دخل 280 واحد')); assert.ok(!f('نسمة واخدة سلف كام؟', 'مش متسجل لها سلف')); assert.ok(!f('كام وجبة استلمنا؟', 'مش متسجل، بس المتفق عليه 200'));
});
test('a closing with a difference is told without who closed the day', () => assert.match(HTML, /\.some\(v=>Math\.abs\(\+v\|\|0\)>0\.5\)\?'':by\(x\)\),20\)/));
test('a fixed week runs Saturday to Friday', () => {
  const f = (T, p) => new Function('today', 'addD', 'S', 'ds', 'pad', cut('function apRange(){', '\nfunction vAnl(') + ';return apRange()')(() => T, (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) }, { acc: { ap: p } });
  assert.deepEqual(f('2026-12-24', 'wk'), ['2026-12-19', '2026-12-24']); assert.deepEqual(f('2026-12-25', 'pw'), ['2026-12-12', '2026-12-18']); assert.deepEqual(f('2026-12-26', 'wk'), ['2026-12-26', '2026-12-26']); assert.deepEqual(f('2026-12-26', 'pw'), ['2026-12-19', '2026-12-25']); assert.deepEqual(f('2026-12-24', 'w'), ['2026-12-18', '2026-12-24']);
});
