// Screenshots of the owner brain with SAMPLE data (no real names or money) at PC and iPhone width, for review before release.
import { chromium, devices } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const H = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
const code = H.slice(H.indexOf('/*BRAIN1'), H.indexOf('/*BRAIN1-END*/'));
const T = new Date().toISOString().slice(0, 10), add = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10) };
const bk = (i, o) => ({ id: 'b' + i, no: (o.hall == 'l' ? 'LM-' : 'MC-') + String(100 + i).padStart(4, '0'), gn: o.gn, hall: o.hall || 'm', per: 'e', st: o.st || 'مؤكد', date: o.date, t: o.t || 30000, pays: o.pays || [], discReq: o.discReq });
const ym = k => { const d = new Date(); d.setMonth(d.getMonth() - k); return d.toISOString().slice(0, 7) };
const B = [bk(1, { gn: 'أحمد', date: add(T, 4), pays: [{ d: ym(0) + '-03', a: 18000 }] }), bk(2, { gn: 'محمد', hall: 'l', date: add(T, 5), st: 'مبدئي', t: 20000, pays: [{ d: ym(0) + '-08', a: 5000 }] }),
  bk(3, { gn: 'كريم', date: add(T, 11), st: 'مبدئي', pays: [{ d: ym(1) + '-12', a: 9000 }] }), bk(4, { gn: 'يوسف', hall: 'l', date: add(T, 12), discReq: 5800, t: 20000, pays: [{ d: ym(2) + '-02', a: 12000 }] }),
  bk(5, { gn: 'عمر', date: add(T, 25), pays: [{ d: ym(3) + '-15', a: 22000 }, { d: ym(4) + '-01', a: 16000 }, { d: ym(5) + '-20', a: 11000 }] })];
const EXG = [{ d: T, cat: 'البيت', i: 'صيدلية', a: 650, fs: 1, u: 'المالك' }, { d: add(T, -3), cat: 'البيت', i: 'أكسجين', a: 1200, mt: 'cash', u: 'غادة' }];
const EMP = [{ id: 'e1', n: 'نسمة', t: 'm', r: 6000, l: [{ d: ym(0) + '-05', a: 2000 }] }, { id: 'e2', n: 'غادة', t: 'm', r: 7000, l: [{ d: ym(0) + '-05', a: 3500 }] }, { id: 'e3', n: 'سعيد', t: 'd', r: 300, c: 1, l: [] }];
const DATA = { B, EXG, EMP, SUP: [{ n: 'المصور', v: 4500 }, { n: 'الدي جي', v: 2500 }], ATT: [{ d: T, e: 'e1', in: '12:05', inBy: 'تلقائي' }, { d: T, e: 'e2', in: '13:20', inBy: 'تلقائي' }] };
const html = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Alexandria:wght@300;400;600&display=swap" rel="stylesheet"></head><body style="margin:0;background:#F4F1EB">
<script>const D=${JSON.stringify(DATA)};const S={owner:true,logs:[{t:'${T}T11:40:00Z',a:'💰 دفعة 5,000 ج على حجز LM-0104 · إنستاباي',un:'نسمة'},{t:'${T}T11:12:00Z',a:'طلب خصم 5,800 ج على حجز LM-0104',un:'نسمة'},{t:'${T}T10:05:00Z',a:'🕘 حضور تلقائي من جهاز نسمة',un:'نسمة'},{t:'${T}T09:48:00Z',a:'🖨️ العقد MC-0101 اتطبع واتبعت واتساب',un:'غادة'},{t:'${T}T09:30:00Z',a:'✅ رقم العميل عليه واتساب',un:'المالك'}]},B=D.B,EXG=D.EXG,EMP=D.EMP,SUP=D.SUP,ATT=D.ATT,CFG={},PAYM={cash:'نقدي'};
const HALLS={m:{n:'Marassi Club',p:30000},l:{n:'Lamour',p:20000}};const total=b=>b.t,paid=b=>b.pays.reduce((a,p)=>a+p.a,0),today=()=>'${T}';
const addD=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};const wdOf=d=>new Date(d+'T12:00:00').toLocaleDateString('ar-EG',{weekday:'long'});
const ntM=a=>(+a||0).toLocaleString('en-US'),money=a=>ntM(a)+' ج',esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const pendOwn=b=>!!b.discReq,toast=()=>{},loanBal=e=>e.n=='نسمة'?1000:0,sbT=s=>s.v;
Object.assign(PAYM,{insta:'إنستاباي',wallet:'محفظة إلكترونية',bank:'تحويل بنكي'});const CH=['cash','insta','wallet','bank'],P=b=>b.pays,perN=p=>p=='d'?'نهاري':'مسائي',dueOf=b=>addD(b.date,-20),tHM=ts=>ts?ts.slice(11,16):'';
const insAll=()=>[].concat(...B.map(b=>b.pays.map(p=>({...p,mt:p.mt||'cash',who:b.gn,ref:b.no,cat:'دفعة حجز'})))).concat([{d:'${T}',a:5000,mt:'insta',who:'يوسف',ref:'LM-0104',cat:'دفعة حجز',ts:'${T}T13:40:00',u:'نسمة'}]);
const outsAll=()=>EXG.map(e=>({d:e.d,a:e.a,mt:e.mt||'cash',fs:e.fs,who:e.i,cat:e.cat,u:e.u})).concat([{d:'${T}',a:450,mt:'cash',who:'كهربا',cat:'مصروف عام',ts:'${T}T11:10:00',u:'نسمة'},{d:'${T}',a:2000,mt:'insta',who:'المصور',cat:'دفعة لمورد',u:'غادة'}]);
const auditSummary=ym=>{const k=+ym.slice(5,7);return {mb:Array(3+k%3),rv:60000+k*9000,ck:0,oi:0,dd:20000+k*1500,sal:16500,gx:5000,el:3500+k*200,fx:2500,smf:0,net:60000+k*9000-(20000+k*1500)-27500-k*200,byCat:{'مرتب شهري':16500,'كهربا':3500,'مصروف عام':5000,'دفعة لمورد':9000}}},dc=b=>6500,trzTotal=()=>61350;const chBal=c=>({cash:12350,insta:8000,wallet:0,bank:41000})[c];
const revRows=b=>[['الباقة الأساسية','',1,b.t-5600],['دي جي','',1,5000],['شو فاير','عدد',2,300]];const ADS=[{id:'a_dj',n:'دي جي'}],AQ=()=>({q:1}),itemSup=()=>'s1',supN=()=>'الدي جي';
${code}
</script></body></html>`;
mkdirSync('out', { recursive: true }); writeFileSync('out/harness.html', html);
const br = await chromium.launch();
for (const [name, opt] of [['pc', { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 }], ['iphone', devices['iPhone 13']]]) {
  const p = await (await br.newContext({ ...opt, locale: 'ar-EG' })).newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto('file://' + process.cwd() + '/out/harness.html'); await p.waitForTimeout(3500);
  await p.screenshot({ path: 'out/' + name + '-button.png' });
  await p.evaluate(() => window.__brain.open()); await p.waitForTimeout(2500);
  await p.fill('#brf input[name=q]', 'نسمة ليها كام آخر الشهر؟'); await p.press('#brf input[name=q]', 'Enter'); await p.waitForTimeout(1500);
  await p.screenshot({ path: 'out/' + name + '.png' }); await p.screenshot({ path: 'out/' + name + '-full.png', fullPage: true });
  for (const [k, top] of [['radar', 1250], ['lower', 2300]]) { await p.evaluate(y => { const b = document.getElementById('brain'); if (b) b.scrollTop = y }, top * (name == 'pc' ? 1 : 1.6)); await p.waitForTimeout(1200); await p.screenshot({ path: 'out/' + name + '-' + k + '.png' }) }
  await p.evaluate(() => { const b = document.getElementById('brain'); if (b) b.scrollTop = 0 });
  for (const [k, q] of [['money', 'ايه اللي اتصرف والوارد النهارده؟'], ['booking', 'تفاصيل حجز LM-104'], ['feas', 'المكسب والخسارة']]) {
    await p.fill('#brf input[name=q]', q); await p.press('#brf input[name=q]', 'Enter'); await p.waitForTimeout(1500);
    const c = await p.$('.bz-chat'); await (c || p).screenshot({ path: 'out/' + name + '-' + k + '.png' }); }
  console.log(name, 'errors:', errs.length, errs.slice(0, 3).join(' | '));
}
await br.close();
