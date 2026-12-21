/*BRAIN1 owner-only brain v3 «MARASSI · NEXUS» (2026-12-21). Lives inside the main script block, so it reads the app's own data (S, B, EXG, EMP, SUP, ATT…).
  Owner only. Thinks with Google Gemini (free key the owner pastes once; owner OK 21/12 «امشي بيه»), with the system's own quick answers when there is no key or no net.
  Every number on screen and in answers opens its source rows. Read-only on bookings and money, except: it can OPEN the system's own
  expense / income / payment / booking-edit window filled in; nothing is saved until the owner presses that window's Save. Voice can't save anything.
  21/12: removed the local model on the owner PC (slow, weak, made the PC hang) and the per-frame background animation (≈80% of the old PC's time). */
(function(){
const BRAIN_CHANGES=true;
const N=s=>String(s||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase();
const AD=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const BR={open:false,log:[],call:false,rec:null,speaking:false,pend:[],hist:[],busy:false,dr:'',cs:'idle',res:null,keyEdit:false,keyMsg:'',sig:''};
const own=()=>{try{return !!(S&&S.owner&&!S.readonly)}catch(_){return false}};
const hallOf=t=>/لامور|lamour/.test(t)?'l':/مراسي|marassi/.test(t)?'m':'';
const dmy=d=>String(d||'').split('-').reverse().join('/');
const rest=b=>Math.max(0,Math.round(total(b)-paid(b)));
const L_=x=>Array.isArray(x)?x:[];
const _ex=()=>{try{return L_(EXG)}catch(_){return []}},_emp=()=>{try{return L_(EMP)}catch(_){return []}},_sup=()=>{try{return L_(SUP)}catch(_){return []}},_att=()=>{try{return L_(ATT)}catch(_){return []}};
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const mLbl2=ym=>MN[+ym.slice(5,7)-1]+(ym.slice(0,4)==today().slice(0,4)?'':' '+ym.slice(0,4));
/* ---------- data ---------- */
function pending(){const L=[];B.forEach(b=>{if(!b||b.st=='ملغي')return;if(pendOwn(b))L.push({b,t:b.discReq&&!b.freeReq?'طلب خصم '+money(b.discReq):'طلب مجاني/رمزي'});(b.erq||[]).forEach(q=>{if(q&&q.st=='wait')L.push({b,t:'طلب تعديل: '+(q.lab||'')})});(b.rq||[]).forEach(q=>{if(q&&!q.ok)L.push({b,t:'طلب تعديل: '+String(q.t||'').slice(0,50)})})});return L}
function upcoming(days,h){const T=today(),E=addD(T,days);return B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&b.date<=E&&(!h||(b.hall||'m')==h)).sort((a,c)=>a.date.localeCompare(c.date))}
const booked=(d,h)=>B.some(b=>b&&b.st!='ملغي'&&b.date==d&&(b.hall||'m')==h&&b.per!='d');
function freeDays(days,h){const T=today(),out=[];for(let i=0;i<=days;i++){const d=addD(T,i),wd=new Date(d+'T12:00:00').getDay();if(wd!=4&&wd!=5)continue;['m','l'].filter(x=>!h||x==h).forEach(x=>{if(!booked(d,x))out.push({d,h:x})})}return out}
function balances(){return B.filter(b=>b&&b.st=='مبدئي'&&b.date>=today()&&rest(b)>0).sort((a,c)=>a.date.localeCompare(c.date))}
function inMonth(ym){let s=0;B.forEach(b=>((b&&b.pays)||[]).forEach(p=>{if(String(p.d||'').startsWith(ym))s+=+p.a||0}));return s}
const monthIn=()=>inMonth(today().slice(0,7));
function months6(){const out=[],T=today();let y=+T.slice(0,4),m=+T.slice(5,7);for(let i=0;i<6;i++){const ym=y+'-'+String(m).padStart(2,'0');out.unshift({ym,v:inMonth(ym)});m--;if(!m){m=12;y--}}return out}
function homeRep(){const T=today(),wd=new Date(T+'T12:00:00').getDay(),ws=addD(T,-((wd+1)%7)),L=_ex().filter(o=>o&&o.cat=='البيت').sort((a,c)=>String(c.d).localeCompare(String(a.d)));
 const sum=f=>L.filter(f).reduce((a,o)=>a+(+o.a||0),0),safe=o=>o.fs?'خزنة المكتب':((typeof PAYM!='undefined'&&PAYM[o.mt])||o.mt||'نقدي');
 return {day:sum(o=>o.d==T),week:sum(o=>o.d>=ws&&o.d<=T),month:sum(o=>String(o.d).slice(0,7)==T.slice(0,7)),year:sum(o=>String(o.d).slice(0,4)==T.slice(0,4)),
  rows:L.slice(0,25).map(o=>dmy(o.d)+' · '+(o.i||'—')+' · '+money(+o.a||0)+' · '+safe(o)+' · '+(o.u||'')+(o.no?' · '+o.no:''))}}
/* staff money: same rules as the «الموظفين» screen (monthly salary or per-wedding wage × count, + bonuses; paid = this month's entries except loans) */
const fM=x=>x.m||String(x.d||'').slice(0,7);
function staff(e,ym){ym=ym||today().slice(0,7);const T=today(),mb=B.filter(b=>b&&b.st!='ملغي'&&String(b.date||'').slice(0,7)==ym);
 const nW=all=>{const L=(all?mb:mb.filter(b=>b.date<=T)).filter(b=>!e.h||(b.hall||'m')==e.h);return e.h?L.length:new Set(L.map(b=>b.date)).size};
 const bon=L_(e.l).filter(x=>x.k=='bon'&&fM(x)==ym).reduce((t,x)=>t+(+x.a||0),0);
 const due=(e.t=='m'?+e.r||0:(+e.r||0)*(+e.c||1)*nW(false))+bon,end=(e.t=='m'?+e.r||0:(+e.r||0)*(+e.c||1)*nW(true))+bon;
 const pd=L_(e.l).filter(x=>fM(x)==ym&&!(x.k=='adv'&&(x.loan||e.t=='d'))).reduce((s,x)=>s+(+x.a||0),0);
 let loan=0;try{loan=loanBal(e)}catch(_){}
 return {n:e.n||'',t:e.t,due:Math.round(due),end:Math.round(end),paid:Math.round(pd),left:Math.round(due-pd),leftEnd:Math.round(end-pd),loan:Math.round(loan),bon:Math.round(bon)}}
function staffAll(){return _emp().filter(e=>e&&e.n&&!e.hid).map(e=>staff(e))}
function supDues(){return _sup().map(s=>{let v=0;try{v=Math.round(sbT(s))}catch(_){}return {n:s.n||'',v}}).filter(x=>x.v>0).sort((a,c)=>c.v-a.v)}
function attToday(){const T=today();return _att().filter(r=>r&&r.d==T).map(r=>{const e=_emp().find(x=>x&&x.id==r.e)||{};return {n:e.n||'موظف',in:r.in||'—',out:r.out||'',ai:String(r.inBy||'').startsWith('تلقائي'),ao:String(r.outBy||'').startsWith('تلقائي')}})}
const attTxt=a=>a.n+': حضور '+a.in+(a.ai?' (تلقائي)':'')+' · انصراف '+(a.out||'لسه')+(a.ao?' (تلقائي)':'');
function health(){const r=[];try{const q=(typeof OBX!='undefined'?OBX.filter(o=>o&&o.c!='diag'):[]);r.push(q.length?{ok:0,t:q.length+' حركة لسه بتتبعت'}:{ok:1,t:'كل الحركات وصلت'})}catch(_){}
 r.push(navigator.onLine?{ok:1,t:'النت شغال'}:{ok:0,t:'من غير نت — الحفظ على الجهاز'});
 try{if(typeof PRNH!='undefined'&&PRNH.t)r.push(PRNH.down?{ok:0,t:'الطابعة مش بترد'}:{ok:1,t:'الطابعة شغالة'});else r.push({ok:1,t:'الطابعة بتتفحص من المكتب'})}catch(_){}
 return r}
/* ---------- money in / out for a day or period: the same lists the «الخزنة» screen adds up (insAll / outsAll / chBal) ---------- */
const MT=x=>(typeof PAYM!='undefined'&&PAYM[x])||x||'نقدي';
const ymd=(y,m,d)=>y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
function dateIn(q){const s=AD(q),T=today(),y=+T.slice(0,4);let m=s.match(/(?:^|[^\w-])(\d{1,2})\s*[\/.]\s*(\d{1,2})(?:\s*[\/.]\s*(\d{2,4}))?(?![\d\w])/);
 if(m){const d=+m[1],mo=+m[2];if(d<1||d>31||mo<1||mo>12)return '';let yy=m[3]?+m[3]:y;if(yy<100)yy+=2000;return ymd(yy,mo,d)}
 m=s.match(/يوم\s*(\d{1,2})(?!\s*[\/.\d])/);if(m&&+m[1]>=1&&+m[1]<=31)return ymd(y,+T.slice(5,7),+m[1]);return ''}
function period(q){const t=N(q),T=today(),wd=new Date(T+'T12:00:00').getDay(),ws=addD(T,-((wd+1)%7));
 if(/اول امبارح/.test(t)){const d=addD(T,-2);return {f:d,t:d,lb:'أول امبارح'}}
 if(/امبارح|امس/.test(t)){const d=addD(T,-1);return {f:d,t:d,lb:'امبارح'}}
 if(/الاسبوع (اللي )?فات|الاسبوع الماضي/.test(t))return {f:addD(ws,-7),t:addD(ws,-1),lb:'الأسبوع اللي فات'};
 if(/الاسبوع/.test(t))return {f:ws,t:T,lb:'الأسبوع ده (من السبت)'};
 if(/الشهر (اللي )?فات|الشهر الماضي/.test(t)){let y=+T.slice(0,4),m=+T.slice(5,7)-1;if(!m){m=12;y--}const f=ymd(y,m,1);return {f,t:addD(ymd(+T.slice(0,4),+T.slice(5,7),1),-1),lb:'الشهر اللي فات'}}
 if(/الشهر|الشهر ده/.test(t))return {f:T.slice(0,8)+'01',t:T,lb:'الشهر ده'};
 if(/السنه|السنه دي/.test(t))return {f:T.slice(0,5)+'01-01',t:T,lb:'السنة دي'};
 const d=dateIn(q);if(d)return {f:d,t:d,lb:'يوم '+dmy(d)};return {f:T,t:T,lb:'النهارده'}}
function moneyRep(f,t){let I=[],O=[];try{I=(typeof insAll=='function'?insAll():[].concat(...B.map(b=>((b&&b.pays)||[]).map(p=>({d:p.d,a:+p.a||0,mt:p.mt||'cash',who:b.gn,ref:b.no,cat:'دفعة حجز'}))))).filter(x=>x&&x.d>=f&&x.d<=t)}catch(_){}try{O=outsAll().filter(x=>x&&x.d>=f&&x.d<=t)}catch(_){}
 const by=L=>{const o={};L.forEach(x=>{const k=x.fs?'خزنة المكتب':MT(x.mt);o[k]=(o[k]||0)+(+x.a||0)});return o},sum=L=>L.reduce((a,x)=>a+(+x.a||0),0);
 let safes=[];try{safes=CH.map(c=>({n:MT(c),v:Math.round(chBal(c,t))}))}catch(_){}
 const srt=L=>L.slice().sort((a,c)=>(String(c.d)+String(c.ts||'')).localeCompare(String(a.d)+String(a.ts||'')));
 return {inT:Math.round(sum(I)),outT:Math.round(sum(O)),inBy:by(I),outBy:by(O),ins:srt(I),outs:srt(O),safes}}
const byTxt=o=>Object.keys(o).map(k=>k+' '+money(Math.round(o[k]))).join('، ');
const mvRow=(x,inn)=>(x.ts?tHM(x.ts)+' · ':(x.d?dmy(x.d)+' · ':''))+(x.who||'')+(x.cat&&x.cat!=x.who?' · '+x.cat:'')+(x.i?' · '+x.i:'')+(x.ref?' · '+x.ref:'')+' · '+money(+x.a||0)+' · '+(x.fs?'خزنة المكتب':MT(x.mt))+(x.u?' · '+x.u:'')+(x.no?' · '+x.no:'');
/* ---------- bookings: by number, by name, by date (+hall) ---------- */
const STOPW=/^(حجز|فرح|تفاصيل|بيانات|العريس|العروسه|عريس|عروسه|عايز|اعرف|كل|حاجه|عن|بتاع|بتاعت|يوم|ايه|مين|فيه|في|كام|قاعه|القاعه|مراسي|لامور|الحجز|الفرح|مدفوع|باقي|عليه|عليها)$/;
function findBks(q){const s=AD(q),m=s.match(/\b(MC|LM)\s*-?\s*(K?\d{1,4})\b/i);
 if(m){const r=m[2].toUpperCase(),no=m[1].toUpperCase()+'-'+(r[0]=='K'?'K'+r.slice(1).padStart(3,'0'):r.padStart(4,'0'));const b=B.find(b=>b&&String(b.no||'').toUpperCase()==no);return b?[b]:[]}
 const t=N(q),h=hallOf(t),A=B.filter(b=>b&&b.st!='ملغي');
 const d=/فرح|حجز|مين|تفاصيل|بيانات|حاجز/.test(t)?dateIn(q):'';
 if(d){let L=A.filter(b=>b.date==d&&(!h||(b.hall||'m')==h));if(!L.length&&!/\/\s*\d{4}|\.\s*\d{4}/.test(s)&&d<addD(today(),-150)){const d2=(+d.slice(0,4)+1)+d.slice(4);L=A.filter(b=>b.date==d2&&(!h||(b.hall||'m')==h))}return L}
 const W=t.split(/[^\u0621-\u064aa-z0-9]+/).filter(w=>w.length>2&&!STOPW.test(w));if(!W.length)return [];
 let best=0,L=[];A.forEach(b=>{if(!b.gn)return;const g=N(b.gn).split(/\s+/);if(!W.includes(g[0]))return;const sc=W.filter(w=>g.includes(w)).length;if(sc>best){best=sc;L=[b]}else if(sc==best)L.push(b)});
 return L.sort((a,c)=>String(c.date).localeCompare(String(a.date)))}
function bkDetail(b){const R=[];let rows=[];try{rows=revRows(b)}catch(_){}
 const pays=(()=>{try{return P(b)}catch(_){return b.pays||[]}})();
 R.push(['القاعة',HALLS[b.hall||'m'].n+' · '+perN(b.per)]);R.push(['يوم الفرح',wdOf(b.date)+' '+dmy(b.date)]);R.push(['الحالة',b.st||'']);
 if(+b.guests)R.push(['المعازيم',String(b.guests)]);if(b.evn)R.push(['المناسبة',b.evn]);
 R.push(['الإجمالي',money(Math.round(total(b)))]);if(+b.disc)R.push(['الخصم',money(+b.disc)+(b.discReq?(pendOwn(b)?' · مستني موافقتك':' · اتوافق عليه'):'')]);
 if(b.free)R.push(['النوع',+b.freeAmt?'رمزي':'مجاني']);R.push(['المدفوع',money(Math.round(paid(b)))]);R.push(['الباقي',money(rest(b))+(rest(b)>0?' · يتسدّد قبل '+dmy(dueOf(b)):'')]);
 R.push(['العقد',pendOwn(b)?'مستني موافقتك قبل ما يتطبع':'جاهز للطباعة والإرسال']);
 if(b.wast)R.push(['واتساب العميل',b.wast=='ok'?'مؤكد والرسايل بتوصل':b.wast=='no'?'الرقم مش على واتساب':'لسه ما اتأكدش']);
 const ext=rows.slice(1).filter(x=>x[3]||x[2]).map(x=>x[0]+(x[2]>1?' ×'+x[2]:'')+(x[3]?' ('+money(x[2]*x[3])+')':' (هدية)'));
 let sup=[];try{sup=ADS.map(x=>{const a=AQ(b,x);if(!(a&&+a.q))return null;const sid=itemSup(x,b);return sid?x.n+': '+supN(sid)+' '+(((b.cf||{})[x.id])?'✅ مؤكد':'⚠️ لسه ما أكدش'):null}).filter(Boolean)}catch(_){}
 const pl=pays.map(p=>dmy(p.d)+' · '+money(+p.a||0)+' · '+MT(p.mt)+(p.no?' · '+p.no:'')+(p.u?' · '+p.u:''));
 return {R,ext,sup,pl,notes:String(b.notes||'').slice(0,200)}}
/* ---------- staff edits: the audit log (who, when, device, old → new) that every save already writes; owner's own edits left out ---------- */
const AUC={bookings:'حجز',exg:'مصروف',oth:'إيراد',sup:'مورد',emp:'موظف',cfg:'الإعدادات',trf:'تحويل بين الخزن',home:'البيت',fix:'بند ثابت',elc:'عداد كهربا',cus:'خدمة العملاء',loc:'لوكيشن',ads:'الإضافات',cls:'إقفال يوم',adj:'تسوية'};
const AUF={disc:'الخصم',discReq:'طلب الخصم',date:'التاريخ',hall:'القاعة',per:'الفترة',st:'الحالة',gn:'اسم العريس',bn:'اسم العروسة',gp:'تليفون العريس',bp:'تليفون العروسة',wano:'رقم الواتساب',guests:'المعازيم',pays:'دفعة',a:'المبلغ',d:'التاريخ',mt:'الخزنة',extras:'بند إضافي',adds:'إضافة',p:'السعر',q:'العدد',t:'البند',notes:'ملاحظات',free:'مجاني',freeAmt:'المبلغ الرمزي',cat:'البند',i:'البيان',n:'الاسم',r:'الأجر',l:'حركة',k:'النوع',due:'ميعاد الاستكمال',evn:'المناسبة',in:'الحضور',out:'الانصراف',cans:'كانزات',wat:'مياه',pats:'باتيه',drone:'درون',ses:'سيشن',chef:'غرفة الطباخ'};
function aPath(p){return String(p||'').split('.').map(x=>{const m=x.match(/^([^\[]*)\[(?:id:|no:|#)?([^\]]*)\]$/);if(m)return (AUF[m[1]]||m[1])+(/^\d+$/.test(m[2])?'':' '+m[2]);return AUF[x]||x}).filter(Boolean).join(' · ')}
const aVal=v=>v==null?'(فاضي)':String(v).replace(/^"|"$/g,'').slice(0,60);
async function editsRep(f,t){if(typeof db=='undefined'||!db)return {err:'مفيش اتصال بالسيرفر دلوقتي'};
 const from=new Date(addD(f,-1)+'T22:00:00Z').toISOString(),to=new Date(t+'T22:00:00Z').toISOString();
 let L=[];try{const q=await db.collection('audit').where('t','>=',from).where('t','<',to).get();L=q.docs.map(x=>x.data())}catch(e){return {err:'مقدرتش أقرا سجل التعديلات'}}
 L=L.filter(e=>e&&e.role!='owner'&&!['att','diag','wkq','ntf'].includes(e.c)).sort((a,c)=>String(c.t).localeCompare(String(a.t)));
 return {L:L.map(e=>{const b=e.c=='bookings'?B.find(x=>x&&x.id==e.d):null,what=(AUC[e.c]||e.c)+(b?' '+(b.no||'')+' ('+(b.gn||'')+')':e.ref?' '+e.ref:'');
  return {t:e.t,un:e.un||'موظف',what,b,ch:(e.ch||[]).slice(0,8).map(c=>aPath(c.p)+': '+(c.o==null&&c.n!=null?'اتضاف «'+aVal(c.n)+'»':c.n==null&&c.o!=null?'اتمسح «'+aVal(c.o)+'»':'من «'+aVal(c.o)+'» إلى «'+aVal(c.n)+'»')),more:(e.ch||[]).length>8||e.more}})}}
/* ---------- anything wrong: the same checks as «فحص الحسابات» ---------- */
function wrongs(){let I=[];try{I=auditIssues()}catch(_){}return I.filter(x=>x&&(x.lv=='err'||x.lv=='warn')).sort((a,c)=>(a.lv=='err'?0:1)-(c.lv=='err'?0:1))}
/* ---------- one supplier ---------- */
function findSup(t){let best=null;_sup().forEach(x=>{if(!x||!x.n)return;const w=N(x.n).split(/\s+/).filter(z=>z.length>2&&!/^(ال)?(مورد|استوديو)$/.test(z));const sc=w.filter(z=>t.includes(z)).length;if(sc&&(!best||sc>best.sc))best={x,sc}});return best?best.x:null}
function supDetail(x){let v=0;try{v=Math.round(sbT(x))}catch(_){}const L=L_(x.l).slice().sort((a,c)=>String(c.d||'').localeCompare(String(a.d||''))).slice(0,10).map(e=>dmy(e.d)+' · '+(e.k=='p'?'دفعة له':e.k=='b'?'مشتريات':'حركة')+' · '+money(+e.a||0)+(e.k=='p'?' · '+MT(e.mt):'')+(e.i?' · '+e.i:''));return {n:x.n,v,L}}
/* ---------- P&L by month (fixed 21/12/2026). Real books start the first month that has recorded expenses: months before that have
   no weddings in the system, and the old code charged today's salaries to 11 of them → «هامش الربح 0» and a fake loss of 704,000.
   Now: real months from the start, the current month projected to its end (its weddings are all booked; electricity and general
   expenses scaled to the full month), and the next 6 months as a forecast from what is already booked. «البيت» is kept out of the
   halls' profit and shown on its own. */
const dim=ym=>new Date(+ym.slice(0,4),+ym.slice(5,7),0).getDate();
const ymAdd=(ym,n)=>{let y=+ym.slice(0,4),m=+ym.slice(5,7)+n;while(m<1){m+=12;y--}while(m>12){m-=12;y++}return y+'-'+String(m).padStart(2,'0')};
function bookStart(){let m='';_ex().forEach(o=>{const d=String(o&&o.d||'');if(/^\d{4}-\d\d/.test(d)&&(!m||d<m))m=d});return m?m.slice(0,7):today().slice(0,7)}
function pl(ym){let x=null;try{x=auditSummary(ym)}catch(_){}if(!x)return null;
 const home=_ex().filter(o=>o&&String(o.d||'').slice(0,7)==ym&&!o.bid&&o.cat=='البيت').reduce((a,o)=>a+(+o.a||0),0);
 const gx=Math.max(0,(+x.gx||0)-home),el=+x.el||0,sal=+x.sal||0,fx=+x.fx||0,smf=+x.smf||0,fixed=sal+gx+el+fx+smf,rev=(+x.rv||0)+(+x.ck||0)+(+x.oi||0),dd=+x.dd||0,net=rev-dd-fixed;
 return {ym,n:(x.mb||[]).length,mb:x.mb||[],rev,rv:+x.rv||0,oi:+x.oi||0,ck:+x.ck||0,dd,sal,gx,home,el,fx,smf,over:fixed,fixed,net,margin:rev?Math.round(net*100/rev):0,byCat:x.byCat||{},tIn:+x.tIn||0,tOut:+x.tOut||0,kind:'act',est:false}}
function gxCats(ym){const o={};_ex().forEach(e=>{if(!e||e.bid||e.cat=='البيت'||String(e.d||'').slice(0,7)!=ym)return;const k=e.cat||'أخرى';o[k]=(o[k]||0)+(+e.a||0)});return o}
let MC=null;
function months(){const T=today(),k=T+'|'+B.length+'|'+_ex().length;if(MC&&MC.k==k&&Date.now()-MC.at<60e3)return MC.v;
 const cur=T.slice(0,7),st=bookStart()<cur?bookStart():cur,day=Math.max(1,+T.slice(8,10)),M=[];let ym=st,g=0;
 while(ym<=cur&&g++<36){const r=pl(ym);if(r){r.kind=ym<cur?'act':'cur';if(r.kind=='cur'){const f=dim(ym)/day;r.elR=r.el;r.el=Math.round(r.el*f);r.est=true;r.fixed=r.over=r.sal+r.gx+r.el+r.fx+r.smf;r.net=r.rev-r.dd-r.fixed;r.margin=r.rev?Math.round(r.net*100/r.rev):0;r.wTD=r.mb.filter(b=>b.date<=T).length}M.push(r)}ym=ymAdd(ym,1)}
 /* forecast overheads: electricity = monthly average; general expenses = 30% base + the rest per wedding (purchases, maintenance and the like follow the weddings) */
 const R0=M.slice(-3),estEl=R0.length?Math.round(R0.reduce((a,r)=>a+r.el,0)/R0.length):0,gxB=R0.length?R0.reduce((a,r)=>a+r.gx,0)/R0.length:0,wB=R0.length?R0.reduce((a,r)=>a+(r.kind=='cur'?Math.max(1,r.wTD||0):Math.max(1,r.n)),0)/R0.length:1,gxW=0.7*gxB/Math.max(1,wB);
 for(let i=1;i<=6;i++){const y2=ymAdd(cur,i),r=pl(y2);if(!r)continue;if(!(r.n>0||i<=2||ramadanIn(y2)))continue;r.kind='fc';r.est=true;r.el=Math.max(r.el,estEl);r.gx=Math.max(r.gx,Math.round(0.3*gxB+gxW*r.n));r.fixed=r.over=r.sal+r.gx+r.el+r.fx+r.smf;r.net=r.rev-r.dd-r.fixed;r.margin=r.rev?Math.round(r.net*100/r.rev):0;M.push(r)}
 MC={k,at:Date.now(),v:M};return M}
let FZC=null;
function feas(){const M=months(),k=M.map(r=>r.ym+r.net).join();if(FZC&&FZC.k==k)return FZC.v;
 const A=M.filter(r=>r.kind!='fc'),F=M.filter(r=>r.kind=='fc'),sum=(L,f)=>L.reduce((a,r)=>a+(+r[f]||0),0);
 const nW=sum(A,'n'),rev=sum(A,'rev'),dd=sum(A,'dd'),over=sum(A,'over'),net=sum(A,'net'),sal=sum(A,'sal'),gx=sum(A,'gx'),el=sum(A,'el'),fx=sum(A,'fx')+sum(A,'smf');
 const perW=nW?Math.round((rev-dd)/nW):0,overM=A.length?Math.round(over/A.length):0,be=perW>0?Math.ceil(overM/perW):0;
 const parts=[['تكاليف الأفراح المباشرة (موردين وأكل وستاف الفرح)',dd],['مرتبات شهرية',sal],['مصروفات عامة',gx],['كهربا',el],['بنود شهرية ثابتة',fx]],out=parts.reduce((a,x)=>a+x[1],0);
 const top=parts.map(x=>({k:x[0],v:Math.round(x[1]),pc:out?Math.round(x[1]*100/out):0})).filter(x=>x.v>0).sort((a,c)=>c.v-a.v);
 let disc=0,gross=0;try{B.forEach(b=>{if(b&&b.st!='ملغي'&&A.some(r=>String(b.date||'').slice(0,7)==r.ym)){disc+=+b.disc||0;gross+=total(b)+(+b.disc||0)}})}catch(_){}
 const v={M,A,F,nW,rev:Math.round(rev),dd:Math.round(dd),over:Math.round(over),net:Math.round(net),margin:rev?Math.round(net*100/rev):0,perW,overM,be,top,disc:Math.round(disc),gross:Math.round(gross),cur:today().slice(0,7),start:A.length?A[0].ym:today().slice(0,7)};
 FZC={k,v};return v}
function dayCost(d){const r=months().find(x=>x.ym==d.slice(0,7))||pl(d.slice(0,7));if(!r)return null;const D=dim(r.ym),per=Math.round(r.fixed/D);let dir=0,wd=[];try{wd=B.filter(b=>b&&b.st!='ملغي'&&b.date==d);dir=Math.round(wd.reduce((a,b)=>a+dc(b),0))}catch(_){}
 let ex=0;try{ex=Math.round(_ex().filter(o=>o&&o.d==d&&o.cat!='البيت').reduce((a,o)=>a+(+o.a||0),0))}catch(_){}
 return {d,per,sal:Math.round(r.sal/D),fx:Math.round((r.fx+r.smf)/D),el:Math.round(r.el/D),gx:Math.round(r.gx/D),dir,wd,ex,tot:per+dir,est:!!r.est}}
function renov(){const T=today(),y=+T.slice(0,4),jan=(T.slice(5)>'01-15'?y+1:y)+'-01-15';let cash=0;try{cash=Math.round(trzTotal())}catch(_){}
 let coll=0;try{coll=Math.round(B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&b.date<=jan).reduce((a,b)=>a+rest(b),0))}catch(_){}
 const f=feas(),mo=Math.max(0,(new Date(jan)-new Date(T))/(30.4*864e5)),need=Math.round(f.overM*mo),sup=supDues().reduce((a,x)=>a+x.v,0);
 const after=B.filter(b=>b&&b.st!='ملغي'&&b.date>=jan&&b.date<=ymAdd(jan.slice(0,7),0)+'-31');
 return {jan,cash,coll,need,sup,free:cash+coll-need-sup,months:Math.round(mo*10)/10,after:after.length,afterRev:Math.round(after.reduce((a,b)=>a+total(b),0)),afterIds:after.map(b=>b.id)}}
/* Ramadan (Umm al-Qura calendar from the browser) — no weddings that month in Egypt */
function ramadanIn(ym){try{const F=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric'});for(const d of [1,8,15,22,28]){if(F.format(new Date(ym+'-'+String(d).padStart(2,'0')+'T12:00:00'))=='9')return true}}catch(_){}return false}
function avgNetW(h){const f=feas();const L=B.filter(b=>b&&b.st!='ملغي'&&(!h||(b.hall||'m')==h)&&f.A.some(r=>String(b.date||'').slice(0,7)==r.ym));if(!L.length)return f.perW||0;return Math.round(L.reduce((a,b)=>a+total(b)-dc(b),0)/L.length)}
/* ---------- analysis & strategy: every item says what the data shows, what to do, and the money it moves; v = money for sorting ---------- */
function insights(){const I=[],f=feas(),T=today(),pc=(a,b)=>b?Math.round(a*100/b):0,ids=L=>L.map(b=>b.id);
 const od=overdue(),odS=od.reduce((a,b)=>a+rest(b),0);if(od.length)I.push({k:'تحصيل',t:od.length+' حجز عدّى ميعاد استكمال الفلوس وعليهم '+money(odS),a:'كلّمهم النهارده بالترتيب ده (الأقرب فرحه الأول) وابعت تذكير واتساب بالمتبقي',e:'+'+money(odS)+' كاش داخل',v:odS,q:'مين متأخر في الدفع ومين أكلمه الأول؟',refs:{b:ids(od)}});
 const ds=dueSoon().filter(b=>!od.includes(b)),dsS=ds.reduce((a,b)=>a+rest(b),0);if(ds.length)I.push({k:'تحصيل',t:ds.length+' فرح في الـ 30 يوم الجايين لسه باقي عليهم '+money(dsS),a:'حدد ميعاد استلام لكل واحد قبل فرحه بأسبوع',e:'+'+money(dsS)+' قبل الأفراح',v:dsS*0.5,q:'الأفراح الجاية والباقي عليها',refs:{b:ids(ds)}});
 const empt=f.F.filter(r=>r.n==0&&(ramadanIn(r.ym)||r.ym<=ymAdd(T.slice(0,7),2)));empt.forEach(r=>{const ram=ramadanIn(r.ym);I.push({k:ram?'رمضان':'شهر فاضي',t:mLbl2(r.ym)+' مفيهوش ولا فرح'+(ram?' (رمضان)':'')+'، والمصاريف الثابتة فيه حوالي '+money(Math.round(r.fixed)),a:ram?'اعمل فيه التجديدات السنوية بدل نص يناير، واقفل الستاف باليومية، واعرض القاعة لإفطار وسحور الشركات والعائلات':'اعرض باقات خطوبة وكتب كتاب وأعياد ميلاد بسعر أقل، وقلل الستاف باليومية',e:'تقليل خسارة حتى '+money(Math.round(r.fixed)),v:r.fixed*0.6,q:'إزاي أستغل '+mLbl2(r.ym)+' وهو فاضي؟',refs:{m:r.ym}})});
 try{const rv=renov(),em=empt.find(r=>ramadanIn(r.ym));if(rv.after&&em)I.push({k:'تجديدات',t:'التجديدات في نص يناير بتيجي على '+rv.after+' فرح محجوز بعد 15 يناير ('+money(rv.afterRev)+')، و'+mLbl2(em.ym)+' فاضي خالص',a:'انقل التجديدات لـ'+mLbl2(em.ym)+' عشان ما تلمسش أفراح يناير',e:'تحافظ على '+money(rv.afterRev),v:rv.afterRev*0.3,q:'أعمل التجديدات امتى أحسن؟',refs:{b:rv.afterIds}})}catch(_){}
 let o60={m:0,l:0},fr=[];try{o60={m:occ(60,'m'),l:occ(60,'l')};fr=freeDays(60)}catch(_){}
 const nl=avgNetW('l'),nm=avgNetW('m');
 if(o60.m-o60.l>=0.25){const fl=fr.filter(x=>x.h=='l').length;I.push({k:'لامور',t:'لامور محجوزة '+Math.round(o60.l*100)+'% بس من ليالي الخميس والجمعة في الشهرين الجايين، ومراسي '+Math.round(o60.m*100)+'%',a:'عرض لامور: لما مراسي تتملى حوّل العرسان لامور بسعر مغري، وانزل بإعلان ممول للامور بس',e:'لو اتملى '+Math.max(1,Math.round(fl*.3))+' ليلة: +'+money(Math.round(Math.max(1,Math.round(fl*.3))*nl)),v:Math.max(1,Math.round(fl*.3))*nl,q:'ليه لامور أقل من مراسي وأعمل إيه؟',refs:{fr:'l'}})}
 if(fr.length){const fill=Math.max(1,Math.round(fr.length*.3)),av=Math.round((nm+nl)/2);I.push({k:'إشغال',t:fr.length+' ليلة خميس وجمعة فاضية في الشهرين الجايين',a:'عرض حجز سريع للتواريخ دي بخصم صغير محسوب، أو باقة أصغر',e:'لو اتملى '+fill+' بس: +'+money(fill*av),v:fill*av,q:'الأيام الفاضية وأملاها إزاي',refs:{fr:''}})}
 try{const pk=f.A.find(r=>r.kind=='cur'||r.kind=='act');const ow=pk?(()=>{let all=0,bk=0;for(let d=1;d<=dim(pk.ym);d++){const dt=pk.ym+'-'+String(d).padStart(2,'0'),w=new Date(dt+'T12:00:00').getDay();if(w!=4&&w!=5)continue;['m','l'].forEach(h=>{all++;if(booked(dt,h))bk++})}return all?bk/all:0})():0;
  if(pk&&ow>=0.9){const r10=Math.round(pk.rv*0.10);I.push({k:'تسعير',t:mLbl2(pk.ym)+' اتملى '+Math.round(ow*100)+'% في الخميس والجمعة، يعني الطلب أعلى من المتاح',a:'ارفع سعر ليالي الذروة في نفس الموسم السنة الجاية 10% وثبّت الخصم في الموسم على الحد',e:'+'+money(r10)+' على موسم زي ده',v:r10,q:'أرفع الأسعار امتى وبكام؟',refs:{m:pk.ym}})}}catch(_){}
 if(f.disc&&f.gross&&pc(f.disc,f.gross)>=3)I.push({k:'خصومات',t:'الخصومات '+money(f.disc)+' ('+pc(f.disc,f.gross)+'% من الأسعار) في '+f.A.map(r=>mLbl2(r.ym)).join(' و'),a:'أي خصم فوق الحد يعدّي عليك، وقلل الخصم في الأيام المطلوبة',e:'+'+money(Math.round(f.disc*.3))+' لو قلّت 30%',v:f.disc*.3,q:'مين أخد خصومات وكام؟',refs:{disc:1}});
 try{const cash=Math.round(trzTotal()),sd=supDues().reduce((a,x)=>a+x.v,0),st=staffAll().reduce((a,x)=>a+Math.max(0,x.leftEnd),0),ob=sd+st;if(ob>cash*0.5)I.push({k:'سيولة',t:'عليك للموردين '+money(sd)+' ومرتبات لآخر الشهر '+money(st)+'، والكاش في كل الخزن '+money(cash),a:'رتّب دفع الموردين على مواعيد التحصيل، وما تدفعش مقدّم لحد ما المتأخرين يسددوا',e:'تأمين '+money(ob),v:Math.max(0,ob-cash*0.5),q:'الكاش يكفي التزاماتي؟',refs:{r:'treasury'}})}catch(_){}
 if(f.rev){const sr=pc(f.A.reduce((a,r)=>a+r.sal,0),f.rev);if(sr>20)I.push({k:'مرتبات',t:'المرتبات '+sr+'% من الإيراد',a:'خلّي جزء من المرتب مرتبط بعدد الأفراح',e:'كل 5% أقل = '+money(Math.round(f.rev/Math.max(1,f.A.length)*.05))+' في الشهر',v:f.rev/Math.max(1,f.A.length)*.05,q:'المرتبات كتير؟',refs:{r:'employees'}})}
 try{const day=B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&b.per=='d').length,eve=B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&b.per!='d').length;if(eve>5&&day<eve*.15){const each=Math.round(((nm+nl)/2)*.4);I.push({k:'منتج جديد',t:'الفترة النهاري شبه فاضية ('+day+' نهاري مقابل '+eve+' مسائي)',a:'باقة نهاري للخطوبة وكتب الكتاب وأعياد الميلاد بسعر أقل',e:'كل حفلة نهاري ≈ +'+money(each),v:each*4,q:'أعمل باقة نهاري إزاي وبكام؟',refs:{}})}}catch(_){}
 if(f.A.filter(r=>r.kind=='act').length>=2){const cur=f.A[f.A.length-1],prev=f.A.filter(r=>r.kind=='act').slice(-3),cc=gxCats(cur.ym);Object.keys(cc).forEach(k=>{const av=prev.reduce((a,r)=>a+(gxCats(r.ym)[k]||0),0)/prev.length,v=cc[k];if(av>500&&v>av*1.3)I.push({k:'مصاريف',t:'«'+k+'» '+mLbl2(cur.ym)+' '+money(Math.round(v))+'، أعلى من متوسطه '+money(Math.round(av)),a:'راجع حركات البند ده ومين صرفها',e:'توفير حتى '+money(Math.round(v-av)),v:v-av,q:'مصاريف '+k,refs:{r:'expenses'}})})}
 return I.sort((a,c)=>(c.v||0)-(a.v||0))}
function advice(f){return insights().slice(0,6).map(x=>x.t+'. '+x.a+' ('+x.e+').')}
function plan(){const f=feas(),T=today(),nx=ymAdd(T.slice(0,7),1),bk=B.filter(b=>b&&b.st!='ملغي'&&String(b.date||'').slice(0,7)==nx),rs=bk.reduce((a,b)=>a+rest(b),0),avg=f.A.length?f.nW/f.A.length:0,tgt=Math.max(f.be,Math.ceil(avg));
 return {nx,have:bk.length,tgt,need:Math.max(0,tgt-bk.length),rs,acts:insights().slice(0,3).map(x=>x.a)}}
function occ(days,h){const T=today();let all=0,bk=0;for(let i=0;i<=days;i++){const d=addD(T,i),w=new Date(d+'T12:00:00').getDay();if(w!=4&&w!=5)continue;['m','l'].filter(x=>!h||x==h).forEach(x=>{all++;if(booked(d,x))bk++})}return all?bk/all:0}

/* ---------- who / which booking ---------- */
function findEmp(t){const E=_emp().filter(e=>e&&e.n);let best=null;E.forEach(e=>{N(e.n).split(/\s+/).filter(w=>w.length>2&&!/^(الاستاذه|استاذه|مدام|ام)$/.test(w)).forEach(w=>{if(t.includes(w)&&(!best||w.length>best.w))best={e,w:w.length}})});return best?best.e:null}
function findBk(q){const L=findBks(q);return L.length==1?L[0]:null}
const amt=q=>{const m=AD(q).replace(/,/g,'').match(/\d+(?:\.\d+)?/);return m?+m[0]:0};
/* ---------- changes (open the system's own window; owner presses Save) ---------- */
function change(q){const t=N(q);if(!/سجل|ضيف|اعمل|عدل|غير|اصرف|صرفت/.test(t))return null;if(!/سجل|ضيف/.test(t)&&(/كام|ايه|اد ايه|قد ايه|مين|فين|امتي|ازاي/.test(t)||/[?؟]/.test(q)))return null;const a=amt(q);
 if(/مصروف|صرفت|اصرف/.test(t))return {k:'exp',a,desc:String(q).replace(/[\d٠-٩.,]+/g,'').replace(/سجل|ضيف|اعمل|مصروف|جنيه|ج\b/g,'').trim().slice(0,60),txt:'مصروف عام '+(a?money(a):'(من غير مبلغ)')};
 if(/ايراد/.test(t))return {k:'oth',a,txt:'إيراد آخر '+(a?money(a):'(من غير مبلغ)')};
 const b=findBk(q);
 if(/دفعه|دفع|عربون|قسط/.test(t)){if(!b)return {k:'none',txt:'مش لاقي الحجز — قول رقمه زي MC-0100'};return {k:'pay',b,a,txt:'دفعة '+(a?money(a):'')+' على حجز '+(b.no||'')+' – '+(b.gn||'')+' · '+HALLS[b.hall||'m'].n+' · '+dmy(b.date)+' (المتبقي دلوقتي '+money(rest(b))+')'}}
 if(/عدل|غير/.test(t)){if(!b)return {k:'none',txt:'مش لاقي الحجز — قول رقمه زي MC-0100'};return {k:'edit',b,txt:'تعديل حجز '+(b.no||'')+' – '+(b.gn||'')+' · '+HALLS[b.hall||'m'].n+' · '+dmy(b.date)}}
 return null}
function fill(sel,vals){let n=0;const iv=setInterval(()=>{const f=document.querySelector(sel);if(f||++n>20){clearInterval(iv);if(!f)return;Object.keys(vals).forEach(k=>{const el=f.elements[k];if(el&&vals[k]!==''&&vals[k]!=null){el.value=vals[k];el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}})}},100)}
function doChange(c){if(!c||!own())return;BR.open=false;paint();
 try{if(c.k=='exp'){expModal(null);fill('#expf',{a:c.a||'',i:c.desc||''})}else if(c.k=='oth'){othModal(null,'oth');fill('#othf',{a:c.a||''})}else if(c.k=='pay'){payModal(c.b.id);fill('#payf',{amount:c.a||''})}else if(c.k=='edit'){startWiz({},c.b.id)}
  lg('🧠 العقل فتح للمالك: '+c.txt,(c.b&&c.b.no)||'');toast('راجع البيانات في الشباك ودوس «حفظ» — مفيش حاجة اتحفظت لسه')}catch(e){toast('مقدرتش أفتح الشباك ده — افتحه من مكانه',true)}}
/* ---------- understanding: each topic scores the question; the best one answers ---------- */
const MONEYW=/فلوس|مرتب|مرتبات|قبض|تقبض|تاخد|هتاخد|ليه كام|ليها كام|ليهم|مستحق|مستحقات|سلفه|سلف|يوميه|يوميات|حساب|عليها|عليه|باقي ليه|باقي ليها|اخر الشهر/;
function route(q){const t=N(q),e=findEmp(t),bl=findBks(q),b=bl.length==1?bl[0]:null,s={};
 const sw=/موظف|الموظفين|مرتبات|المرتبات|العمال/.test(t);s.staff=(e?2:0)+(MONEYW.test(t)?((e||sw)?3:1):0)+(sw?2:0)+(e&&/كام|قد ايه|باقي ل/.test(t)?2:0);
 s.att=(/حضور|انصراف|حضر|حضرت|جت|جات|مشيت|روحت|ميعاد|مواعيد|اتاخرت|وصلت/.test(t)?4:0)+(e?1:0);
 s.home=(/البيت|بيت|صيدل|اكسجين|علاج|دوا/.test(t)?5:0);
 s.free=(/فاضي|فاضيه|متاح|ينفع نحجز|في ايام/.test(t)?5:0);
 s.up=(/الجاي|الجايه|الافراح|فرح|اسبوع|بكره|النهارده|الليله/.test(t)?3:0);
 s.bal=(/باقي|متبقي|عليهم|لسه مدفعش|متاخر|ديون|العملا|العرسان/.test(t)?3:0)+(/مبدئي/.test(t)?3:0)+(e?-3:0);
 const APW=/مستني|مستنيه|موافق|موافقتي|موفقت|وافقت|اوافق/.test(t);s.pend=(/طلب|طلبات|خصم/.test(t)?3:0)+(APW?5:0);
 const OUTW=/اتصرف|صرفنا|صرفت|مصروف|مصاريف|مصروفات|المنصرف|منصرف|طلع|خرج|دفعنا/,INW=/وارد|الوارد|دخل|دخلت|ايراد|ايرادات|اتحصل|حصلنا|محصل|المحصل|قبضنا|كسبنا|دخلنا|اتدفع لنا|دفعات/,SAFEW=/الخزنه|خزنه|الخزن|حركه|كشف/;
 s.money=(OUTW.test(t)?5:0)+(INW.test(t)?5:0)+(SAFEW.test(t)?5:0);s.money=s.money?Math.min(s.money,6)+(/النهارده|امبارح|الشهر|الاسبوع|السنه|يوم/.test(t)?1:0):0;
 const sp=findSup(t);s.sup=(/مورد|موردين|الموردين|المصور|الدي جي|بوفيه|فراشه/.test(t)?5:0)+(sp&&!b?4:0);
 s.bk=(b?8:0)+(bl.length>1?7:0);
 s.health=(/جهاز|اجهزه|طابع|طباع|عطل|النت|واقع/.test(t)?4:0);
 s.edits=(/اتعدل|عدلت|عدلو|عدل ايه|عدلت ايه|التعديلات|تعديلات|اتغير|غيرت|غيرو|مين عدل|مين غير|القديم|الجديد|لعبت|لعب/.test(t)?6:0)-(APW?3:0);
 s.wrong=(/غلط|اخطاء|خطا|مشاكل|مشكله|افحص الحسابات|فحص|ناقص|مش مظبوط|مش مضبوط/.test(t)?5:0)+(/الطابعه|النت|جهاز/.test(t)?-3:0);
 s.mkt=(/منافس|المنافسين|القاعات|اسعار|سوق|بدرشين|مريوطي/.test(t)?5:0);
 s.feas=(/جدوي|مكسب|خسار|ربح|الربح|كسبان|خسران|ارباح|بصرف ايه كتير|اقلل|اوفر|توفير|استراتيج|خطه|المفروض اعمل|نصيحه|انصحني|تحليل|حلل|التعادل/.test(t)?7:0);
 s.dcost=(/تكلفه اليوم|التكلفه|تكلفه|بيكلف|بتكلف|بيتكلف/.test(t)?6:0);
 s.renov=(/تجديد|تجديدات|ترميم|صيانه سنويه/.test(t)?7:0);
 let k='help',v=2;Object.keys(s).forEach(x=>{if(s[x]>v){v=s[x];k=x}});return {k,t,e,b,bl,sp}}
const ob=b=>'<button type="button" class="bz-mini" data-brop="'+esc(b.id)+'">افتح</button>';
const line=b=>esc((b.no||'')+' – '+(b.gn||'')+' · '+HALLS[b.hall||'m'].n+' · '+dmy(b.date));
function ideas(av){const o=[];if(HALLS.m.p>av*1.15)o.push('مراسي أعلى من متوسط المنافسين بأكتر من 15%: ممكن باقة نهاري أو أيام وسط الأسبوع بسعر أقل');if(HALLS.l.p<av*0.85)o.push('لامور أرخص من المتوسط: ممكن ترفعها شوية في المواسم');if(!o.length)o.push('أسعارك قريبة من متوسط المنافسين');return 'أفكار: '+o.join('، ')}
function answer(q){const c=BRAIN_CHANGES?change(q):null;
 if(c){if(c.k=='none')return {html:esc(c.txt),say:c.txt};BR.pend.push(c);const ix=BR.pend.length-1,say=c.txt+'. دوس «افتح الشباك متعبي»، وراجعه ودوس حفظ منه. أنا مش بحفظ حاجة لوحدي.';
  return {html:'<b>التغيير المطلوب:</b> '+esc(c.txt)+'<br><span class="bz-sub">هيتفتح شباك السيستم نفسه متعبي، وانت اللي تراجع وتدوس «حفظ».</span><br><button type="button" class="bz-btn" data-brgo="'+ix+'">افتح الشباك متعبي</button>',say}}
 const r=route(q),h=hallOf(r.t);let html='',say='',later=null;
 if(r.k=='staff'){const L=r.e?[staff(r.e)]:staffAll();if(!L.length){say='مفيش موظفين متسجلين';html=esc(say)}else{
   say=L.map(x=>x.n+': '+(x.t=='m'?'مرتبها '+money(x.end):'يوميتها لحد النهارده '+money(x.due)+' ولآخر الشهر '+money(x.end))+'، اتصرف لها '+money(x.paid)+'، والباقي لآخر الشهر '+money(Math.max(0,x.leftEnd))+(x.loan>0?'، وعليها سلفة '+money(x.loan):'')).join('. ');
   html=L.map(x=>'<div class="bz-row"><b>'+esc(x.n)+'</b><span>المستحق لحد النهارده '+esc(money(x.due))+'</span><span>آخر الشهر '+esc(money(x.end))+'</span><span>اتصرف '+esc(money(x.paid))+'</span><span class="bz-gold">الباقي '+esc(money(Math.max(0,x.leftEnd)))+'</span>'+(x.loan>0?'<span>سلفة '+esc(money(x.loan))+'</span>':'')+'</div>').join('')}}
 else if(r.k=='att'){const L=attToday().filter(a=>!r.e||N(a.n).includes(N(r.e.n).split(' ')[0]));say=L.length?L.map(attTxt).join('. '):'مفيش حضور متسجل النهارده لسه';html=L.length?L.map(a=>esc(attTxt(a))).join('<br>'):esc(say)}
 else if(r.k=='home'){const x=homeRep();say='مصاريف البيت: النهارده '+money(x.day)+'، الأسبوع ده '+money(x.week)+'، الشهر ده '+money(x.month)+'، السنة دي '+money(x.year);html=esc(say)+(x.rows.length?'<br><b>آخر المصاريف:</b><br>'+x.rows.map(esc).join('<br>'):'<br>'+esc('لسه مفيش مصاريف متسجلة على بند «البيت».'))}
 else if(r.k=='free'){const L=freeDays(60,h);say=L.length?'فيه '+L.length+' ليلة خميس وجمعة فاضية في الشهرين الجايين'+(h?' في '+HALLS[h].n:''):'مفيش ليالي خميس وجمعة فاضية في الشهرين الجايين';html=esc(say)+'<br>'+L.slice(0,12).map(x=>esc(wdOf(x.d)+' '+dmy(x.d)+' · '+HALLS[x.h].n)).join('<br>')}
 else if(r.k=='up'){const days=/اسبوع/.test(r.t)?7:/بكره|النهارده|الليله/.test(r.t)?1:14,L=upcoming(days,h);say=L.length?L.length+' فرح في '+(days==1?'النهارده وبكره':days+' يوم')+' الجايين':'مفيش أفراح في الفترة دي';html=esc(say)+'<br>'+L.map(b=>line(b)+' · '+esc(b.st||'')+' '+ob(b)).join('<br>')}
 else if(r.k=='bal'){const L=balances(),s=L.reduce((a,b)=>a+rest(b),0);say=L.length+' حجز مبدئي باقي عليهم '+money(s);html=esc(say)+'<br>'+L.slice(0,15).map(b=>line(b)+' · باقي '+esc(money(rest(b)))+' '+ob(b)).join('<br>')}
 else if(r.k=='pend'){const L=pending();say=L.length?'فيه '+L.length+' حاجة مستنية قرارك':'مفيش حاجة مستنية قرارك';html=esc(say)+'<br>'+L.map(x=>esc(x.t)+' · '+line(x.b)+' '+ob(x.b)).join('<br>')}
 else if(r.k=='money'){const p=period(q),x=moneyRep(p.f,p.t),wantIn=/وارد|دخل|ايراد|اتحصل|حصلنا|محصل|قبضنا|كسبنا|دفعات/.test(r.t),wantOut=/اتصرف|صرف|مصروف|مصاريف|منصرف|طلع|خرج|دفعنا/.test(r.t),both=(wantIn==wantOut);
  const sIn=p.lb+' دخل '+money(x.inT)+(x.inT?' ('+byTxt(x.inBy)+')':''),sOut=p.lb+' اتصرف '+money(x.outT)+(x.outT?' ('+byTxt(x.outBy)+')':'');
  say=(both?sIn+'. و'+sOut.replace(p.lb+' ',''):wantIn?sIn:sOut)+'.';
  const safeTxt=x.safes.length?'الأرصدة بنهاية '+(p.f==p.t?'اليوم':'الفترة')+': '+x.safes.map(z=>z.n+' '+money(z.v)).join('، '):'';
  if(/الخزنه|خزنه|رصيد/.test(r.t)&&safeTxt)say+=' '+safeTxt+'.';
  const blk=(tt,L,inn)=>'<div class="bz-row"><b>'+tt+'</b></div>'+(L.length?L.slice(0,25).map(z=>'<div class="bz-sub" style="padding:2px 0">'+esc(mvRow(z,inn))+'</div>').join('')+(L.length>25?'<div class="bz-sub">و'+(L.length-25)+' حركة كمان</div>':''):'<div class="bz-sub">مفيش</div>');
  html=esc(say)+((both||wantIn)?blk('الوارد · '+esc(money(x.inT)),x.ins,1):'')+((both||wantOut)?blk('المنصرف · '+esc(money(x.outT)),x.outs,0):'')+(safeTxt?'<div class="bz-sub" style="margin-top:6px">'+esc(safeTxt)+'</div>':'')}
 else if(r.k=='sup'&&r.sp){const x=supDetail(r.sp);say=x.n+(x.v>0?' ليه '+money(x.v):x.v<0?' عليه '+money(-x.v)+' (اتدفعله زيادة)':' مالوش حاجة دلوقتي');html='<div class="bz-row"><b>'+esc(x.n)+'</b><span class="bz-gold">'+esc(x.v>=0?'ليه '+money(x.v):'عليه '+money(-x.v))+'</span></div><div class="bz-sub">'+(x.L.length?x.L.map(esc).join('<br>'):'مفيش حركات')+'</div>'}
 else if(r.k=='sup'){const L=supDues(),s=L.reduce((a,x)=>a+x.v,0);say=L.length?'الموردين ليهم '+money(s)+' عند '+L.length+' مورد':'مفيش فلوس مستحقة للموردين دلوقتي';html=esc(say)+'<br>'+L.slice(0,12).map(x=>esc(x.n+' · '+money(x.v))).join('<br>')}
 else if(r.k=='bk'&&!r.b){const L=r.bl.slice(0,12);say='لقيت '+r.bl.length+' حجز. قولّي رقم الحجز اللي تقصده.';html=esc(say)+'<br>'+L.map(b=>line(b)+' · '+esc(b.st||'')+' · باقي '+esc(money(rest(b)))+' '+ob(b)).join('<br>')}
 else if(r.k=='bk'){const b=r.b,D=bkDetail(b);say='حجز '+(b.no||'')+' – '+(b.gn||'')+': '+HALLS[b.hall||'m'].n+' يوم '+dmy(b.date)+'، الإجمالي '+money(Math.round(total(b)))+'، المدفوع '+money(Math.round(paid(b)))+'، الباقي '+money(rest(b))+'، والحالة '+(b.st||'')+(pendOwn(b)?'، والعقد مستني موافقتك':'');
  html='<div class="bz-row"><b>'+esc((b.no||'')+' – '+(b.gn||''))+'</b>'+ob(b)+'</div>'+D.R.map(x=>'<div class="bz-row"><span class="bz-sub">'+esc(x[0])+'</span><span'+(x[0]=='الباقي'?' class="bz-gold"':'')+'>'+esc(x[1])+'</span></div>').join('')
   +(D.ext.length?'<div class="bz-row"><b>الإضافات</b></div><div class="bz-sub">'+D.ext.map(esc).join('<br>')+'</div>':'')
   +(D.sup.length?'<div class="bz-row"><b>الموردين</b></div><div class="bz-sub">'+D.sup.map(esc).join('<br>')+'</div>':'')
   +'<div class="bz-row"><b>الدفعات</b></div><div class="bz-sub">'+(D.pl.length?D.pl.map(esc).join('<br>'):'مفيش دفعات')+'</div>'
   +(D.notes?'<div class="bz-row"><b>ملاحظات</b></div><div class="bz-sub">'+esc(D.notes)+'</div>':'')}
 else if(r.k=='wrong'){const L=wrongs(),e=L.filter(x=>x.lv=='err').length,P0=pending();say=(L.length?'فيه '+e+' خطأ لازم يتصلّح و'+(L.length-e)+' تنبيه':'مفيش أخطاء في الحسابات')+(P0.length?'، و'+P0.length+' حاجة مستنية موافقتك':'');
  html=esc(say)+L.slice(0,15).map(x=>'<div class="bz-row"><span class="'+(x.lv=='err'?'bz-bad':'bz-gold')+'">'+(x.lv=='err'?'خطأ':'تنبيه')+'</span><span>'+esc(x.t)+'</span></div><div class="bz-sub">'+esc(x.d||'')+(x.fix?' · ✎ '+esc(x.fix):'')+'</div>').join('')+(L.length>15?'<div class="bz-sub">والباقي في «فحص الحسابات»</div>':'')+(P0.length?'<div class="bz-row"><b>مستني موافقتك</b></div>'+P0.map(x=>'<div class="bz-sub">'+esc(x.t)+' · '+line(x.b)+' '+ob(x.b)+'</div>').join(''):'')}
 else if(r.k=='edits'){const p=period(q);say='بجيب تعديلات الموظفين '+p.lb+'…';html=esc(say);
  later=editsRep(p.f,p.t).then(x=>{if(x.err)return {html:esc(x.err),say:x.err};if(!x.L.length){const s0='مفيش تعديلات من الموظفين '+p.lb;return {html:esc(s0),say:s0}}
   const s1=x.L.length+' تعديل من الموظفين '+p.lb+'. آخر واحد: '+x.L[0].un+' عدّل '+x.L[0].what+(x.L[0].ch[0]?'، '+x.L[0].ch[0]:'');
   return {say:s1,html:esc(x.L.length+' تعديل من الموظفين '+p.lb)+x.L.slice(0,30).map(e=>'<div class="bz-row"><span class="bz-sub">'+esc(tHM(e.t)+' · '+dmy(new Date(e.t).toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'})))+'</span><b>'+esc(e.un)+'</b><span>'+esc(e.what)+'</span>'+(e.b?ob(e.b):'')+'</div><div class="bz-sub">'+e.ch.map(esc).join('<br>')+(e.more?'<br>…وتغييرات تانية':'')+'</div>').join('')}})}
 else if(r.k=='feas'){const f=feas(),A=advice(f);say='آخر '+f.A.length+' شهور: الإيراد '+money(f.rev)+'، المصاريف '+money(f.rev-f.net)+'، والصافي '+money(f.net)+' (هامش '+f.margin+'%). '+(A[0]||'');
  html='<div class="bz-row"><b>المكسب والخسارة · آخر '+f.A.length+' شهور</b></div>'+[['إيراد الأفراح والإيرادات التانية',f.rev],['تكاليف الأفراح المباشرة',-f.dd],['المصاريف الثابتة (مرتبات، عامة، كهربا، بنود شهرية)',-f.over],['الصافي',f.net]].map(x=>'<div class="bz-row"><span>'+esc(x[0])+'</span><span class="'+(x[1]<0?'bz-bad':'bz-gold')+'">'+esc(money(x[1]))+'</span></div>').join('')
   +'<div class="bz-row"><span>عدد الأفراح</span><span>'+f.nW+'</span></div><div class="bz-row"><span>صافي الفرح الواحد قبل الثابت</span><span>'+esc(money(f.perW))+'</span></div><div class="bz-row"><span>المصاريف الثابتة في الشهر</span><span>'+esc(money(f.overM))+'</span></div><div class="bz-row"><span>نقطة التعادل</span><span>'+f.be+' فرح في الشهر</span></div>'
   +'<div class="bz-row"><b>بتصرف على إيه أكتر</b></div>'+f.top.map(x=>'<div class="bz-sub">'+esc(x.k+' · '+money(x.v)+' · '+x.pc+'%')+'</div>').join('')
   +'<div class="bz-row"><b>بالشهر</b></div>'+f.M.map(r=>'<div class="bz-sub">'+esc(r.ym+' · '+r.n+' فرح · إيراد '+money(Math.round(r.rev))+' · صافي '+money(Math.round(r.net)))+'</div>').join('')
   +(()=>{try{const I=insights();return I.length?'<div class="bz-row"><b>التحليل</b></div>'+I.map(x=>'<div class="bz-sub">• '+esc(x.t)+' ← '+esc(x.a)+' ('+esc(x.e)+')</div>').join(''):''}catch(_){return ''}})()+'<div class="bz-row"><b>اقتراحاتي</b></div>'+(A.length?A.map(x=>'<div class="bz-sub">• '+esc(x)+'</div>').join(''):'<div class="bz-sub">محتاج بيانات أكتر</div>')+'<div class="bz-sub" style="margin-top:6px">الأرقام من نفس حسابات «فحص الحسابات». المرتبات محسوبة بمرتبات الموظفين الحالية.</div>'}
 else if(r.k=='dcost'){const d=dateIn(q)||(/امبارح/.test(r.t)?addD(today(),-1):/بكره/.test(r.t)?addD(today(),1):today()),x=dayCost(d);if(!x){say='مقدرتش أحسب التكلفة دلوقتي';html=esc(say)}else{
  say='تكلفة يوم '+dmy(d)+': '+money(x.tot)+'. منها نصيب اليوم من المصاريف الثابتة '+money(x.per)+(x.wd.length?' وتكاليف '+x.wd.length+' فرح '+money(x.dir):'، ومفيش فرح اليوم ده')+'.';
  html=esc(say)+[['مرتبات (نصيب اليوم)',x.sal],['بنود شهرية ثابتة',x.fx],['كهربا (متوسط اليوم)',x.el],['مصروفات عامة (متوسط اليوم)',x.gx],['تكاليف الأفراح المباشرة',x.dir],['مصروفات اتسجلت اليوم ده فعلًا',x.ex]].map(z=>'<div class="bz-row"><span>'+esc(z[0])+'</span><span>'+esc(money(z[1]))+'</span></div>').join('')+x.wd.map(b=>'<div class="bz-sub">'+line(b)+' '+ob(b)+'</div>').join('')}}
 else if(r.k=='renov'){const x=renov();say='لحد '+dmy(x.jan)+' (التجديدات): معاك في الخزن '+money(x.cash)+'، وجاي من الحجوزات قبلها '+money(x.coll)+'. بعد المصاريف الثابتة لحد يومها ('+money(x.need)+') وفلوس الموردين ('+money(x.sup)+')، المتاح للتجديدات حوالي '+money(Math.max(0,x.free))+'.';
  html=esc(say)+'<div class="bz-sub" style="margin-top:6px">ده تقدير: المصاريف الثابتة محسوبة بمتوسط آخر شهور، والحجوزات بالمتبقي عليها دلوقتي. قولّي ميزانية التجديدات اللي في دماغك وأقولك ينفع ولا لأ.</div>'}
 else if(r.k=='health'){if(typeof prnHealth=='function'&&/طابع|طباع/.test(r.t)&&/افحص|شوف|جرب|صحي/.test(r.t)){Promise.resolve(prnHealth(true)).catch(()=>{});say='بفحص الطابعة وبصحّيها دلوقتي'}else say=health().map(x=>x.t).join('، ');html=esc(say)}
 else if(r.k=='mkt'){const M=Array.isArray(CFG.mkh)?CFG.mkh:[];if(!M.length){say='لسه مفيش قاعات منافسة متسجلة. أغلب القاعات في البدرشين وطريق المريوطية مش بتنشر أسعارها، فسجّل اللي تعرفه من «ضيف قاعة منافسة».';html=esc(say)}
  else{const pr=M.filter(x=>+x.p>0),av=pr.length?Math.round(pr.reduce((a,x)=>a+(+x.p),0)/pr.length):0;say=M.length+' قاعة منافسة متسجلة'+(av?'، ومتوسط أسعارهم '+money(av):'');html=esc(say)+'<br>'+M.map(x=>esc(x.n+' · '+(x.a||'')+' · '+(+x.p?money(+x.p):'مفيش سعر معروف')+(x.s?' · المصدر: '+x.s:'')+(x.d?' · '+dmy(x.d):''))).join('<br>')+(av?'<br>'+esc(ideas(av)):'')}}
 else{say='اسألني عن: فلوس أي موظفة آخر الشهر، الأيام الفاضية، الأفراح الجاية، الفلوس الباقية على المبدئي، أي حجز برقمه أو باسم العريس أو بيومه، أي مورد بالاسم، المكسب والخسارة ودراسة الجدوى، تكلفة أي يوم، ميزانية التجديدات، تعديلات الموظفين (القديم والجديد)، فيه حاجة غلط، الوارد والمنصرف النهارده أو امبارح أو أي يوم أو الشهر، الخزنة فيها كام، اللي مستني موافقتك، مصاريف البيت، الموردين، الحضور، الأجهزة، أو المنافسين.';html=esc(say)}
 return {html,say,k:r.k,later}}
function hallMonths(){const cur=today().slice(0,7),out=[];for(let i=-5;i<=6;i++){const ym=ymAdd(cur,i),r={ym,m:{rev:0,col:0,n:0},l:{rev:0,col:0,n:0}};
 B.forEach(b=>{if(!b||b.st=='ملغي'||String(b.date||'').slice(0,7)!=ym)return;const h=(b.hall||'m')=='l'?'l':'m',t=Math.round(total(b)),p=Math.min(t,Math.round(paid(b)));r[h].rev+=t;r[h].col+=p;r[h].n++});out.push(r)}return out}
function occMonths(){const cur=today().slice(0,7),T=today(),out=[];for(let i=0;i<6;i++){const ym=ymAdd(cur,i),o={ym};['m','l'].forEach(h=>{let all=0,bk=0;for(let d=1;d<=dim(ym);d++){const dt=ym+'-'+String(d).padStart(2,'0');if(dt<T)continue;const w=new Date(dt+'T12:00:00').getDay();if(w!=4&&w!=5)continue;all++;if(booked(dt,h))bk++}o[h]=all?bk/all:0});out.push(o)}return out}
function safesSeries(){const T=today(),D=[-28,-21,-14,-7,0].map(n=>addD(T,n));let L=[];try{L=CH.map(c=>({c,n:MT(c),v:D.map(d=>Math.round(chBal(c,d)))}))}catch(_){}return {D,L}}
function wedEcon(){const f=feas();if(!f.nW)return null;return {rev:Math.round(f.rev/f.nW),dir:Math.round(f.dd/f.nW),fix:Math.round(f.over/f.nW),net:Math.round(f.net/f.nW),n:f.nW,mo:f.A.length}}
function dueSoon(){const T=today(),E=addD(T,30);return B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&b.date<=E&&rest(b)>0).sort((a,c)=>a.date.localeCompare(c.date))}
function overdue(){const T=today();return B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&rest(b)>0&&dueOf(b)<T)}
const MKD=[['Marassi Venue (مراسي)','مراسي','البدرشين',29.8603237,31.2772927,4.3,303,[14,22],1],['قاعة ڤيينا','ڤيينا','البدرشين',29.87872,31.2748967,4.5,66,null],['Rivera Venue','ريفيرا','البدرشين',29.856647,31.2807,4.1,283,[17,24]],['قاعة الماسة','الماسة','البدرشين',29.8526786,31.2820495,4.0,298,[0,24]],['قاعة القصر','القصر','العزيزية',29.8848349,31.2415477,4.2,521,[14,24]],['Saqqara Royal Palace','سقارة رويال','العزيزية',29.8694264,31.2449146,4.1,150,[15,24]],['فيلا العزيزية للأفراح','فيلا العزيزية','شبرامنت',29.922994,31.2009824,4.0,440,[0,24]],['ضي القمر','ضي القمر','المريوطية',29.9569293,31.1778018,4.1,358,[10,22]],['قاعة الفيروز','الفيروز','المريوطية',29.9557437,31.1779291,4.0,883,[0,24]],['Amira Valley','أميرة فالي','المريوطية',29.9652772,31.1763457,4.1,737,[13,23]],['New Land Resort','نيو لاند','المريوطية',29.9617875,31.1770214,4.2,939,null],['قاعة الماريوت','الماريوت','المريوطية',30.0025786,31.1378156,4.1,103,[0,24]]];
function nearHalls(){const hr=+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',hourCycle:'h23'}).format(new Date()),C=[MKD[0][3],MKD[0][4]];
 return MKD.map(r=>{const dx=(r[4]-C[1])*96.4,dy=(r[3]-C[0])*111.2,d=Math.hypot(dx,dy),open=r[7]?hr>=r[7][0]&&hr<r[7][1]:null,me=!!r[8];
  const k=d?Math.sqrt(Math.min(d,22)/22)*46/d:0;/* square-root scale: close halls spread out, far ones still inside */return {n:r[0],s:r[1],a:r[2],r:r[5],c:r[6],d,x:50+dx*k,y:50-dy*k,me,open,col:me?'#E9C46A':open?'#2EF2FF':'#6b7f86',st:me?'إحنا':open===null?'مواعيدها مش منشورة':open?'مفتوحة دلوقتي':'مقفولة دلوقتي'}}).sort((a,b)=>a.d-b.d)}
/* ---------- every number has a source: «drills» (the rows behind a number + the screen it comes from) ---------- */
const DR={};let DRN=0;
function dr(t,rows,r,note){const id='d'+(++DRN);DR[id]={t,rows:rows||[],r:r||'',note:note||''};if(DRN>4000){/* keep memory small */Object.keys(DR).slice(0,2000).forEach(k=>delete DR[k])}return id}
const bRow=(b,v,x)=>({l:(b.no||'')+' · '+(String(b.gn||'').split(' ')[0])+' · '+HALLS[b.hall||'m'].n+' · '+wdOf(b.date)+' '+dmy(b.date)+(x?' · '+x:''),v,b:b.id});
const RT={treasury:'خزنة المكتب',audit:'فحص الحسابات',expenses:'المصاريف',suppliers:'الموردين',employees:'الموظفين',bookings:'الحجوزات',tasks:'المهام',dayrep:'تقرير يوم',calendar:'التقويم',payments:'المدفوعات',homesafe:'خزنة البيت',devices:'الأجهزة المفتوحة',preferences:'الإعدادات',reports:'التقارير'};
function drMonth(r){const rows=r.mb.slice().sort((a,c)=>String(a.date).localeCompare(String(c.date))).map(b=>{let c=0;try{c=dc(b)}catch(_){}return bRow(b,Math.round(total(b)-c),'إيراد '+ntM(Math.round(total(b)))+' − تكلفة '+ntM(Math.round(c)))});
 const gc=gxCats(r.ym);rows.push({h:1,l:'المصاريف الثابتة للشهر'},{l:'مرتبات شهرية',v:-r.sal},{l:'مصروفات عامة'+(r.est?' (محسوبة لآخر الشهر)':''),v:-r.gx},...Object.keys(gc).sort((a,c)=>gc[c]-gc[a]).map(k=>({l:'   '+k+(r.kind=='cur'?' (لحد النهارده)':''),v:-Math.round(gc[k]),sub:1})),{l:'كهربا'+(r.est?' (تقدير)':''),v:-r.el},{l:'بنود شهرية ثابتة',v:-(r.fx+r.smf)});
 if(r.oi)rows.push({l:'إيرادات تانية',v:r.oi});if(r.ck)rows.push({l:'محتجز من حجوزات ملغية',v:r.ck});rows.push({h:1,l:'الصافي',v:r.net});
 return dr('المكسب والخسارة · '+mLbl2(r.ym)+(r.kind=='fc'?' (توقع)':r.kind=='cur'?' (لحد آخر الشهر)':''),rows,'audit',(r.home?'مصاريف البيت ('+money(Math.round(r.home))+') مش داخلة في مكسب القاعات. ':'')+(r.est?'الكهربا والمصروفات العامة تقدير من الشهور اللي فاتت.':''))}
const drB=(t,L,f,r,note)=>dr(t,L.map(b=>bRow(b,f?f(b):rest(b))),r||'bookings',note);
const k_safes=L=>L.map(x=>({l:x.n,v:x.v}));
/* ---------- the knowledge pack: one place that computes every figure the brain shows or tells the AI, each with its drill ---------- */
let KC=null;
function sig(){let s=0;try{B.forEach(b=>{if(b)s+=(+paid(b)||0)+(+total(b)||0)})}catch(_){}return today()+'|'+B.length+'|'+Math.round(s)+'|'+_ex().length+'|'+_sup().length+'|'+_emp().length}
function KB(force){const g=sig();if(!force&&KC&&KC.g==g&&Date.now()-KC.at<90e3)return KC.k;const T=today(),F={},fx=(id,t,v,d,u)=>{F[id]={id,t,v:Math.round(+v||0),d,u:u==null?'ج':u}};
 const f=feas(),M=f.M,cur=M.find(r=>r.kind=='cur');
 M.forEach(r=>{const d=drMonth(r),p='m'+r.ym.replace('-','');fx(p+'rev','إيراد '+mLbl2(r.ym)+(r.kind=='fc'?' (محجوز)':''),r.rev,d);fx(p+'net','صافي '+mLbl2(r.ym)+(r.kind=='fc'?' (توقع)':r.kind=='cur'?' (متوقع لآخر الشهر)':''),r.net,d);fx(p+'n','أفراح '+mLbl2(r.ym),r.n,drB('أفراح '+mLbl2(r.ym),r.mb,b=>Math.round(total(b))),'');fx(p+'fix','مصاريف ثابتة '+mLbl2(r.ym),r.fixed,d);fx(p+'dd','تكاليف أفراح مباشرة '+mLbl2(r.ym),r.dd,d)});
 let safes=[];try{safes=CH.map(c=>({c,n:MT(c),v:Math.round(chBal(c))}))}catch(_){}const cash=safes.reduce((a,x)=>a+x.v,0),dS=dr('الفلوس في الخزن دلوقتي',safes.map(x=>({l:x.n,v:x.v})),'treasury');fx('cash','الكاش في كل الخزن',cash,dS);safes.forEach(x=>fx('safe_'+x.c,'خزنة '+x.n,x.v,dS));
 const od=overdue(),ds=dueSoon(),bl=balances(),allRest=B.filter(b=>b&&b.st!='ملغي'&&b.date>=T&&rest(b)>0);
 fx('overdue','متأخر عليهم (عدّى ميعاد السداد)',od.reduce((a,b)=>a+rest(b),0),drB('حجوزات عدّت ميعاد السداد',od));fx('overdueN','عدد الحجوزات المتأخرة',od.length,drB('حجوزات عدّت ميعاد السداد',od),'');
 fx('due30','باقي على أفراح الـ 30 يوم',ds.reduce((a,b)=>a+rest(b),0),drB('أفراح الـ 30 يوم الجايين والباقي عليها',ds));fx('recv','كل الباقي ليك عند العرسان',allRest.reduce((a,b)=>a+rest(b),0),drB('كل الحجوزات الجاية اللي عليها فلوس',allRest));
 fx('tent','باقي على الحجوزات المبدئي',bl.reduce((a,b)=>a+rest(b),0),drB('حجوزات مبدئي عليها فلوس',bl));
 const up7=upcoming(7),up30=upcoming(30);fx('up7','أفراح الأسبوع الجاي',up7.length,drB('أفراح الأسبوع الجاي',up7,b=>Math.round(total(b))),'');fx('up30','أفراح الـ 30 يوم',up30.length,drB('أفراح الـ 30 يوم الجايين',up30,b=>Math.round(total(b))),'');
 const sd=supDues();fx('sup','عليك للموردين',sd.reduce((a,x)=>a+x.v,0),dr('مستحقات الموردين',sd.map(x=>({l:x.n,v:x.v})),'suppliers'));
 const st=staffAll();fx('staffLeft','مرتبات ويوميات لسه هتتصرف لآخر الشهر',st.reduce((a,x)=>a+Math.max(0,x.leftEnd),0),dr('الموظفين: المستحق والمصروف',st.map(x=>({l:x.n+' · اتصرف '+ntM(x.paid)+' من '+ntM(x.end),v:Math.max(0,x.leftEnd)})),'employees'));
 const P0=pending();fx('pend','مستني قرارك',P0.length,dr('مستني قرارك',P0.map(x=>({l:x.t+' · '+(x.b.no||'')+' · '+String(x.b.gn||'').split(' ')[0],b:x.b.id})),'tasks'),'');
 const mr=moneyRep(T,T),mm=moneyRep(T.slice(0,8)+'01',T);
 fx('inToday','دخل النهارده',mr.inT,dr('اللي دخل النهارده',mr.ins.map(x=>({l:mvRow(x,1),v:+x.a||0})),'dayrep'));fx('outToday','اتصرف النهارده',mr.outT,dr('اللي اتصرف النهارده',mr.outs.map(x=>({l:mvRow(x,0),v:-(+x.a||0)})),'dayrep'));
 fx('inMonth','دخل الشهر ده (كاش)',mm.inT,dr('اللي دخل الشهر ده',mm.ins.slice(0,300).map(x=>({l:mvRow(x,1),v:+x.a||0})),'treasury'));fx('outMonth','اتصرف الشهر ده (كاش)',mm.outT,dr('اللي اتصرف الشهر ده',mm.outs.slice(0,300).map(x=>({l:mvRow(x,0),v:-(+x.a||0)})),'treasury'));
 const fr=freeDays(60),dF=dr('ليالي الخميس والجمعة الفاضية (60 يوم)',fr.map(x=>({l:wdOf(x.d)+' '+dmy(x.d)+' · '+HALLS[x.h].n})),'calendar');fx('free60','ليالي خميس وجمعة فاضية (60 يوم)',fr.length,dF,'');
 ['m','l'].forEach(h=>fx('occ_'+h,'إشغال الخميس والجمعة 60 يوم · '+HALLS[h].n,Math.round(occ(60,h)*100),dr('الفاضي في '+HALLS[h].n+' (60 يوم)',fr.filter(x=>x.h==h).map(x=>({l:wdOf(x.d)+' '+dmy(x.d)})),'calendar'),'%'));
 const dB=B.filter(b=>b&&b.st!='ملغي'&&+b.disc>0&&f.A.some(r=>String(b.date||'').slice(0,7)==r.ym));fx('disc','الخصومات (الشهور الحقيقية)',f.disc,drB('الحجوزات اللي أخدت خصم',dB,b=>-(+b.disc||0)));
 fx('margin','هامش الربح',f.margin,dr('هامش الربح = الصافي ÷ الإيراد',f.A.map(r=>({l:mLbl2(r.ym)+(r.kind=='cur'?' (لآخر الشهر)':'')+' · إيراد '+ntM(Math.round(r.rev))+' · صافي '+ntM(Math.round(r.net))+' · '+r.margin+'%'})),'audit'),'%');
 fx('perW','صافي الفرح قبل المصاريف الثابتة',f.perW,dr('صافي الفرح الواحد قبل الثابت',f.A.map(r=>({l:mLbl2(r.ym)+' · '+r.n+' فرح',v:r.n?Math.round((r.rev-r.dd)/r.n):0})),'audit'));
 fx('be','نقطة التعادل (أفراح في الشهر)',f.be,dr('نقطة التعادل',[{l:'المصاريف الثابتة في الشهر',v:f.overM},{l:'صافي الفرح قبل الثابت',v:f.perW},{l:'أقل عدد أفراح يغطي الثابت',v:f.be}],'audit'),'');
 const hr=homeRep();fx('homeM','مصاريف البيت الشهر ده',hr.month,dr('مصاريف البيت',hr.rows.map(x=>({l:x})),'expenses'));
 const W=wrongs();fx('issues','أخطاء وتنبيهات في الحسابات',W.length,dr('فحص الحسابات',W.slice(0,60).map(x=>({l:(x.lv=='err'?'خطأ: ':'تنبيه: ')+x.t+(x.d?' — '+x.d:'')})),'audit'),'');
 const I=insights();I.forEach(x=>{const r=x.refs||{};let d='';if(r.b)d=dr(x.t,r.b.map(id=>B.find(b=>b&&b.id==id)).filter(Boolean).map(b=>bRow(b,rest(b))),'bookings');else if(r.m){const mo=M.find(z=>z.ym==r.m);if(mo)d=drMonth(mo)}else if(r.fr!=null)d=r.fr=='l'?F.occ_l.d:dF;else if(r.disc)d=F.disc.d;else if(r.r=='treasury')d=dr(x.t,[{h:1,l:'الكاش'}].concat(k_safes(safes),[{h:1,l:'الالتزامات'}],sd.map(z=>({l:'مورد: '+z.n,v:-z.v})),st.filter(z=>z.leftEnd>0).map(z=>({l:'مرتب: '+z.n,v:-z.leftEnd}))),'treasury');else if(r.r=='employees')d=F.staffLeft.d;else if(r.r=='expenses'){const ym=today().slice(0,7);d=dr(x.t,_ex().filter(o=>o&&String(o.d||'').slice(0,7)==ym&&o.cat!='البيت').sort((p,q)=>(+q.a||0)-(+p.a||0)).slice(0,80).map(o=>({l:dmy(o.d)+' · '+(o.cat||'')+' · '+String(o.i||'').slice(0,40),v:-(+o.a||0)})),'expenses')}else if(r.r)d=dr(x.t,[],r.r);x.d=d});
 const k={T,f,M,cur,safes,cash,F,I,P0,st,sd,fr,up30,od};KC={g,at:Date.now(),k};return k}
/* ---------- the real thinking: Google Gemini (free key the owner pastes once). Sees the numbers above (no phone numbers, no IDs),
   answers anything, cites [[F:id]] / [[MC-0000]] so every number is clickable. Never saves: actions open the system's own window. ---------- */
const AI={k:'',m:'',ml:'',tts:'',st:'none',err:'',busy:false};
function mOrder(fast){const now=Date.now(),off=AI.off||{};if(AI.k&&!AI.altAsked){AI.altAsked=true;try{const c=JSON.parse(localStorage.getItem('mc2alt')||'null');if(c&&now-c.t<864e5)AI.alt=c.a;else aiModels(AI.k).then(r=>{AI.alt=r.alt||[];try{localStorage.setItem('mc2alt',JSON.stringify({t:Date.now(),a:AI.alt}))}catch(_){}}).catch(()=>{})}catch(_){}}
 const L=(fast||(AI.busy||0)>now?[AI.ml,AI.m]:[AI.m,AI.ml]).concat(AI.alt||[]);return [...new Set(L.filter(m=>m&&!((off[m]||0)>now)))]}
function mFail(m,e){AI.off=AI.off||{};const st=e&&e.status;if(st==429)AI.off[m]=Date.now()+3600e3;/* its free daily limit is used up */else if(st==503||(e&&e.name=='AbortError'))AI.off[m]=Date.now()+90e3;if(m==AI.m&&AI.ml&&(st==503||st==429||(e&&e.name=='AbortError')))AI.busy=Date.now()+600e3}
function aiLoad(){if(AI.k)return;try{const j=JSON.parse(localStorage.getItem('mc2brk')||'null');if(j&&j.k){AI.k=j.k;AI.m=j.m||'';AI.ml=j.ml||'';AI.tts=j.tts||''}}catch(_){}
 try{const v=(typeof SRV!='undefined'&&SRV['costs/brk'])||null;if(!AI.k&&v&&v.j){const j=JSON.parse(v.j);if(j&&j.k){AI.k=j.k;AI.m=j.m||'';AI.ml=j.ml||'';AI.tts=j.tts||'';localStorage.setItem('mc2brk',v.j)}}}catch(_){}
 if(!AI.k&&typeof db!='undefined'&&db&&!AI.fetching){AI.fetching=true;db.collection('costs').doc('brk').get().then(d=>{const x=d&&d.data&&d.data();if(x&&x.j){const j=JSON.parse(x.j);if(j&&j.k){AI.k=j.k;AI.m=j.m||'';AI.ml=j.ml||'';AI.tts=j.tts||'';AI.st='ready';try{localStorage.setItem('mc2brk',x.j)}catch(_){}repaint()}}}).catch(()=>{}).finally(()=>{AI.fetching=false})}
 AI.st=AI.k?(AI.st=='bad'?'bad':'ready'):'none'}
const GEM='https://generativelanguage.googleapis.com/v1beta/';
/* key check (fixed 22/12 after the owner's first try on iPhone failed silently): every failure is said in Arabic, the reason is noted
   in diag/brainkey (never the key), any pasted text around the key is cleaned, and a network block on the model list doesn't stop it. */
function keyClean(v){const s=String(v||'').replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g,'').trim(),m=s.match(/AIza[0-9A-Za-z_\-]{30,}/);return m?m[0]:s.replace(/\s+/g,'')}
function gErr(st,msg){const m=String(msg||'');if(/location is not supported|not available in your country|region/i.test(m))return 'جوجل مش بتقدّم النسخة المجانية في البلد اللي الجهاز متوصل منها';if(/API key not valid|API_KEY_INVALID|invalid api key/i.test(m)||st==400&&/key/i.test(m))return 'جوجل بتقول المفتاح مش صحيح — انسخه تاني كله من الصفحة والزقه';if(/has not been used|is disabled|SERVICE_DISABLED|PERMISSION_DENIED/i.test(m)||st==403)return 'المفتاح لسه مش مفعّل عند جوجل — استنى دقيقة وجرّب تاني';if(st==429)return 'جوجل بتقول حد الاستخدام المجاني خلص النهارده — جرّب بكره';return 'جوجل رجّعت مشكلة ('+st+'): '+m.slice(0,90)}
function keyDiag(step,st,msg){try{if(typeof db!='undefined'&&db)db.doc('diag/brainkey').set({t:new Date().toISOString(),step,st:st||0,msg:String(msg||'').replace(/AIza[0-9A-Za-z_\-]+/g,'[key]').slice(0,300),ua:navigator.userAgent.slice(0,140)}).catch(()=>{})}catch(_){}}
async function aiModels(k){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);let r;try{r=await fetch(GEM+'models?pageSize=200',{headers:{'x-goog-api-key':k},signal:ctl.signal})}finally{clearTimeout(tm)}
 if(!r.ok){let m='';try{const j=await r.json();m=(j.error||{}).message||''}catch(_){}const e=new Error(gErr(r.status,m));e.status=r.status;e.raw=m;throw e}
 const j=await r.json(),L=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>String(m.name||'').replace(/^models\//,''));
 const ok=n=>/flash/i.test(n)&&!/tts|image|audio|live|embed|vision|native|thinking-exp|computer|robotics/i.test(n),ver=n=>{const m=n.match(/(\d+(?:\.\d+)?)/);return m?+m[1]:0},pre=n=>/preview|exp/i.test(n)?1:0;
 const rank=a=>a.sort((x,y)=>pre(x)-pre(y)||ver(y)-ver(x)||x.length-y.length);
 const main=rank(L.filter(n=>ok(n)&&!/lite/i.test(n))),lite=rank(L.filter(n=>ok(n)&&/lite/i.test(n)));
 const al=L.find(n=>n=='gemini-flash-latest'),all=L.find(n=>n=='gemini-flash-lite-latest');
 const tts=rank(L.filter(n=>/tts/i.test(n)&&/flash/i.test(n)))[0]||'';
 const m0=al||main[0]||lite[0]||'',l0=all||lite[0]||main[1]||'';
 return {m:m0,ml:l0,tts,alt:lite.concat(main).filter(n=>n!=m0&&n!=l0&&!/preview|exp/i.test(n)).slice(0,3)}}
async function aiSaveKey(raw){const k=keyClean(raw);if(k.length<20||/\s/.test(k)){keyDiag('format',0,'len '+k.length);throw new Error('ده مش المفتاح كله — ارجع لصفحة جوجل ودوس زرار النسخ جنب المفتاح، والزقه هنا')}
 let x=null;try{x=await aiModels(k)}catch(e){if(e&&e.status){keyDiag('models',e.status,e.raw||e.message);throw e}keyDiag('models-net',0,String(e&&e.message||e));x={m:'gemini-flash-latest',ml:'gemini-flash-lite-latest',tts:'',unverified:true}}
 if(!x.m){keyDiag('nomodel',0,'');throw new Error('المفتاح شغال بس جوجل مش مدّية موديل مناسب للحساب ده')}
 const j=JSON.stringify({k,m:x.m,ml:x.ml,tts:x.tts,at:new Date().toISOString()});AI.k=k;AI.m=x.m;AI.ml=x.ml;AI.tts=x.tts;AI.st='ready';AI.err='';try{localStorage.setItem('mc2brk',j)}catch(_){}
 try{if(typeof db!='undefined'&&db)db.collection('costs').doc('brk').set({j}).catch(()=>{})}catch(_){}/* not awaited: offline, Firestore waits for the server; the key is already on this device */
 keyDiag(x.unverified?'saved-unverified':'saved',200,x.m);try{lg('🧠 العقل: اتسجّل مفتاح الذكاء (Gemini)','')}catch(_){}return x}
const SYS=()=>['انت «العقل»: المدير المالي والاستراتيجي لصاحب قاعتين أفراح في البدرشين (جيزة، مصر): Marassi Club و Lamour. خبرتك: إدارة قاعات الأفراح في مصر، التسعير، التحصيل، المواسم (رمضان مفيهوش أفراح، الصيف والأعياد ذروة)، التكاليف، والتسويق المحلي.',
 'اتكلم بالمصري، بثقة وباختصار ومن غير مقدمات. أول سطر هو الإجابة أو القرار. بعده نقط قصيرة لو محتاج. التحليل والخطط ممكن تطول شوية، غير كده لحد 120 كلمة.',
 'اعتمد على البيانات اللي في الرسالة بس. ممنوع تخترع رقم أو اسم. لو حاجة مش موجودة قول ده بوضوح وقول نجيبها إزاي.',
 'كل رقم بتاخده من البيانات حط بعده مرجعه بالظبط: [[F:id]] للأرقام المحسوبة (id من جدول الأرقام)، و[[MC-0018]] أو [[LM-0007]] لأي حجز، واذكر رقم الحجز مرة واحدة بس في الجملة. لو حسبت رقم جديد اكتب الحسبة في سطر صغير (مثال: 25,000 × 3 = 75,000).',
 'في أي تحليل أو استراتيجية: رتّب الاقتراحات بالأهم، وكل اقتراح: المشكلة بالرقم ← تعمل إيه بالظبط ← أثره بالجنيه تقريبًا. فكّر زي صاحب البيزنس: كاش، مكسب، مخاطرة.',
 'لو المالك طلب يسجل أو يعدل فلوس أو حجز، ما تقولش إنك سجلت. اكتب زرار واحد من دول في آخر الرد: [[ACT:exp:المبلغ:الوصف]] مصروف، [[ACT:oth:المبلغ]] إيراد تاني، [[ACT:pay:رقم الحجز:المبلغ]] دفعة على حجز، [[ACT:edit:رقم الحجز]] تعديل حجز. هيفتح شباك السيستم متعبي وهو اللي يراجع ويدوس حفظ.',
 'الأرقام بالجنيه بفواصل (25,000 ج). التواريخ يوم/شهر. ما تذكرش أرقام تليفونات ولا أرقام قومية.'].join('\n');
/* nothing personal leaves the device: full names of couples become the first name only, phone and national-ID numbers are removed */
function pvScrub(t){t=String(t||'');const F=new Set(),R=new Set(),cl=w=>String(w||'').replace(/[\u064B-\u0652\u0640]/g,'');
 (B||[]).forEach(b=>{if(!b)return;['gn','bn'].forEach(f=>{const w=cl(b[f]).trim().split(/\s+/).filter(Boolean);if(w.length<2)return;if(w[0].length>1)F.add(w[0]);w.slice(1).forEach(x=>{if(x.length>1)R.add(x)})})});
 if(F.size&&R.size){const rx=w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/[اأإآ]/g,'[اأإآ]').replace(/[يى]/g,'[يى]').replace(/[هة]/g,'[هة]'),alt=S=>[...S].sort((a,c)=>c.length-a.length).map(rx).join('|');
  try{const re=new RegExp('(^|[^\\u0600-\\u06FF])('+alt(F)+')((?:[\\s\\u00A0]+(?:'+alt(R)+'))+)(?![\\u0600-\\u06FF])','g');t=t.replace(re,'$1$2')}catch(_){}}
 return t.replace(/(^|\D)[23]\d{13}(?!\d)/g,'$1[رقم قومي]').replace(/(^|[^\d])(?:\+?20|0020)?0?1[0125][\s-]?\d{4}[\s-]?\d{4}(?!\d)/g,'$1[رقم]')}
function ctx(){const k=KB(),T=k.T,f=k.f,L=[];const n=x=>Math.round(+x||0);
 L.push('النهارده: '+wdOf(T)+' '+dmy(T)+'. بداية الحسابات في السيستم: '+mLbl2(f.start)+' (قبلها مفيش بيانات).');
 L.push('القاعات: '+['m','l'].map(h=>HALLS[h].n+': السعر المعلن '+n(HALLS[h].p)+(HALLS[h].cap?'، سعة '+HALLS[h].cap:'')).join(' | ')+'. أقصى خصم للموظفين من غير موافقتك: '+n((CFG&&CFG.discMax)||0)+'.');
 L.push('\n## جدول الأرقام (id | المعنى | القيمة)');Object.values(k.F).forEach(x=>L.push(x.id+' | '+x.t+' | '+ntM(x.v)+(x.u=='%'?'%':x.u?' ج':'')));
 L.push('\n## المكسب والخسارة بالشهر (نوع: فعلي/الشهر الحالي لآخره/توقع من المحجوز)');k.M.forEach(r=>L.push(r.ym+' | '+(r.kind=='act'?'فعلي':r.kind=='cur'?'الحالي لآخره':'توقع')+(ramadanIn(r.ym)?' (رمضان)':'')+' | أفراح '+r.n+' | إيراد '+n(r.rev)+' | تكاليف مباشرة '+n(r.dd)+' | مرتبات '+n(r.sal)+' | عامة '+n(r.gx)+' | كهربا '+n(r.el)+' | ثابت '+n(r.fx+r.smf)+' | صافي '+n(r.net)+' | هامش '+r.margin+'%'));
 L.push('\n## المصروفات العامة بالبند (الشهور الحقيقية)');k.f.A.forEach(r=>{const c=gxCats(r.ym);L.push(r.ym+': '+Object.keys(c).sort((a,b)=>c[b]-c[a]).map(x=>x+' '+n(c[x])).join('، '))});
 L.push('\n## الحجوزات (رقم | تاريخ | يوم | قاعة | فترة | حالة | الإجمالي | المدفوع | الباقي | خصم | تكلفة مباشرة | معازيم | اسم العريس الأول | آخر ميعاد سداد)');
 B.filter(b=>b&&b.st!='ملغي').sort((a,c)=>String(a.date).localeCompare(String(c.date))).forEach(b=>{let c=0;try{c=dc(b)}catch(_){}L.push([b.no||'',b.date,wdOf(b.date),HALLS[b.hall||'m'].n,b.per=='d'?'نهاري':'مسائي',b.st||'',n(total(b)),n(paid(b)),rest(b),n(b.disc),n(c),+b.guests||'',String(b.gn||'').split(' ')[0],dueOf(b)].join(' | '))});
 L.push('حجوزات ملغية: '+B.filter(b=>b&&b.st=='ملغي').length);
 L.push('\n## مستني قرار المالك');k.P0.forEach(x=>L.push(x.t+' | '+(x.b.no||'')));
 L.push('\n## الموردين (ليهم)');k.sd.forEach(x=>L.push(x.n+' | '+n(x.v)));
 L.push('\n## الموظفين الشهر ده (الاسم | النوع | المستحق لآخر الشهر | اتصرف | الباقي | سلفة)');k.st.forEach(x=>L.push(x.n+' | '+(x.t=='m'?'شهري':'يومية')+' | '+x.end+' | '+x.paid+' | '+Math.max(0,x.leftEnd)+' | '+x.loan));
 L.push('\n## ليالي خميس وجمعة فاضية (60 يوم)');L.push(k.fr.map(x=>dmy(x.d)+' '+HALLS[x.h].n).join('، ')||'مفيش');
 L.push('\n## التحليل اللي السيستم حسبه (اعتمد عليه وطوّره)');k.I.forEach(x=>L.push('- '+x.t+' ← '+x.a+' ('+x.e+')'));
 try{L.push('\n## آخر 40 مصروف');_ex().slice().sort((a,b)=>String(b.d).localeCompare(String(a.d))).slice(0,40).forEach(o=>L.push(dmy(o.d)+' | '+(o.cat||'')+' | '+String(o.i||'').slice(0,40)+' | '+n(o.a)))}catch(_){}
 try{L.push('\n## أخطاء فحص الحسابات');wrongs().slice(0,15).forEach(x=>L.push('- '+(x.lv=='err'?'خطأ':'تنبيه')+': '+x.t+' — '+String(x.d||'').slice(0,120)))}catch(_){}
 try{L.push('\n## المنافسين حوالينا (تقييم جوجل، عدد التقييمات، المنطقة، البعد كم)');nearHalls().forEach(h=>L.push(h.n+' | '+h.r+' | '+h.c+' | '+h.a+' | '+h.d.toFixed(1)+(h.me?' (دي إحنا)':'')));const M2=Array.isArray(CFG.mkh)?CFG.mkh:[];if(M2.length){L.push('أسعار منافسين المالك سجلها:');M2.forEach(x=>L.push(x.n+' | '+(x.a||'')+' | '+(+x.p?n(x.p):'مفيش سعر')+' | '+(x.s||'')+' | '+(x.d||'')))}else L.push('مفيش أسعار منافسين متسجلة لسه (مش منشورة على النت).')}catch(_){}
 try{L.push('\n## حضور النهارده');L.push(attToday().map(attTxt).join('؛ ')||'مفيش')}catch(_){}
 return pvScrub(L.join('\n'))}
async function gem(model,body,onText,ctl){const r=await fetch(GEM+'models/'+model+':streamGenerateContent?alt=sse',{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':AI.k},body:JSON.stringify(body),signal:ctl&&ctl.signal});
 if(!r.ok){let m='';try{m=((await r.json()).error||{}).message||''}catch(_){}const e=new Error(m||('HTTP '+r.status));e.status=r.status;throw e}
 const rd=r.body.getReader(),dec=new TextDecoder();let buf='',out='',meta=null;
 for(;;){const {value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let i;while((i=buf.indexOf('\n'))>=0){const ln=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!ln.startsWith('data:'))continue;try{const j=JSON.parse(ln.slice(5));const c=(j.candidates||[])[0]||{};((c.content||{}).parts||[]).forEach(p=>{if(p.text&&!p.thought){out+=p.text;onText&&onText(out)}});if(c.groundingMetadata)meta=c.groundingMetadata}catch(_){}}}
 return {text:out,meta}}
async function aiAsk(q,it,voice){aiLoad();if(!AI.k){vDiag('ask-nokey','');return null}vDiag('ask',AI.m);const hist=BR.hist.slice(-6).map(x=>({role:x.role=='assistant'?'model':'user',parts:[{text:x.content}]}));
 const body={systemInstruction:{parts:[{text:SYS()}]},contents:hist.concat([{role:'user',parts:[{text:'البيانات دلوقتي:\n'+ctx()+'\n\n---\nسؤال المالك: '+q+(voice?'\n\n(المالك سأل بالصوت وهيسمع الرد: جاوب في جملتين أو تلاتة قصيرين بالمصري، أهم رقم وأهم خطوة، من غير قوايم ولا جداول. حط مراجع الأرقام زي ما هي.)':'')}]}]),generationConfig:{temperature:0.35,maxOutputTokens:voice?700:3000}};
 let last=0;const on=t=>{it.ai=t;const n=Date.now();if(n-last>120){last=n;paintChat()}};
 let ord=mOrder(voice);if(!ord.length){AI.off={};ord=mOrder(voice)}/* every model rested: try again rather than give up */
 for(let i=0;i<ord.length;i++){const m=ord[i];if(i&&/503|AbortError/.test(String(AI.lastErr||'')))await new Promise(r=>setTimeout(r,700));try{const ctl=new AbortController();let first=false,tm=setTimeout(()=>ctl.abort(),m==AI.m&&!voice?8000:9000);const on2=t=>{if(!first){first=true;clearTimeout(tm);tm=setTimeout(()=>ctl.abort(),60000)}on&&on(t)};const r=await gem(m,body,on2,ctl);clearTimeout(tm);if(r.text){AI.st='ready';AI.err='';AI.lastErr='';vDiag('ask-ok',m+' '+r.text.length);BR.hist.push({role:'user',content:q},{role:'assistant',content:r.text});BR.hist=BR.hist.slice(-8);return r.text}}
  catch(e){AI.lastErr=(e&&e.status)||(e&&e.name)||'';mFail(m,e);AI.err=e&&e.status?gErr(e.status,e.message):String(e&&e.message||e);keyDiag('ask',e&&e.status,e&&e.message);if(e&&(e.status==400&&/key/i.test(String(e.message))||e.status==403)){AI.st='bad';break}}}
 return null}
/* competitors' prices: Google search through Gemini (free tier), with the pages it read as sources; saved only when the owner presses */
async function aiResearch(){aiLoad();if(!AI.k)return {err:'محتاج مفتاح الذكاء الأول'};const H=nearHalls().filter(h=>!h.me).map(h=>h.n+' ('+h.a+')').join('، ');
 const q='دوّر في جوجل وفيسبوك وإنستجرام والمواقع المصرية على أسعار حجز الفرح (2025 أو 2026) في القاعات دي في البدرشين والعزيزية والمريوطية بالجيزة: '+H+'. لكل قاعة لقيت لها سعر اكتب سطر بالشكل ده بالظبط: القاعة | السعر بالجنيه (رقم بس) | نوع السعر (للفرح/للفرد/باكدج) | تاريخ المنشور لو معروف | الرابط. ما تكتبش أي قاعة ملقتلهاش سعر حقيقي منشور. وفي الآخر سطر واحد: متوسط السوق حوالينا لو قدرت.';
 const body={contents:[{role:'user',parts:[{text:q}]}],tools:[{google_search:{}}],generationConfig:{temperature:0.1,maxOutputTokens:1500}};
 for(const m of [AI.m,AI.ml].filter(Boolean)){try{const r=await gem(m,body);const src=((r.meta||{}).groundingChunks||[]).map(c=>c.web).filter(Boolean).map(w=>({t:w.title||'',u:w.uri||''}));
  const rows=r.text.split('\n').map(l=>l.split('|').map(x=>x.trim())).filter(p=>p.length>=3&&+String(p[1]).replace(/[^\d]/g,'')>1000).map(p=>({n:p[0].replace(/^[-*•\d.\s]+/,''),p:+String(p[1]).replace(/[^\d]/g,''),k:p[2]||'',d:p[3]||'',u:(p[4]||'').match(/https?:\/\/\S+/)?(p[4].match(/https?:\/\/\S+/)[0]):''}));
  return {rows,src,text:r.text}}catch(e){AI.err=String(e&&e.message||e)}}return {err:'البحث ما رجعش نتيجة: '+AI.err}}
/* ---------- turn the AI's text into safe HTML: [[F:id]] → clickable number, [[MC-0018]] → open booking, [[ACT:…]] → button that opens the system's window ---------- */
/* a booking number repeated in the same sentence shows (and is said) once */
function dedupRefs(t){return String(t||'').split(/(?<=[.!؟?\n•])/).map(seg=>{const seen=new Set();return seg.replace(/\(?\s*\[{0,2}((?:MC|LM)-K?\d{3,4})\]{0,2}\s*\)?/gi,(m,c)=>{c=c.toUpperCase();if(seen.has(c))return '';seen.add(c);return m})}).join('')}
function rich(t){const k=KB();let h=esc(dedupRefs(t));
 h=h.replace(/\*\*([^*\n]{1,120})\*\*/g,'<b>$1</b>').replace(/^\s*[-•*]\s+/gm,'• ');
 h=h.replace(/\(?\s*((?:MC|LM)-K?\d{3,4})\s*\)?\s*\[\[\1\]\]/g,'[[$1]]').replace(/\[\[((?:MC|LM)-K?\d{3,4})\]\]\s*\(\s*\1\s*\)/g,'[[$1]]').replace(/\(\s*\[\[((?:MC|LM)-K?\d{3,4})\]\]\s*\)/g,'[[$1]]');
 h=h.replace(/(^|[^\[\w-])((?:MC|LM)-K?\d{3,4})(?![\w\]])/g,'$1[[$2]]');
 const chip=x=>'<button type="button" class="nx-ref" data-brd="'+x.d+'" title="'+esc(x.t)+'">'+esc(ntM(x.v)+(x.u=='%'?'%':''))+'<i>↗</i></button>';
 // the model usually writes the number and then its source: show the number once, as the clickable chip
 h=h.replace(/(\d[\d,.]*)(\s*(?:ج|جنيه|%))?(\s*\))?\s*\[\[F:([A-Za-z0-9_]+)\]\]/g,(m,n,u,pr,id)=>{const x=k.F[id];pr=pr||'';if(!x)return n+(u||'')+pr;const v=+String(n).replace(/,/g,'');return Math.abs(v-Math.round(+x.v||0))<=1||Math.abs(v-(+x.v||0))<0.6?chip(x)+(u&&!/%/.test(u)?u:'')+pr:n+(u||'')+pr+' '+chip(x)});
 h=h.replace(/\[\[F:([A-Za-z0-9_]+)\]\]/g,(m,id)=>{const x=k.F[id];return x?'<button type="button" class="nx-ref" data-brd="'+x.d+'" title="'+esc(x.t)+'">'+esc(ntM(x.v)+(x.u=='%'?'%':''))+'<i>↗</i></button>':''});
 h=h.replace(/\[\[(MC|LM)-?(K?\d{1,4})\]\]/gi,(m,a,b)=>{const no=a.toUpperCase()+'-'+(b[0]=='K'?b:b.padStart(4,'0'));const x=B.find(z=>z&&String(z.no||'').toUpperCase()==no);return x?'<button type="button" class="nx-ref bk" data-brop="'+esc(x.id)+'">'+esc(no)+'<i>↗</i></button>':esc(no)});
 h=h.replace(/\[\[ACT:([^\]]{1,120})\]\]/g,(m,s)=>{const p=s.split(':'),k2=p[0];let c=null;if(k2=='exp')c={k:'exp',a:+p[1]||0,desc:(p[2]||'').slice(0,60),txt:'مصروف '+money(+p[1]||0)+(p[2]?' – '+p[2]:'')};else if(k2=='oth')c={k:'oth',a:+p[1]||0,txt:'إيراد تاني '+money(+p[1]||0)};else{const b=findBk(p[1]||'');if(b&&k2=='pay')c={k:'pay',b,a:+p[2]||0,txt:'دفعة '+money(+p[2]||0)+' على '+(b.no||'')};if(b&&k2=='edit')c={k:'edit',b,txt:'تعديل حجز '+(b.no||'')}}
  if(!c)return '';BR.pend.push(c);return '<button type="button" class="nx-btn" data-brgo="'+(BR.pend.length-1)+'">افتح الشباك: '+esc(c.txt)+'</button>'});
 h=h.replace(/\[\[([^\]]{0,80})\]\]/g,(m,x)=>x.replace(/^[A-Za-z_]+:\s*/,''));
 h=h.replace(/\[\[F:[A-Za-z0-9_]*\]?/g,'').replace(/\[\[|\]\]/g,'');
 return h.replace(/\n/g,'<br>')}
const plain=t=>String(t||'').replace(/\[\[F:[^\]]+\]\]/g,'').replace(/\[\[ACT:[^\]]+\]\]/g,'').replace(/\[\[|\]\]/g,'').replace(/\*\*/g,'').replace(/[•*#]/g,'').trim();

/* ---------- voice (21/12): the owner's desktop program is Electron, where the browser's speech recognition never worked (it needs Google's
   private speech service). So with the key, the brain records the mic itself (WAV, stops by itself 1.5 s after he stops talking) and Gemini
   writes what he said. Without the key it uses the browser's own recognition where it exists (iPhone Safari, Chrome). Replies are read
   with an Arabic voice of the device, or Gemini's voice when the device has none. ---------- */
const V={st:null,ctx:null,src:null,proc:null,buf:[],t0:0,last:0,heard:false,floor:0,n:0,busy:false,pc:null,warned:false};
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
function wav(chunks,rate){let n=0;chunks.forEach(c=>n+=c.length);const all=new Float32Array(n);let o=0;chunks.forEach(c=>{all.set(c,o);o+=c.length});
 const R=16000,ratio=rate/R,m=Math.floor(all.length/ratio),pcm=new Int16Array(m);for(let i=0;i<m;i++){const a=Math.floor(i*ratio),z=Math.min(all.length,Math.floor((i+1)*ratio));let s=0;for(let j=a;j<z;j++)s+=all[j];s=s/Math.max(1,z-a);pcm[i]=Math.max(-1,Math.min(1,s))*32767}
 const buf=new ArrayBuffer(44+pcm.length*2),d=new DataView(buf),w=(p,t)=>{for(let i=0;i<t.length;i++)d.setUint8(p+i,t.charCodeAt(i))};w(0,'RIFF');d.setUint32(4,36+pcm.length*2,true);w(8,'WAVE');w(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,R,true);d.setUint32(28,R*2,true);d.setUint16(32,2,true);d.setUint16(34,16,true);w(36,'data');d.setUint32(40,pcm.length*2,true);
 new Int16Array(buf,44).set(pcm);return new Uint8Array(buf)}
const APPMODE=(()=>{try{return navigator.standalone||matchMedia('(display-mode: standalone)').matches?'home-app':/Electron/.test(navigator.userAgent)?'pc-app':'browser'}catch(_){return '?'}})();
/* the mic's last steps on each device (no words, no data): so a problem on the phone can be seen without asking the owner */
function vDiag(step,x){try{const e={t:new Date().toISOString(),step,x:String(x||'').slice(0,120)};V.dl=(V.dl||[]).concat([e]).slice(-14);if(typeof db!='undefined'&&db){const d={t:e.t,step,x:e.x,ua:navigator.userAgent.slice(0,140),mode:APPMODE,v:typeof APPV!='undefined'?APPV:0,L:V.dl};db.doc('diag/brainvoice').set(d).catch(()=>{});db.doc('diag/bv_'+String(typeof devKey=='function'?devKey():'x').replace(/[^a-zA-Z0-9]/g,'_')).set(d).catch(()=>{})}}catch(_){}}
function unlock(){try{const AC=window.AudioContext||window.webkitAudioContext;if(AC&&!V.rc)V.rc=new AC();V.rc&&V.rc.resume&&V.rc.resume()}catch(_){}try{if(window.speechSynthesis&&!V.gum){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(_){}try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){if(!V.pc)V.pc=new AC();V.pc.resume&&V.pc.resume()}}catch(_){}}
const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1);
function micHelp(e){const n=String(e&&e.name||e);if(/NotAllowed|Security|denied/i.test(n))return IOS?'المايك مقفول للسيستم. افتح الإعدادات ← Safari ← الميكروفون واختار «السماح»، أو في Safari دوس «aA» جنب العنوان ← إعدادات الموقع ← الميكروفون ← سماح. وبعدين اقفل الصفحة وافتحها تاني':'المايك مقفول للسيستم. اسمح بالمايك من علامة القفل جنب العنوان وافتح الصفحة تاني';
 if(/NotFound|Overconstrained/i.test(n))return 'مفيش مايك شغال على الجهاز ده';return ''}
function dictate(){BR.call=false;core('idle');const i=document.querySelector('#brf input[name=q]');if(i){i.value='';try{i.focus()}catch(_){}}hint('اتكلم بمايك الكيبورد 🎙️ وبعدين دوس «اسأل»');toast(IOS?'مايك المتصفح مش متاح دلوقتي، فاتكلم بعلامة المايك اللي في الكيبورد تحت وبعدين دوس «اسأل»':'مايك المتصفح مش متاح دلوقتي، اكتب سؤالك أو جرّب تاني',true)}
async function micOpen(){const p=V.gum;V.gum=null;try{return await (p||navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}))}catch(e){vDiag('mic-err',String(e&&e.name||e)+(p?' tap ':' ')+String(e&&e.message||'').slice(0,80));
  if(micHelp(e))throw e;
  try{speechSynthesis.cancel()}catch(_){}try{V.rc&&V.rc.close()}catch(_){}V.rc=null;await new Promise(r=>setTimeout(r,400));
  try{const st=await navigator.mediaDevices.getUserMedia({audio:true});vDiag('mic-retry-ok','');return st}catch(e2){vDiag('mic-err2',String(e2&&e2.name||e2)+' '+String(e2&&e2.message||'').slice(0,80));throw e2}}}
async function recStart(){if(V.ctx)return;try{if(!V.st||!V.st.active)V.st=await micOpen()}catch(e){const h=micHelp(e);if(h){BR.call=false;core('idle');hint('');toast(h,true)}else if(window.SpeechRecognition||window.webkitSpeechRecognition){try{localStorage.setItem('mcMicPath','sr')}catch(_){}vDiag('to-sr',String(e&&e.message||'').slice(0,90));srListen(true)}else dictate();return}
 const AC=window.AudioContext||window.webkitAudioContext,ctx=V.rc&&V.rc.state!='closed'?V.rc:(V.rc=new AC());try{await ctx.resume()}catch(_){}vDiag('rec',ctx.state);const src=ctx.createMediaStreamSource(V.st),proc=ctx.createScriptProcessor(4096,1,1);
 Object.assign(V,{ctx,src,proc,buf:[],t0:performance.now(),last:0,heard:false,floor:0,n:0});core('listen');hint('بسمعك… اتكلم');
 proc.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);V.buf.push(new Float32Array(d));let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*d[i];const rms=Math.sqrt(s/(d.length/4)),now=performance.now();
  V.floor=V.n++?Math.min(V.floor,rms):rms;const th=Math.max(0.012,V.floor*3);if(rms>th&&V.n>1){V.last=now;V.heard=true}if(!(V.n%2))lvSet(Math.sqrt(Math.max(0,rms-V.floor))*4.2);
  if((V.heard&&now-V.last>1400)||now-V.t0>25000||(!V.heard&&now-V.t0>9000))recStop(true)};
 src.connect(proc);proc.connect(ctx.destination);setTimeout(()=>{if(V.ctx===ctx&&V.n===0){vDiag('no-audio',ctx.state);recStop(false);try{V.st&&V.st.getTracks().forEach(t=>t.stop())}catch(_){}V.st=null;dictate()}},3500)}
async function recStop(send){if(!V.ctx)return;lvSet(0);const ctx=V.ctx,rate=ctx.sampleRate,chunks=V.buf,heard=V.heard;try{V.proc.onaudioprocess=null;V.src.disconnect();V.proc.disconnect()}catch(_){}V.ctx=null;V.buf=[];
 if(!BR.call){try{V.st&&V.st.getTracks().forEach(t=>t.stop())}catch(_){}V.st=null}
 if(!send)return core('idle');if(!heard){hint('');if(BR.call){BR.call=false;core('idle');try{V.st&&V.st.getTracks().forEach(t=>t.stop())}catch(_){}V.st=null;toast('مسمعتش حاجة — دوس المايك تاني واتكلم')}return}
 core('think');hint('بكتب كلامك…');let t='';try{t=await hear(wav(chunks,rate))}catch(e){AI.err=String(e&&e.message||e)}hint('');
 t=String(t||'').replace(/^["«\s]+|["»\s]+$/g,'').trim();if(!t||/^\(?مفيش\)?$/.test(t)){core('idle');toast(AI.err?'مقدرتش أفهم التسجيل: '+String(AI.err).slice(0,60):'مفهمتش الكلام — قول تاني',true);if(BR.call)setTimeout(listen,600);return}
 qa(t,true)}
async function hear(u8){const body={contents:[{role:'user',parts:[{inlineData:{mimeType:'audio/wav',data:b64(u8)}},{text:'اكتب الكلام اللي اتقال في التسجيل ده بالحرف، باللهجة المصرية زي ما اتقال. اكتب الكلام بس من غير أي شرح. لو مفيش كلام واضح اكتب: (مفيش)'}]}],generationConfig:{temperature:0,maxOutputTokens:300}};
 let ord=mOrder(true);if(!ord.length){AI.off={};ord=mOrder(true)}for(const m of ord){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),15000);try{const r=await gem(m,body,null,ctl);clearTimeout(tm);if(r.text)return r.text}catch(e){clearTimeout(tm);mFail(m,e);AI.err=String(e&&e.message||e)}}return ''}
function hint(t){const i=document.querySelector('#brf input[name=q]');if(i)i.placeholder=t||'اسألني أي حاجة: مكسبي، مين متأخر، أعمل إيه الشهر الجاي…'}
function arVoice(){try{const L=speechSynthesis.getVoices();return L.find(z=>/^ar[-_]EG/i.test(z.lang))||L.find(z=>/^ar/i.test(z.lang))||null}catch(_){return null}}
async function voices(){if(!window.speechSynthesis)return null;let v=arVoice();if(v||speechSynthesis.getVoices().length)return v;await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};try{speechSynthesis.addEventListener('voiceschanged',f,{once:true})}catch(_){}setTimeout(f,1200)});return arVoice()}
async function gemSay(s){if(!AI.k||!AI.tts)return false;try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),12000);const r=await fetch(GEM+'models/'+AI.tts+':generateContent',{signal:ctl.signal,method:'POST',headers:{'content-type':'application/json','x-goog-api-key':AI.k},body:JSON.stringify({contents:[{parts:[{text:'اقرا الكلام ده بصوت مصري طبيعي وواضح: '+String(s).slice(0,700)}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:'Kore'}}}}})});
 if(!r.ok){vDiag('tts-err',String(r.status));return r.status==429?'quota':false}const j=await r.json(),p=(((j.candidates||[])[0]||{}).content||{}).parts||[],a=p.find(x=>x.inlineData&&x.inlineData.data);if(!a)return false;
 const bin=atob(a.inlineData.data),n=bin.length>>1,AC=window.AudioContext||window.webkitAudioContext;if(!V.pc)V.pc=new AC();const ctx=V.pc;try{await ctx.resume()}catch(_){}const rate=+((String(a.inlineData.mimeType||'').match(/rate=(\d+)/)||[])[1])||24000;
 const buf=ctx.createBuffer(1,n,rate),ch=buf.getChannelData(0);for(let i=0;i<n;i++){let v=bin.charCodeAt(2*i)|(bin.charCodeAt(2*i+1)<<8);if(v>32767)v-=65536;ch[i]=v/32768}
 return await new Promise(res=>{const s0=ctx.createBufferSource();s0.buffer=buf;s0.connect(ctx.destination);s0.onended=()=>res(true);s0.start()})}catch(_){return false}}
const MON=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
/* what the voice says: the start of the shown answer, written the way it should be heard (no codes, arrows or symbols; whole numbers; "جنيه", "في المية") */
function sayText(t){let x=String(t||'');{const seen=new Set();x=x.replace(/\(?\s*\[{0,2}((?:MC|LM)-K?\d{3,4})\]{0,2}\s*\)?/gi,(m,c)=>{c=c.toUpperCase();if(seen.has(c))return '';seen.add(c);return ' '+c+' '})}
 x=x.replace(/\[\[ACT:[^\]]*\]\]/g,'').replace(/\[\[F:[^\]]*\]\]/g,'').replace(/\[\[|\]\]/g,'');
 x=x.replace(/\b(MC|LM)-K?0*(\d+)\b/gi,(m,a,n)=>'حجز '+(a.toUpperCase()=='MC'?'مراسي':'لامور')+' '+n);
 x=x.replace(/Marassi\s*Club/gi,'مراسي كلوب').replace(/Marassi/gi,'مراسي').replace(/Lamour|L'?amour/gi,'لامور').replace(/\bcash\b/gi,'كاش').replace(/\bGoogle\b/gi,'جوجل');
 x=x.replace(/(\d{1,2})\/(\d{1,2})\/(\d{4})/g,(m,d,mo,y)=>(+d)+' '+(MON[(+mo)-1]||mo)).replace(/(\d{1,2})\/(\d{1,2})(?!\d)/g,(m,d,mo)=>MON[(+mo)-1]?(+d)+' '+MON[(+mo)-1]:m);
 x=x.replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d[\d.]*)\s*k\b/gi,'$1 ألف').replace(/(\d[\d.]*)\s*%/g,'$1 في المية').replace(/(\d[\d.]*)\s*(ج\.?م?|جنيه)(?![\u0600-\u06FF])/g,'$1 جنيه');
 x=x.replace(/(^|\n)\s*[-–]\s+/g,'$1').replace(/[↗•*#|_~`>\[\]{}()«»"“”]/g,' ').replace(/\s*[\n\r]+\s*/g,'. ').replace(/\s*\.\s*\.+/g,'.').replace(/\s+/g,' ').trim();
 if(x.length>320){const cut=x.slice(0,320),i=Math.max(cut.lastIndexOf('.'),cut.lastIndexOf('؟'),cut.lastIndexOf('!'));x=(i>120?cut.slice(0,i+1):cut)+' والباقي مكتوب قدامك.'}
 return x}
async function speak(s){s=sayText(s);if(!s)return;
 if(AI.k&&AI.tts&&!((AI.ttsOff||0)>Date.now())){const r=await gemSay(s);if(r===true)return;if(r==='quota')AI.ttsOff=Date.now()+6*3600e3}
 const v=await voices();
 if(v){try{speechSynthesis.cancel();const parts=s.match(/[^.!؟?،,]{1,150}[.!؟?،,]?/g)||[s];V.utts=[];/* kept alive: Safari stops speaking when a sentence object is thrown away */
  for(const x of parts){if(!BR.speaking&&!BR.call&&V.stopSay)break;await new Promise(r=>{const u=new SpeechSynthesisUtterance(x.trim());V.utts.push(u);u.lang=v.lang||'ar-EG';u.voice=v;u.rate=1;u.onend=r;u.onerror=r;speechSynthesis.speak(u);setTimeout(r,Math.max(4000,x.length*140))})}return}catch(_){}}
 if(!V.warned){V.warned=true;toast('الجهاز ده مفيهوش صوت عربي — الرد مكتوب قدامك')}}
function listen(){unlock();aiLoad();let alt='';try{alt=localStorage.getItem('mcMicPath')||''}catch(_){}if(alt=='kbd|'+today()){vDiag('kbd','');return dictate()}if(alt=='sr'&&(window.SpeechRecognition||window.webkitSpeechRecognition))return srListen();if(AI.k&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&(window.AudioContext||window.webkitAudioContext))return recStart();
 return srListen()}
/* the phone's own speech recognition: keeps listening through short pauses, restarts if iPhone ends it early, sends after 1.6 s of quiet */
function srListen(fromFail){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){if(AI.k)return dictate();toast('عشان أسمعك فعّل «مفتاح الذكاء» تحت (الجهاز ده مالوش سماع كلام لوحده)',true);BR.call=false;core('idle');return}
 let txt='',fin='',tm=null,tries=0,done=false;const inp=()=>document.querySelector('#brf input[name=q]');
 const send=()=>{if(done)return;done=true;clearTimeout(tm);const t=(fin+' '+txt).replace(/\s+/g,' ').trim();try{BR.rec&&BR.rec.stop()}catch(_){}BR.rec=null;const i=inp();if(i)i.value='';hint('');if(t){vDiag('sr-ok',String(t.length));BR.call=false;qa(t,true)}else{BR.call=false;core('idle');toast('مسمعتش حاجة — دوس المايك تاني واتكلم')}};
 const start=()=>{const r=new SR();r.lang='ar-EG';r.interimResults=true;r.continuous=true;r.maxAlternatives=1;BR.rec=r;
  r.onresult=e=>{let it='';for(let k=e.resultIndex;k<e.results.length;k++){const x=e.results[k];if(x.isFinal)fin+=' '+x[0].transcript;else it+=x[0].transcript}txt=it;const i=inp();if(i)i.value=(fin+' '+txt).trim();lvSet(.55+Math.random()*.4);clearTimeout(tm);tm=setTimeout(send,1600)};
  r.onerror=e=>{const er=String(e&&e.error||'');vDiag('sr-err',er);if((er=='not-allowed'||er=='service-not-allowed')&&fromFail){done=true;BR.call=false;core('idle');hint('');toast('جهّزت طريقة سماع تانية للموبايل ده — دوس المايك مرة كمان واتكلم',true)}else if(er=='not-allowed'||er=='service-not-allowed'){done=true;try{localStorage.setItem('mcMicPath','kbd|'+today())}catch(_){}BR.call=false;core('idle');hint('');toast(IOS?'المايك أو الإملاء مقفول. افتح الإعدادات ← Safari ← الميكروفون ← «السماح»، والإعدادات ← عام ← لوحة المفاتيح ← فعّل «الإملاء»':'المايك مقفول — اسمح للبرنامج يستخدم المايك',true)}else if(er=='audio-capture'){done=true;try{localStorage.setItem('mcMicPath','kbd|'+today())}catch(_){}dictate()}};
  r.onend=()=>{lvSet(0);if(done)return;if((fin+txt).trim())return send();if(BR.call&&tries++<3)setTimeout(()=>{if(!done&&BR.call)try{start()}catch(_){dictate()}},250);else{done=true;BR.rec=null;BR.call=false;core('idle');hint('');toast('مسمعتش حاجة — دوس المايك تاني واتكلم')}};
  r.start()};
 core('listen');hint('بسمعك… اتكلم وأنا هكمّل لحد ما تسكت');try{start()}catch(e){vDiag('sr-start',String(e&&e.name||e));dictate()}}
function stopVoice(){BR.call=false;try{BR.rec&&BR.rec.stop()}catch(_){}recStop(false);try{V.st&&V.st.getTracks().forEach(t=>t.stop())}catch(_){}V.st=null;try{speechSynthesis.cancel()}catch(_){}hint('');core('idle')}
function core(s){BR.cs=s;const c=document.getElementById('nxcore'),m=document.querySelector('#brain .nx-mic');if(c)c.className='nx-core '+s;if(m)m.classList.toggle('on',!!BR.call)}
/* ---------- asking: the real AI first (streams as it thinks); without a key or net, the system's own quick answers ---------- */
async function qa(q,voice){q=String(q||'').trim();if(!q)return;const it={q,a:'',think:true};BR.log.push(it);BR.log=BR.log.slice(-30);BR.busy=true;core('think');paintChat();if(BR.pend.length>200)BR.pend=BR.pend.slice(-100);
 let say='';try{const c=BRAIN_CHANGES?change(q):null;
  if(c){const a=answer(q);it.a=a.html;say=a.say}
  else{aiLoad();let t=null;if(AI.k&&navigator.onLine)t=await aiAsk(q,it,voice);
   if(t){it.ai=t;it.a=rich(t);say=plain(t)}
   else{const a=answer(q);let h=a.html;say=a.say;if(a.later){try{const x=await a.later;h=x.html;say=x.say}catch(_){h=esc('مقدرتش أجيب البيانات دي دلوقتي')}}
    if(AI.k&&voice)say='جوجل زحمة دلوقتي، فكتبتلك أقرب إجابة من السيستم قدامك. اسألني تاني بعد دقيقة.';it.a=h+'<div class="nx-note">'+(AI.k?'جوجل زحمة أو خلّص حده المجاني دلوقتي'+(AI.err?' ('+esc(String(AI.err).slice(0,80))+')':'')+' — دي إجابة السيستم السريعة.':'دي إجابة السيستم السريعة. عشان أفكر بجد في أي سؤال فعّل «مفتاح الذكاء» تحت (مرة واحدة).')+'</div>'}}}
 catch(e){it.a=esc('حصلت مشكلة وأنا بفكر: '+String(e&&e.message||e).slice(0,100))}
 it.think=false;BR.busy=false;paintChat();core('idle');
 if(voice||BR.call){BR.speaking=true;try{BR.rec&&BR.rec.stop()}catch(_){}core('talk');try{await speak(say)}catch(_){}BR.speaking=false;core('idle');if(BR.call)setTimeout(listen,300)}}
/* ---------- look: «MARASSI · NEXUS» (21/12/2026, owner: «عايز شكل كل حاجة مبهر 2050 … خيال علمي»).
   Light on old PCs: no per-frame JavaScript, only a few CSS transform/opacity animations; «lite» on weak devices and with reduced motion. */
const CSS=`#brain{--c:#43F3FF;--v:#9B6BFF;--g:#F4C46B;--r:#FF4D7D;--ok:#3DFFA8;--t:#E6F7FF;--m:#8FA9BC;--card:rgba(9,18,34,.78);--line:rgba(67,243,255,.18);
position:fixed;inset:0;z-index:9997;overflow:auto;direction:rtl;color:var(--t);background:#02040A;font-family:"Readex Pro",Alexandria,"Segoe UI",Tahoma,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overscroll-behavior:contain}
#brain *{box-sizing:border-box}#brain button{font:inherit;color:inherit;cursor:pointer}
#brain .nx-bg{position:fixed;inset:0;pointer-events:none;background:radial-gradient(1200px 700px at 80% -10%,rgba(155,107,255,.28),transparent 60%),radial-gradient(900px 600px at 0% 30%,rgba(67,243,255,.16),transparent 60%),radial-gradient(800px 500px at 60% 110%,rgba(244,196,107,.10),transparent 60%),#02040A}
#brain .nx-bg:before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(67,243,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(67,243,255,.07) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse at 50% 30%,#000 30%,transparent 75%);-webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 30%,transparent 75%)}
#brain .nx-bg:after{content:"";position:absolute;left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,transparent,var(--c),transparent);opacity:.35;animation:nxscan 9s linear infinite}
@keyframes nxscan{from{transform:translateY(0)}to{transform:translateY(100vh)}}
#brain .nx-wrap{position:relative;max-width:1320px;margin:0 auto;padding:18px 22px 90px}
#brain .nx-top{display:flex;align-items:center;gap:12px;flex-wrap:wrap;position:sticky;top:0;z-index:3;padding:10px 0;background:linear-gradient(#02040A 60%,transparent)}
#brain .nx-brand{display:flex;flex-direction:column;line-height:1.05;margin-inline-end:auto}
#brain .nx-brand b{font-family:Orbitron,"Segoe UI",system-ui,sans-serif;letter-spacing:.28em;font-size:20px;background:linear-gradient(90deg,#fff,var(--c) 40%,var(--v));-webkit-background-clip:text;background-clip:text;color:transparent;direction:ltr}
#brain .nx-brand small{color:var(--m);font-size:11px;letter-spacing:.12em;direction:ltr;text-align:right}
#brain .nx-chip{display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border:1px solid var(--line);border-radius:999px;font-size:12px;color:var(--m);background:rgba(4,12,24,.7)}
#brain .nx-chip i{width:7px;height:7px;border-radius:50%;background:var(--ok);box-shadow:0 0 10px var(--ok)}#brain .nx-chip.bad i{background:var(--r);box-shadow:0 0 10px var(--r)}#brain .nx-chip.warn i{background:var(--g);box-shadow:0 0 10px var(--g)}
#brain .nx-x{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:rgba(4,12,24,.8);font-size:18px}
#brain .nx-hero{display:grid;grid-template-columns:430px 1fr;gap:26px;align-items:center;margin:8px 0 22px}
#brain .nx-core{position:relative;width:400px;height:400px;max-width:86vw;max-height:86vw;margin:auto auto 22px}
#brain .nx-core .r{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(67,243,255,.35)}
#brain .nx-core .r1{inset:0;border-top-color:var(--c);border-left-color:transparent;animation:nxspin 14s linear infinite}
#brain .nx-core .r2{inset:8.5%;border:2px dashed rgba(155,107,255,.55);animation:nxspin 22s linear infinite reverse}
#brain .nx-core .r3{inset:17%;border:1px solid rgba(244,196,107,.45);border-bottom-color:transparent;animation:nxspin 9s linear infinite}
#brain .nx-core .orb{position:absolute;inset:29%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#BFFBFF 8%,var(--c) 26%,#1B5BFF 55%,#160A3A 80%);box-shadow:0 0 40px rgba(67,243,255,.55),0 0 110px rgba(155,107,255,.35),inset 0 0 30px rgba(255,255,255,.25)}
#brain .nx-core .orb:after{content:"";position:absolute;inset:-14px;border-radius:50%;border:2px solid rgba(67,243,255,.25);opacity:0}
#brain .nx-core .lbl{position:absolute;left:0;right:0;bottom:-6px;text-align:center;font-size:11px;letter-spacing:.3em;color:var(--m);direction:ltr}
#brain .nx-core.listen .orb{background:radial-gradient(circle at 35% 30%,#fff 0,#FFD5E2 8%,var(--r) 30%,#7A1BFF 65%,#1A0630 85%)}
#brain .nx-core.listen .orb:after,#brain .nx-core.talk .orb:after{animation:nxping 1.4s ease-out infinite}
#brain .nx-core.think .r1{animation-duration:2.2s}#brain .nx-core.think .r3{animation-duration:1.6s}#brain .nx-core.think .orb{animation:nxbreath 1.2s ease-in-out infinite}
#brain .nx-core.talk .orb{background:radial-gradient(circle at 35% 30%,#fff 0,#FFF2C9 8%,var(--g) 30%,#FF7A1B 65%,#2A0F06 85%)}
#brain .nx-core .tk{position:absolute;inset:-4%;border-radius:50%;background:repeating-conic-gradient(rgba(67,243,255,.55) 0 .6deg,transparent .6deg 6deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 9px),#000 calc(100% - 8px));mask:radial-gradient(farthest-side,transparent calc(100% - 9px),#000 calc(100% - 8px));animation:nxspin 40s linear infinite reverse;opacity:.7}
#brain .nx-core .hu{position:absolute;inset:-9%;border-radius:50%;border:2px solid transparent;border-top-color:rgba(155,107,255,.8);border-right-color:rgba(155,107,255,.25);animation:nxspin 7s cubic-bezier(.6,.1,.4,.9) infinite}
#brain .nx-core .hu2{inset:-13%;border-top-color:transparent;border-bottom-color:rgba(67,243,255,.6);border-left-color:rgba(67,243,255,.15);animation-duration:11s;animation-direction:reverse}
#brain .nx-core .gl{position:absolute;inset:14%;border-radius:50%;background:radial-gradient(circle,rgba(67,243,255,.22),transparent 68%);animation:nxglow 3.5s ease-in-out infinite}
#brain .nx-core{--lv:0}#brain .nx-core .orb{animation:nxbreath 4.5s ease-in-out infinite}
#brain .nx-core .o{position:absolute;inset:2.3%;border-radius:50%;animation:nxspin 8s linear infinite}#brain .nx-core .o2{inset:10.8%;animation-duration:12s;animation-direction:reverse}#brain .nx-core .o3{inset:19.2%;animation-duration:5.5s}
#brain .nx-core .o s{position:absolute;top:-4px;left:50%;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:#BFFBFF;box-shadow:0 0 10px var(--c),0 0 22px var(--c)}#brain .nx-core .o2 s{background:#D9C8FF;box-shadow:0 0 10px var(--v),0 0 22px var(--v)}#brain .nx-core .o3 s{width:6px;height:6px;margin-left:-3px;top:-3px;background:#FFE7B0;box-shadow:0 0 10px var(--g)}
#brain .nx-core .vw{position:absolute;inset:24%;border-radius:50%;border:2px solid var(--r);box-shadow:0 0 18px rgba(255,77,125,.6);opacity:0;transform:scale(calc(1 + var(--lv)*.5));transition:transform .1s linear,opacity .3s}
#brain .nx-core .sw{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(155,107,255,0) 0 70%,rgba(155,107,255,.55) 97%,rgba(155,107,255,0));opacity:0;transition:opacity .3s}
#brain .nx-core.listen .vw{opacity:.9}#brain .nx-core.listen .orb{animation:none;transform:scale(calc(1 + var(--lv)*.16));transition:transform .1s linear}#brain .nx-core.listen .o s{background:#FFD5E2;box-shadow:0 0 12px var(--r)}
#brain .nx-core.think .sw{opacity:1;animation:nxspin 1.1s linear infinite}#brain .nx-core.think .o{animation-duration:1.8s}
#brain .nx-core.talk .orb{animation:nxbreath .55s ease-in-out infinite}#brain .nx-core.talk .o s{background:#FFE7B0;box-shadow:0 0 12px var(--g)}
#brain .nx-core .lbl:after{content:" · ONLINE";color:var(--ok)}#brain .nx-core.listen .lbl:after{content:" · LISTENING";color:var(--r)}#brain .nx-core.think .lbl:after{content:" · THINKING";color:#C7A8FF}#brain .nx-core.talk .lbl:after{content:" · SPEAKING";color:var(--g)}
#brain.fresh .nx-kpi,#brain.fresh .nx-card,#brain.fresh .nx-hi{animation:nxin .7s cubic-bezier(.2,.8,.2,1) both}#brain.fresh .nx-kpi:nth-child(2){animation-delay:.06s}#brain.fresh .nx-kpi:nth-child(3){animation-delay:.12s}#brain.fresh .nx-kpi:nth-child(4){animation-delay:.18s}#brain.fresh .nx-kpi:nth-child(5){animation-delay:.24s}#brain.fresh .nx-kpi:nth-child(6){animation-delay:.3s}#brain.fresh .nx-card{animation-delay:.25s}
@keyframes nxin{from{opacity:0;transform:translateY(18px) scale(.98)}to{opacity:1;transform:none}}
@keyframes nxspin{to{transform:rotate(360deg)}}@keyframes nxping{from{transform:scale(.9);opacity:.9}to{transform:scale(1.5);opacity:0}}@keyframes nxbreath{50%{transform:scale(1.06)}}
#brain .nx-h1{margin:0 0 6px;font-size:30px;font-weight:600;line-height:1.3;color:#fff;-webkit-text-fill-color:#fff;text-shadow:0 0 24px rgba(67,243,255,.35)}#brain .nx-h1 em{font-style:normal;-webkit-text-fill-color:transparent;background:linear-gradient(90deg,var(--c),var(--v));-webkit-background-clip:text;background-clip:text;color:transparent}
#brain .nx-hi p{margin:0 0 14px;color:#B9D6E6;font-size:15px;line-height:1.8}
#brain .nx-ask{display:flex;align-items:center;gap:10px;padding:8px;border-radius:20px;background:linear-gradient(rgba(6,14,28,.92),rgba(6,14,28,.92)) padding-box,linear-gradient(90deg,var(--c),var(--v),var(--g)) border-box;border:1.5px solid transparent;box-shadow:0 0 34px rgba(67,243,255,.15)}
#brain .nx-ask input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:var(--t);font:inherit;font-size:17px;padding:10px 12px}
#brain .nx-ask input::placeholder{color:#6C8799}
#brain .nx-send{height:48px;padding:0 20px;border-radius:14px;border:0;background:linear-gradient(135deg,var(--c),var(--v));color:#02040A!important;font-weight:700}
#brain .nx-mic{position:relative;width:62px;height:62px;border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 50% 38%,#173055,#050A15 72%);display:grid;place-items:center;flex:none;isolation:isolate;-webkit-tap-highlight-color:transparent;touch-action:manipulation;-webkit-user-select:none;user-select:none;transition:transform .15s;--lv:0}
#brain .nx-mic>*{pointer-events:none}#brain .nx-mic:active{transform:scale(.9)}
#brain .nx-mic .mq-r{position:absolute;inset:-3px;border-radius:50%;background:conic-gradient(from 0deg,var(--c),var(--v),var(--g),rgba(67,243,255,0) 64%,var(--c));-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));mask:radial-gradient(farthest-side,transparent calc(100% - 3px),#000 calc(100% - 2.5px));animation:nxspin 4.5s linear infinite;z-index:-1}
#brain .nx-mic .mq-g{position:absolute;inset:4px;border-radius:50%;background:radial-gradient(circle,rgba(67,243,255,.42),rgba(155,107,255,.12) 55%,transparent 72%);animation:nxglow 2.8s ease-in-out infinite;z-index:-1}
#brain .nx-mic .mq-i{width:32px;height:32px;transition:transform .25s,opacity .25s;filter:drop-shadow(0 0 6px rgba(67,243,255,.75))}
#brain .nx-mic .mq-eq{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:3px;opacity:0;transition:opacity .2s}
#brain .nx-mic .mq-eq b{display:block;width:4px;height:28px;border-radius:3px;background:linear-gradient(#fff,var(--r) 55%,var(--v));transform:scaleY(calc(.16 + var(--lv)*.84));transition:transform .1s linear}
#brain .nx-mic .mq-eq b:nth-child(1),#brain .nx-mic .mq-eq b:nth-child(5){height:14px}#brain .nx-mic .mq-eq b:nth-child(2),#brain .nx-mic .mq-eq b:nth-child(4){height:22px;transform:scaleY(calc(.2 + var(--lj,.5)*var(--lv)*.8))}
#brain .nx-mic:before,#brain .nx-mic:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1.5px solid rgba(67,243,255,.5);opacity:0}
#brain .nx-mic.on{background:radial-gradient(circle at 50% 38%,#3A1030,#0A0510 72%);box-shadow:0 0 34px rgba(255,77,125,.55)}#brain .nx-mic.on .mq-i{opacity:0;transform:scale(.5)}#brain .nx-mic.on .mq-eq{opacity:1}
#brain .nx-mic.on .mq-r{animation-duration:1.1s;background:conic-gradient(from 0deg,var(--r),var(--v),rgba(255,77,125,0) 62%,var(--r))}#brain .nx-mic.on .mq-g{background:radial-gradient(circle,rgba(255,77,125,.5),transparent 70%)}
#brain .nx-mic.on:before{animation:nxping 1.3s ease-out infinite;border-color:var(--r)}#brain .nx-mic.on:after{animation:nxping 1.3s .65s ease-out infinite;border-color:var(--v)}
#brain .nx-mic.wait .mq-r{animation-duration:.7s}
@keyframes nxglow{50%{opacity:.45;transform:scale(.84)}}
#brain .nx-sugg{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#brain .nx-sugg button{border:1px solid var(--line);background:rgba(67,243,255,.06);border-radius:999px;padding:7px 13px;font-size:13px;color:#BFEFFF}
#brain .nx-sugg button:hover{background:rgba(67,243,255,.14)}
#brain .nx-chat{margin-top:14px;display:flex;flex-direction:column;gap:10px;max-height:520px;overflow:auto;padding-inline-end:4px}
#brain .nx-q{align-self:flex-start;background:rgba(155,107,255,.16);border:1px solid rgba(155,107,255,.35);padding:9px 14px;border-radius:16px 16px 16px 4px;max-width:85%}
#brain .nx-a{align-self:flex-end;background:var(--card);border:1px solid var(--line);padding:13px 16px;border-radius:16px 16px 4px 16px;max-width:96%;line-height:1.95;font-size:15px}
#brain .nx-a b{color:#fff}#brain .nx-note{margin-top:8px;font-size:12px;color:var(--m)}
#brain .nx-ref{display:inline-flex;align-items:center;gap:3px;margin:0 2px;padding:1px 9px;border-radius:8px;border:1px solid rgba(244,196,107,.55);background:rgba(244,196,107,.10);color:var(--g)!important;font-weight:700;font-variant-numeric:tabular-nums}
#brain .nx-ref.bk{border-color:rgba(67,243,255,.55);background:rgba(67,243,255,.1);color:var(--c)!important;direction:ltr}#brain .nx-ref i{font-style:normal;font-size:10px;opacity:.75}
#brain .nx-btn,#brain .bz-btn{display:inline-block;margin-top:8px;padding:9px 16px;border-radius:12px;border:1px solid var(--g);background:rgba(244,196,107,.12);color:var(--g)!important;font-weight:700}
#brain .nx-think{display:inline-flex;gap:5px;align-items:center;color:var(--m)}#brain .nx-think i{width:7px;height:7px;border-radius:50%;background:var(--c);animation:nxbreath .9s infinite}#brain .nx-think i:nth-child(2){animation-delay:.15s}#brain .nx-think i:nth-child(3){animation-delay:.3s}
#brain .nx-cur:after{content:"▍";color:var(--c);animation:nxblink 1s steps(2) infinite}@keyframes nxblink{50%{opacity:0}}
#brain .nx-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px;margin-bottom:16px}
#brain .nx-kpi{position:relative;text-align:right;padding:14px 14px 12px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(160deg,rgba(14,30,54,.9),rgba(6,12,24,.9));overflow:hidden}
#brain .nx-kpi:before{content:"";position:absolute;inset:0 0 auto 0;height:2px;background:linear-gradient(90deg,transparent,var(--k,var(--c)),transparent)}
#brain .nx-kpi:hover{border-color:rgba(67,243,255,.5);box-shadow:0 0 24px rgba(67,243,255,.15)}
#brain .nx-kpi small{display:block;color:var(--m);font-size:12px;min-height:30px}#brain .nx-kpi b{display:block;font-size:25px;font-weight:700;letter-spacing:.01em;font-variant-numeric:tabular-nums;color:#fff;margin-top:4px;direction:ltr;text-align:right}
#brain .nx-kpi b u{text-decoration:none;font-size:13px;color:var(--m);margin-inline-start:4px}#brain .nx-kpi span{display:block;font-size:11.5px;color:var(--m);margin-top:4px}
#brain .nx-kpi.gold{--k:var(--g)}#brain .nx-kpi.red{--k:var(--r)}#brain .nx-kpi.red b{color:#FFB3C6}#brain .nx-kpi.vio{--k:var(--v)}#brain .nx-kpi.ok{--k:var(--ok)}
#brain .nx-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px}
#brain .nx-card{grid-column:span 6;border-radius:20px;border:1px solid var(--line);background:var(--card);padding:16px 16px 14px;position:relative;content-visibility:auto;contain-intrinsic-size:400px}
#brain .nx-card.w{grid-column:span 12}#brain .nx-card.t{grid-column:span 4}#brain .nx-card.e{grid-column:span 8}
#brain .nx-h{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:15px;font-weight:700;color:#fff}#brain .nx-h:before{content:"";width:8px;height:8px;border-radius:2px;background:var(--c);box-shadow:0 0 10px var(--c);transform:rotate(45deg)}
#brain .nx-h small{margin-inline-start:auto;font-weight:400;color:var(--m);font-size:12px}
#brain .nx-row{display:flex;align-items:center;gap:10px;padding:8px 6px;border-bottom:1px solid rgba(67,243,255,.08);font-size:14px}#brain .nx-row:last-child{border-bottom:0}
#brain .nx-row .n{margin-inline-start:auto;font-weight:700;font-variant-numeric:tabular-nums;direction:ltr}
#brain .nx-row[data-brop],#brain .nx-row[data-brd],#brain [data-brd]{cursor:pointer}#brain .nx-row[data-brop]:hover,#brain .nx-row[data-brd]:hover{background:rgba(67,243,255,.06)}
#brain .nx-st{display:grid;grid-template-columns:auto 1fr auto;gap:6px 12px;align-items:start;padding:12px;border-radius:16px;border:1px solid rgba(67,243,255,.12);background:rgba(3,8,16,.6);margin-bottom:10px}
#brain .nx-st .tag{grid-row:span 3;writing-mode:vertical-rl;transform:rotate(180deg);font-size:11px;letter-spacing:.1em;color:var(--v);border-inline-start:2px solid var(--v);padding:0 4px}
#brain .nx-st .t{font-weight:600;line-height:1.7}#brain .nx-st .a{color:#B9D6E6;font-size:13.5px;line-height:1.7}#brain .nx-st .e{grid-row:span 2;align-self:center;color:var(--g);font-weight:700;font-size:13px;text-align:left;max-width:170px}
#brain .nx-st .bt{grid-column:2/4;display:flex;gap:8px;flex-wrap:wrap}#brain .nx-st .bt button,#brain .nx-mini,#brain .bz-mini{border:1px solid var(--line);background:rgba(67,243,255,.07);border-radius:10px;padding:5px 11px;font-size:12.5px}
#brain .nx-pl svg{width:100%;height:auto;display:block}#brain .nx-pl{overflow:hidden}
#brain .nx-pl .gb{transform-box:fill-box;transform-origin:50% 100%}#brain .nx-pl .gn{transform-box:fill-box;transform-origin:50% 0}
#brain .nx-pl.nx-in .gb,#brain .nx-pl.nx-in .gn{animation:nxgrow .9s cubic-bezier(.2,.9,.2,1) both}#brain .nx-pl.nx-in .gl2{animation:nxfade .6s .7s both}
@keyframes nxgrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}@keyframes nxfade{from{opacity:0}to{opacity:1}}
#brain .nx-pl .shine{position:absolute;top:44px;bottom:60px;left:0;width:18%;background:linear-gradient(90deg,transparent,rgba(67,243,255,.10),transparent);animation:nxshine 5s linear infinite;pointer-events:none}@keyframes nxshine{from{transform:translateX(-120%)}to{transform:translateX(650%)}}
#brain .nx-pl .cur{animation:nxcur 1.6s ease-in-out infinite}@keyframes nxcur{50%{opacity:.35}}
#brain .nx-in .nx-days i{animation:nxpop .5s both}@keyframes nxpop{from{opacity:0;transform:scaleY(.2)}to{opacity:1;transform:none}}
#brain .nx-days{position:relative}#brain .nx-occ .scan{grid-column:2;height:0;position:relative}#brain .nx-occ .scan:after{content:"";position:absolute;top:-58px;height:56px;width:3%;right:0;background:linear-gradient(90deg,transparent,rgba(244,196,107,.35),transparent);animation:nxscan2 7s linear infinite;pointer-events:none}@keyframes nxscan2{from{transform:translateX(0)}to{transform:translateX(-3300%)}}
#brain .nx-days i.bk{animation:none}#brain .nx-days i.we{animation:nxwe 2.4s ease-in-out infinite}@keyframes nxwe{50%{box-shadow:inset 0 0 0 1px rgba(255,77,125,.25)}}
#brain .nx-in .nx-bar i{animation:nxbar 1.1s cubic-bezier(.2,.9,.2,1) both;transform-origin:100% 50%}@keyframes nxbar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
#brain .nx-kpi:after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.06),transparent);animation:nxkpi 6s ease-in-out infinite;pointer-events:none}#brain .nx-kpi:nth-child(2n):after{animation-delay:1.5s}#brain .nx-kpi:nth-child(3n):after{animation-delay:3s}@keyframes nxkpi{0%,60%{transform:translateX(0)}100%{transform:translateX(380%)}}#brain .nx-pl g[data-brd]:hover rect{filter:brightness(1.35)}
#brain .nx-legend{display:flex;gap:14px;font-size:12px;color:var(--m);margin-top:6px;flex-wrap:wrap}#brain .nx-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:5px;vertical-align:-1px}
#brain .nx-occ{display:grid;grid-template-columns:70px 1fr;gap:8px 10px;align-items:center;font-size:12px}
#brain .nx-days{display:grid;grid-template-columns:repeat(90,minmax(0,1fr));gap:2px;direction:rtl}
#brain .nx-days i{display:block;height:24px;border-radius:3px;background:rgba(143,169,188,.10)}
#brain .nx-days i.we{background:rgba(255,77,125,.18);box-shadow:inset 0 0 0 1px rgba(255,77,125,.6);cursor:pointer}#brain .nx-days i.bk{background:linear-gradient(var(--c),#1B8CFF);box-shadow:0 0 6px rgba(67,243,255,.6);cursor:pointer}#brain .nx-days i.bk.wd{background:rgba(67,243,255,.45);box-shadow:none}#brain .nx-days i.rm{outline:1px solid rgba(155,107,255,.7)}
#brain .nx-days i.m1{margin-inline-start:6px}
#brain .nx-bar{height:10px;border-radius:6px;background:rgba(143,169,188,.12);overflow:hidden;margin-top:6px}#brain .nx-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--c),var(--v));border-radius:6px}
#brain .nx-radar{position:relative;width:100%;aspect-ratio:1;max-width:330px;margin:0 auto;border-radius:50%;background:radial-gradient(circle,rgba(67,243,255,.08),transparent 70%);border:1px solid rgba(67,243,255,.25)}
#brain .nx-radar:before,#brain .nx-radar:after{content:"";position:absolute;border-radius:50%;border:1px dashed rgba(67,243,255,.18)}#brain .nx-radar:before{inset:16%}#brain .nx-radar:after{inset:33%}
#brain .nx-radar .sw{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(67,243,255,0) 0 72%,rgba(67,243,255,.12) 88%,rgba(67,243,255,.55) 99.6%,rgba(190,255,255,.9) 100%);animation:nxspin 6s linear infinite}
#brain .nx-radar .rg{position:absolute;inset:0;border-radius:50%;border:1px solid rgba(67,243,255,.5);animation:nxrg 3s ease-out infinite;pointer-events:none}#brain .nx-radar .rg2{animation-delay:1.5s}
@keyframes nxrg{from{transform:scale(.05);opacity:.9}to{transform:scale(1);opacity:0}}
#brain .nx-radar .p:before{content:"";position:absolute;inset:-5px;border-radius:50%;border:2px solid currentColor;opacity:0;animation:nxblip 6s linear infinite;animation-delay:inherit}@keyframes nxblip{0%{transform:scale(.6);opacity:1}14%{transform:scale(2.2);opacity:0}100%{opacity:0}}
#brain .nx-radar .x{position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(67,243,255,.12)}#brain .nx-radar .y{position:absolute;top:50%;left:0;right:0;height:1px;background:rgba(67,243,255,.12)}
#brain .nx-radar .p{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;box-shadow:0 0 10px currentColor;background:currentColor}
#brain .nx-radar .p span{position:absolute;top:12px;left:50%;transform:translateX(-50%);white-space:nowrap;font-size:10.5px;color:#CFE9F5;text-shadow:0 0 4px #000}
#brain .nx-in{width:100%;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:rgba(2,6,14,.9);color:var(--t);font:inherit;margin:4px 0}
#brain .nx-steps{margin:0 0 10px;padding-inline-start:20px;line-height:2;color:#CFE9F5;font-size:14px}#brain .nx-steps a{color:var(--c)}
#brain .nx-dr{position:fixed;inset:0 auto 0 0;width:min(520px,100%);z-index:5;background:rgba(4,9,19,.97);border-inline-end:1px solid rgba(67,243,255,.35);box-shadow:20px 0 60px rgba(0,0,0,.6);padding:18px;overflow:auto;transform:translateX(-102%);transition:transform .28s ease}
#brain .nx-dr.on{transform:none}#brain .nx-dr h3{margin:0 0 4px;font-size:17px}#brain .nx-dr .s{color:var(--m);font-size:12.5px;margin-bottom:12px;line-height:1.7}
#brain .nx-dr .rw{display:flex;gap:10px;align-items:center;padding:9px 6px;border-bottom:1px solid rgba(67,243,255,.08);font-size:13.5px;line-height:1.6}#brain .nx-dr .rw.h{color:var(--c);font-weight:700;border-bottom-color:rgba(67,243,255,.3);margin-top:8px}#brain .nx-dr .rw.sub{color:var(--m);font-size:12.5px}
#brain .nx-dr .rw .n{margin-inline-start:auto;font-weight:700;direction:ltr;font-variant-numeric:tabular-nums}#brain .nx-dr .rw[data-brop]{cursor:pointer}#brain .nx-dr .rw[data-brop]:hover{background:rgba(67,243,255,.07)}
#brain .neg{color:#FF8FA9!important}#brain .pos{color:#9CFFD5!important}#brain .gold,#brain .bz-gold{color:var(--g)}#brain .bz-bad{color:#FF8FA9}
#brain .bz-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:6px 0;border-bottom:1px solid rgba(67,243,255,.08)}#brain .bz-sub{color:#A9C3D3;font-size:13px}
#brain.lite .nx-core .gl,#brain.lite .nx-mic .mq-g{animation:none}#brain.lite .nx-core .r1{animation-duration:24s}#brain.lite .nx-core .tk{animation:none}
/* the owner asked for motion: with «reduce motion» on, the slow turning stays and only pulses, flashes and sweeps stop */
@media (prefers-reduced-motion:reduce){#brain .nx-core .orb,#brain .nx-radar .p:before,#brain .nx-radar .rg,#brain .nx-kpi:after,#brain .nx-days i,#brain .nx-occ .scan:after,#brain .nx-mic:before,#brain .nx-mic:after,#brain .nx-mic .mq-g,#brain .nx-bg:after,#brain .nx-pl .shine,#brainbtn,#brainbtn .p{animation:none!important}}
@media (max-width:980px){#brain .nx-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}#brain .nx-card,#brain .nx-card.t,#brain .nx-card.e{grid-column:span 12}}
@media (max-width:700px){#brain .nx-wrap{padding:10px 12px 90px}#brain .nx-hero{grid-template-columns:1fr;gap:6px}#brain .nx-core{width:300px;height:300px}
 #brain .nx-h1{font-size:21px;text-align:center}#brain .nx-hi p{text-align:center;font-size:14px}#brain .nx-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}#brain .nx-kpi b{font-size:20px}#brain .nx-brand b{font-size:15px}
 #brain .nx-ask input{font-size:16px}#brain .nx-send{padding:0 14px}#brain .nx-mic{width:50px;height:50px}#brain .nx-days i{height:20px}#brain .nx-st{grid-template-columns:1fr}#brain .nx-st .tag{writing-mode:initial;transform:none;grid-row:auto;border:0;padding:0}#brain .nx-st .e{grid-row:auto;text-align:right;max-width:none}#brain .nx-st .bt{grid-column:auto}}
#brainbtn{position:fixed;left:16px;bottom:16px;z-index:9996;width:60px;height:60px;border-radius:50%;border:0;padding:0;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;isolation:isolate;background:radial-gradient(circle at 35% 30%,#fff 0,#BFFBFF 7%,#43F3FF 26%,#1B5BFF 58%,#160A3A 86%);box-shadow:0 0 0 2px rgba(67,243,255,.45),0 0 26px rgba(67,243,255,.55),0 0 60px rgba(155,107,255,.35);animation:nxbb 3.6s ease-in-out infinite;transition:box-shadow .2s}
#brainbtn>*{pointer-events:none}
#brainbtn .r{position:absolute;inset:-7px;border-radius:50%;background:conic-gradient(from 0deg,#43F3FF,#9B6BFF,#F4C46B,rgba(67,243,255,0) 62%,#43F3FF);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));mask:radial-gradient(farthest-side,transparent calc(100% - 2.5px),#000 calc(100% - 2px));animation:nxspin 3.2s linear infinite;z-index:-1}
#brainbtn .o{position:absolute;inset:-12px;border-radius:50%;animation:nxspin 6s linear infinite reverse}#brainbtn .o s{position:absolute;top:-3px;left:50%;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;background:#FFE7B0;box-shadow:0 0 10px #F4C46B,0 0 18px #F4C46B}
#brainbtn .p{position:absolute;inset:-4px;border-radius:50%;border:1.5px solid rgba(67,243,255,.6);animation:nxping 2.6s ease-out infinite}
#brainbtn.drag{cursor:grabbing;animation:none;transform:scale(1.12);box-shadow:0 0 0 2px #F4C46B,0 0 40px rgba(244,196,107,.7)}
@keyframes nxbb{50%{transform:scale(1.06)}}
#brainbtn.has:before{content:"";position:absolute;top:2px;right:2px;width:14px;height:14px;border-radius:50%;background:#FF4D7D;box-shadow:0 0 10px #FF4D7D;border:2px solid #02040A}
@media print{#brain,#brainbtn{display:none!important}}`;
function css(){if(document.getElementById('bzcss'))return;const s=document.createElement('style');s.id='bzcss';s.textContent=CSS;document.head.appendChild(s)}
const MIC='<i class="mq-r"></i><i class="mq-g"></i><span class="mq-eq"><b></b><b></b><b></b><b></b><b></b></span><svg class="mq-i" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="nxmg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2FFFF"/><stop offset=".45" stop-color="#43F3FF"/><stop offset="1" stop-color="#9B6BFF"/></linearGradient></defs><rect x="18" y="6.5" width="12" height="21.5" rx="6" fill="url(#nxmg)"/><path d="M21.5 12h5M21.5 16h5" stroke="#06101F" stroke-width="1.4" stroke-linecap="round" opacity=".45"/><path d="M12 23a12 12 0 0 0 24 0" fill="none" stroke="url(#nxmg)" stroke-width="2.6" stroke-linecap="round"/><path d="M24 35v6" stroke="url(#nxmg)" stroke-width="2.6" stroke-linecap="round"/><path d="M6.5 20.5v5M41.5 20.5v5M2.5 22v2M45.5 22v2" stroke="#43F3FF" stroke-width="2" stroke-linecap="round" opacity=".75"/></svg>';
const num=v=>ntM(Math.round(+v||0));
function countUp(root){try{root.querySelectorAll('.nx-kpi b').forEach(b=>{const t=b.firstChild;if(!t||t.nodeType!=3)return;const f=t.nodeValue,v=+f.replace(/[^\d.-]/g,'');if(!isFinite(v)||Math.abs(v)<20)return;let i=0;const N=16,st=()=>{i++;if(!t.isConnected)return;const e=1-Math.pow(1-i/N,3);t.nodeValue=i>=N?f:num(Math.round(v*e));if(i<N)setTimeout(st,40)};st()})}catch(_){}}
function lvSet(x){const v=String(Math.round(Math.max(0,Math.min(1,x))*100)/100);if(!V.lvEl||!(V.lvEl[0]&&V.lvEl[0].isConnected))V.lvEl=[document.querySelector('#brain .nx-mic'),document.getElementById('nxcore')];for(const e of V.lvEl)if(e){e.style.setProperty('--lv',v);e.style.setProperty('--lj',String(.4+Math.random()*.6))}}
/* charts animate the first time they come into view (one observer, no per-frame JavaScript) */
function ioObs(){try{const root=document.getElementById('brain');if(!root)return;const L=root.querySelectorAll('.nx-card:not(.nx-in)');if(!('IntersectionObserver' in window)){L.forEach(c=>c.classList.add('nx-in'));return}
 if(!BR.io||BR.ioRoot!==root){try{BR.io&&BR.io.disconnect()}catch(_){}BR.ioRoot=root;BR.io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('nx-in');BR.io.unobserve(e.target)}}),{root,threshold:.15})}
 L.forEach(c=>BR.io.observe(c))}catch(_){}}
/* system health shared between devices: each device saves a tiny state (errors caught today and which screens, printer answer on office PCs); the owner's brain reads them. No customer data. */
const ldt=d=>{const x=new Date(d),p=n=>String(n).padStart(2,'0');return x.getFullYear()+'-'+p(x.getMonth()+1)+'-'+p(x.getDate())};
function hbState(){const T=today(),ua=navigator.userAgent,E=(window.__errs||[]).filter(e=>ldt(e.t)==T);const s={k:String(typeof devKey=='function'?devKey():'x'),d:T,dev:/Electron/.test(ua)?'pc':/iPhone|iPad/.test(ua)?'iphone':/Android/.test(ua)?'android':'browser',e:E.length,es:[...new Set(E.map(x=>x.screen))].slice(0,4)};
 try{s.nm=String(typeof meName=='function'?meName():'').slice(0,30)}catch(_){}try{if(typeof PRNH!='undefined'&&PRNH.t)s.p=PRNH.down?'down':'ok'}catch(_){}return s}
let HBL='',HBT=0;
function hbPush(){try{if(typeof db=='undefined'||!db||!navigator.onLine)return;const s=hbState(),k=JSON.stringify(s);if(k==HBL&&Date.now()-HBT<30*60e3)return;HBL=k;HBT=Date.now();s.at=new Date().toISOString();db.doc('diag/h_'+String(typeof devKey=='function'?devKey():'x').replace(/[^a-zA-Z0-9]/g,'_')).set({j:JSON.stringify(s)}).catch(()=>{})}catch(_){}}
setTimeout(()=>{hbPush();setInterval(hbPush,5*60e3)},60e3);
function hbLoad(){if(BR.hbAt&&Date.now()-BR.hbAt<60e3)return;BR.hbAt=Date.now();try{db.collection('diag').get().then(q=>{const L=[];q.docs.forEach(d=>{if(!/^h_/.test(d.id))return;try{L.push(JSON.parse((d.data()||{}).j||'{}'))}catch(_){}});BR.hb=L;repaint()}).catch(()=>{})}catch(_){}}
function sysHealth(){const r=health().filter(x=>!/الطابعة/.test(x.t)),T=today(),now=Date.now(),L=(BR.hb||[]).filter(x=>x&&x.at),me=hbState();
 const E=L.filter(x=>x.d==T&&x.k!=me.k).concat([me]),ne=E.reduce((a,x)=>a+(+x.e||0),0),sc=[...new Set([].concat(...E.map(x=>x.es||[])))].map(h=>RT[String(h).replace('#','')]||(h=='#home'||!h?'الرئيسية':String(h).replace('#',''))).slice(0,3);
 r.unshift(ne?{ok:0,t:ne+' عطل النهارده في: '+sc.join('، ')+' (اتبعت تقرير ليا وهيتصلّح)'}:{ok:1,t:'مفيش أعطال النهارده على أي جهاز'});
 const P=L.filter(x=>x.p&&now-Date.parse(x.at)<45*60e3).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 r.push(P.some(x=>x.p=='down')?{ok:0,t:'الطابعة مش بترد على '+(P.find(x=>x.p=='down').nm||'كمبيوتر المكتب')}:P.length?{ok:1,t:'الطابعة شغالة ('+(P[0].nm||'كمبيوتر المكتب')+'، '+Math.max(1,Math.round((now-Date.parse(P[0].at))/60e3))+' دقيقة)'}:{ok:1,t:'الطابعة: مفيش كمبيوتر مكتب فاتح دلوقتي يقول حالتها'});
 let wa=0;try{wa=(typeof tasks=='function'?tasks():[]).filter(x=>x&&/واتساب|اتبعت/.test(String(x.t||''))&&/تنبيهات السيستم/.test(String(x.g||''))).length}catch(_){}
 const off=typeof NTF!='undefined'&&NTF&&NTF.sendOff;r.push(off?{ok:0,t:'إرسال الواتساب الأوتوماتيك واقف'}:wa?{ok:0,t:wa+' رسالة واتساب ما اتبعتتش (في الجرس)'}:{ok:1,t:'إرسال الواتساب شغال'});
 return r}
function kpi(x,cls,sub){if(!x)return '';return '<button type="button" class="nx-kpi '+(cls||'')+'" data-brd="'+x.d+'"><small>'+esc(x.t)+'</small><b>'+esc(num(x.v))+(x.u?'<u>'+esc(x.u=='%'?'%':x.u)+'</u>':'')+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</button>'}
function plSvg(M){if(!M.length)return '';const W=760,P=26,mxP=Math.max(1,...M.map(r=>Math.max(r.rev,r.net))),mxN=Math.max(0,...M.map(r=>-Math.min(0,r.net))),PH=170,NH=mxN?Math.max(30,Math.min(90,PH*mxN/mxP)):0,y0=22+PH,H=y0+NH+58,bw=(W-2*P)/M.length,sp=v=>v/mxP*PH,sn=v=>mxN?v/mxN*NH:0;
 return '<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="المكسب والخسارة بالشهر"><defs><linearGradient id="nxr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#43F3FF"/><stop offset="1" stop-color="#1B5BFF" stop-opacity=".5"/></linearGradient><linearGradient id="nxn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4C46B"/><stop offset="1" stop-color="#FF7A1B" stop-opacity=".55"/></linearGradient><pattern id="nxe" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3" height="6" fill="rgba(255,255,255,.18)"/></pattern></defs>'
 +'<line x1="'+P+'" x2="'+(W-P)+'" y1="'+y0+'" y2="'+y0+'" stroke="rgba(143,169,188,.35)"/>'
 +M.map((r,i)=>{const x=P+i*bw+bw*.14,w=bw*.34,hr=sp(Math.max(0,r.rev)),neg=r.net<0,hn=neg?sn(-r.net):sp(r.net),d=drMonth(r),ly=y0+NH+34;
  return '<g data-brd="'+d+'" style="cursor:pointer"><title>'+esc(mLbl2(r.ym)+': إيراد '+num(r.rev)+' · صافي '+num(r.net))+'</title><rect x="'+(P+i*bw+2)+'" y="4" width="'+(bw-4)+'" height="'+(H-8)+'" fill="transparent"/><rect x="'+x+'" y="'+(y0-hr)+'" width="'+w+'" height="'+hr+'" rx="4" fill="url(#nxr)" class="gb" style="animation-delay:'+(i*.07).toFixed(2)+'s"/>'+(r.est?'<rect x="'+x+'" y="'+(y0-hr)+'" width="'+w+'" height="'+hr+'" rx="4" fill="url(#nxe)"/>':'')
  +'<rect x="'+(x+w+3)+'" y="'+(neg?y0:y0-hn)+'" width="'+w+'" height="'+Math.max(2,hn)+'" rx="4" fill="'+(neg?'#FF4D7D':'url(#nxn)')+'" opacity="'+(r.kind=='fc'?.75:1)+'" class="'+(neg?'gn':'gb')+(r.kind=='cur'?' cur':'')+'" style="animation-delay:'+(i*.07+.12).toFixed(2)+'s"/>'
  +'<text x="'+(x+w)+'" y="'+(neg?y0+hn+13:Math.max(14,y0-Math.max(hr,hn)-6))+'" text-anchor="middle" font-size="11" fill="'+(neg?'#FF8FA9':'#F4C46B')+'" font-weight="700" class="gl2">'+(neg?'−':'')+esc(num(Math.abs(r.net)/1000))+'k</text>'
  +'<text x="'+(x+w)+'" y="'+ly+'" text-anchor="middle" font-size="12" fill="#CFE9F5">'+esc(mLbl2(r.ym))+'</text><text x="'+(x+w)+'" y="'+(ly+15)+'" text-anchor="middle" font-size="10.5" fill="'+(r.kind=='fc'?'#B08BFF':r.kind=='cur'?'#43F3FF':'#8FA9BC')+'">'+(r.kind=='fc'?'توقع':r.kind=='cur'?'الحالي':'فعلي')+' · '+r.n+' فرح'+(ramadanIn(r.ym)?' · رمضان':'')+'</text></g>'}).join('')+'</svg>'}
function occMap(){const T=today(),D=[...Array(90)].map((_,i)=>addD(T,i));const row=h=>D.map((d,i)=>{const w=new Date(d+'T12:00:00').getDay(),we=w==4||w==5,b=B.find(x=>x&&x.st!='ملغي'&&x.date==d&&(x.hall||'m')==h&&x.per!='d'),rm=ramadanIn(d.slice(0,7))&&(()=>{try{return new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric'}).format(new Date(d+'T12:00:00'))=='9'}catch(_){return false}})(),m1=d.slice(8)=='01'&&i;
  const tt=wdOf(d)+' '+dmy(d)+(b?' · '+(b.no||'')+' '+String(b.gn||'').split(' ')[0]:we?' · فاضي':'')+(rm?' · رمضان':'');
  return '<i class="'+(b?'bk'+(we?'':' wd'):we?'we':'')+(rm?' rm':'')+(m1?' m1':'')+'" title="'+esc(tt)+'"'+(b?' data-brop="'+esc(b.id)+'"':we?' data-brq="'+esc('أملا يوم '+dmy(d)+' في '+HALLS[h].n+' إزاي؟')+'"':'')+'></i>'}).join('');
 return '<div class="nx-occ"><span>'+esc(HALLS.m.n)+'</span><div class="nx-days">'+row('m')+'</div><span>'+esc(HALLS.l.n)+'</span><div class="nx-days">'+row('l')+'</div><span></span><i class="scan"></i></div><div class="nx-legend"><span><i style="background:#43F3FF"></i>خميس/جمعة محجوز</span><span><i style="background:rgba(255,77,125,.4);box-shadow:inset 0 0 0 1px #FF4D7D"></i>خميس/جمعة فاضي</span><span><i style="background:rgba(67,243,255,.45)"></i>محجوز يوم تاني</span><span><i style="outline:1px solid #9B6BFF;background:transparent"></i>رمضان</span><span>من النهارده لـ 90 يوم · دوس على أي يوم</span></div>'}
function radar(){const L=nearHalls(),lab=[];L.forEach(h=>{h.lb=h.me||!lab.some(o=>Math.hypot(o.x-h.x,o.y-h.y)<8);if(h.lb)lab.push(h)});
 return '<div class="nx-radar" role="img" aria-label="القاعات حوالين مراسي"><i class="x"></i><i class="y"></i><i class="rg"></i><i class="rg rg2"></i><div class="sw"></div>'+L.map(h=>'<span class="p" style="left:'+h.x.toFixed(1)+'%;top:'+h.y.toFixed(1)+'%;color:'+h.col+';animation-delay:'+(((Math.atan2(h.x-50,50-h.y)*180/Math.PI+360)%360)/60).toFixed(2)+'s" title="'+esc(h.n+' · '+h.a+' · تقييم '+h.r+' ('+h.c+') · '+h.st)+'">'+(h.lb?'<span>'+esc(h.s)+'</span>':'')+'</span>').join('')+'</div>'}
function compCard(){const L=nearHalls(),M=Array.isArray(CFG.mkh)?CFG.mkh:[],me=L.find(x=>x.me),R=BR.res;
 return '<div class="nx-card"><div class="nx-h">المنافسين حوالينا<small>تقييمات جوجل ماب · 20/12</small></div>'+radar()
 +'<div style="margin-top:10px">'+L.filter(x=>!x.me).slice(0,8).map(h=>'<div class="nx-row"><span>'+esc(h.n)+' <span class="bz-sub">· '+esc(h.a)+' · '+h.d.toFixed(1)+' كم</span></span><span class="n '+(me&&h.r>me.r?'neg':'')+'">★ '+h.r+' <span class="bz-sub">('+h.c+')</span></span></div>').join('')+'</div>'
 +(M.length?'<div class="nx-h" style="margin-top:12px">أسعار معروفة</div>'+M.map(x=>'<div class="nx-row"><span>'+esc(x.n)+' <span class="bz-sub">'+esc([x.a,x.s,x.d?dmy(x.d):''].filter(Boolean).join(' · '))+'</span></span><span class="n gold">'+(+x.p?esc(num(x.p))+' ج':'—')+'</span></div>').join(''):'')
 +'<div style="margin-top:10px"><button type="button" class="nx-btn" data-br="research">🔎 دوّر على أسعارهم في جوجل وفيسبوك</button></div>'
 +(R?(R.busy?'<div class="nx-note"><span class="nx-think"><i></i><i></i><i></i></span> بدوّر…</div>':R.err?'<div class="nx-note">'+esc(R.err)+'</div>':'<div style="margin-top:8px">'+(R.rows.length?R.rows.map((x,i)=>'<div class="nx-row"><span>'+esc(x.n)+' <span class="bz-sub">'+esc([x.k,x.d].filter(Boolean).join(' · '))+(x.u?' · <a href="'+esc(x.u)+'" target="_blank" rel="noopener noreferrer" style="color:#43F3FF">المصدر</a>':'')+'</span></span><span class="n gold">'+esc(num(x.p))+' ج</span><button type="button" class="nx-mini" data-brsv="'+i+'">احفظ</button></div>').join(''):'<div class="nx-note">ملقتش أسعار منشورة للقاعات دي. أغلبهم بيقولوا السعر في الخاص بس.</div>')+(R.src.length?'<div class="nx-note">المصادر اللي اتقرت: '+R.src.slice(0,6).map(s=>'<a href="'+esc(s.u)+'" target="_blank" rel="noopener noreferrer" style="color:#8FA9BC">'+esc(s.t||'رابط')+'</a>').join(' · ')+'</div>':'')+'</div>'):'')
 +'<details style="margin-top:10px"><summary class="bz-sub" style="cursor:pointer">سجّل سعر منافس عرفته بنفسك</summary><form id="brm"><input class="nx-in" name="n" placeholder="اسم القاعة" required><input class="nx-in" name="a" placeholder="المنطقة"><input class="nx-in" name="p" inputmode="numeric" placeholder="سعر الفرح"><input class="nx-in" name="s" placeholder="المصدر (مكالمة، فيسبوك…)"><button class="nx-btn" type="submit">حفظ</button></form></details></div>'}
function keyCard(){aiLoad();if(AI.k&&!BR.keyEdit)return '<div class="nx-card t"><div class="nx-h">محرك التفكير<small>'+(AI.st=='bad'?'المفتاح مش شغال':'شغال')+'</small></div><div class="nx-row"><span>Google Gemini</span><span class="n" style="font-size:12px;direction:ltr">'+esc(AI.m||'')+'</span></div><div class="nx-note">بيفكر في كل بياناتك ويرد على أي سؤال. مش بيشوف أرقام تليفونات ولا أرقام قومية، ومش بيحفظ أي حاجة لوحده.</div>'+(AI.err?'<div class="nx-note neg">آخر مشكلة: '+esc(String(AI.err).slice(0,90))+'</div>':'')+'<button type="button" class="nx-mini" data-br="key" style="margin-top:8px">غيّر المفتاح</button></div>';
 return '<div class="nx-card t" id="nxkey"><div class="nx-h">فعّل التفكير الحقيقي<small>مرة واحدة · مجاني</small></div><a class="nx-send" style="display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:16px;margin-bottom:10px" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">١ · افتح صفحة المفتاح في جوجل</a><div class="bz-sub" style="margin-bottom:8px;line-height:1.8">٢ · دوس <b style="direction:ltr;display:inline-block">Create API key</b> وانسخ المفتاح<br>٣ · الزقه هنا ودوس «فعّل»</div><form id="brk"><input class="nx-in" name="k" type="text" inputmode="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" data-lpignore="true" placeholder="الزق المفتاح هنا (بيبدأ بـ AIza)" required style="direction:ltr;font-size:16px"><button class="nx-btn" type="submit" style="width:100%">فعّل</button></form>'+(BR.keyMsg?'<div class="nx-note" style="font-size:14px;color:'+(BR.keyBad?'#FF8FA9':'#CFE9F5')+';font-weight:600" role="alert">'+esc(BR.keyMsg)+'</div>':'')+'</div>'}
function suggest(k){const L=[],cur=k.cur,I=k.I;if(cur)L.push('أنا كسبان كام في '+mLbl2(cur.ym)+'؟');I.slice(0,3).forEach(x=>{if(x.q&&!L.includes(x.q))L.push(x.q)});L.push('اعملي خطة الشهر الجاي بالأرقام');L.push('قارن مراسي ولامور');return L.slice(0,6)}
function hello(){const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',hourCycle:'h23'}).format(new Date());return h<12?'صباح الخير':h<17?'مساء النور':'مساء الخير'}
function dash(){const k=KB(),F=k.F,cur=k.cur,cp=cur?'m'+cur.ym.replace('-',''):'';const I=k.I;
 const kp='<div class="nx-kpis">'+kpi(F.cash,'ok','في '+k.safes.filter(x=>x.v).length+' خزن')+(cur?kpi(F[cp+'net'],F[cp+'net'].v<0?'red':'gold',cur.n+' فرح · هامش '+cur.margin+'%'):'')+kpi(F.overdue,'red',F.overdueN.v+' حجز')+kpi(F.sup,'vio','لـ '+k.sd.length+' مورد')+kpi(F.up30,'','الباقي عليهم '+num(F.due30.v)+' ج')+kpi(F.occ_m,'','لامور '+F.occ_l.v+'%')+'</div>';
 const pend='<div class="nx-card t"><div class="nx-h">مستني قرارك<small>'+k.P0.length+'</small></div>'+(k.P0.length?k.P0.map(x=>'<div class="nx-row" data-brop="'+esc(x.b.id)+'"><span>'+esc(x.t)+'</span><span class="n" style="font-size:12px">'+esc(x.b.no||'')+'</span></div>').join(''):'<div class="nx-note">✓ مفيش حاجة مستنياك</div>')+'</div>';
 const strat='<div class="nx-card e"><div class="nx-h">الاستراتيجية — أهم القرارات بالفلوس<small>من بياناتك لحد دلوقتي</small></div>'+(I.length?I.slice(0,6).map(x=>'<div class="nx-st"><span class="tag">'+esc(x.k)+'</span><div class="t">'+esc(x.t)+'</div><div class="e">'+esc(x.e)+'</div><div class="a">← '+esc(x.a)+'</div><div class="bt">'+(x.d?'<button type="button" data-brd="'+x.d+'">↗ الأرقام</button>':'')+'<button type="button" data-brq="'+esc(x.q||x.t)+'">🧠 فكّر معايا فيها</button></div></div>').join(''):'<div class="nx-note">محتاج بيانات أكتر</div>')+'</div>';
 const f=k.f,plc='<div class="nx-card w nx-pl"><div class="nx-h">المكسب والخسارة بالشهر<small>دوس على أي شهر يفتح كل فرح وكل مصروف فيه</small></div><i class="shine"></i>'+plSvg(k.M)+'<div class="nx-legend"><span><i style="background:#43F3FF"></i>الإيراد</span><span><i style="background:#F4C46B"></i>الصافي بعد كل المصاريف</span><span><i style="background:#FF4D7D"></i>خسارة</span><span><i style="background:repeating-linear-gradient(45deg,#43F3FF 0 3px,#1B5BFF 3px 6px)"></i>تقدير</span></div>'
  +'<div class="nx-kpis" style="margin:12px 0 0">'+kpi(F.margin,'gold')+kpi(F.perW,'')+kpi(F.be,'vio','فرح في الشهر يغطي الثابت')+kpi(F.disc,'red')+kpi(F.inMonth,'ok')+kpi(F.outMonth,'red')+'</div></div>';
 const occc='<div class="nx-card w"><div class="nx-h">خريطة الإشغال — 90 يوم<small>'+F.free60.v+' ليلة خميس وجمعة فاضية في الشهرين الجايين</small></div>'+occMap()+'</div>';
 const od=k.od.slice(0,8),coll='<div class="nx-card"><div class="nx-h">التحصيل<small>الأقرب فرحه الأول</small></div>'+(od.length?od.map(b=>'<div class="nx-row" data-brop="'+esc(b.id)+'"><span>'+esc((b.no||'')+' · '+String(b.gn||'').split(' ')[0]+' · '+wdOf(b.date)+' '+dmy(b.date))+'</span><span class="n neg">'+esc(num(rest(b)))+'</span></div>').join('')+(k.od.length>8?'<div class="nx-row" data-brd="'+F.overdue.d+'"><span class="bz-sub">و'+(k.od.length-8)+' حجز كمان ↗</span></div>':''):'<div class="nx-note">✓ مفيش حد متأخر</div>')+'</div>';
 const mxS=Math.max(1,...k.safes.map(x=>x.v)),safes='<div class="nx-card t"><div class="nx-h">الخزن<small>دلوقتي</small></div>'+k.safes.map(x=>'<div data-brd="'+F.cash.d+'" style="margin-bottom:10px"><div class="nx-row" style="border:0;padding:2px 0"><span>'+esc(x.n)+'</span><span class="n">'+esc(num(x.v))+'</span></div><div class="nx-bar"><i style="width:'+Math.max(2,Math.round(Math.max(0,x.v)*100/mxS))+'%"></i></div></div>').join('')+'</div>';
 const stf='<div class="nx-card t"><div class="nx-h">الموظفين — الشهر ده<small>الباقي لآخر الشهر</small></div>'+k.st.map(x=>'<div class="nx-row" data-brd="'+F.staffLeft.d+'"><span>'+esc(x.n)+'</span><span class="n">'+esc(num(Math.max(0,x.leftEnd)))+'</span></div>').join('')+'</div>';
 const sup='<div class="nx-card t"><div class="nx-h">الموردين<small>ليهم</small></div>'+(k.sd.length?k.sd.map(x=>'<div class="nx-row" data-brd="'+F.sup.d+'"><span>'+esc(x.n)+'</span><span class="n">'+esc(num(x.v))+'</span></div>').join(''):'<div class="nx-note">✓ مفيش</div>')+'</div>';
 hbLoad();const hl=sysHealth(),sys='<div class="nx-card t"><div class="nx-h">صحة السيستم<small>كل الأجهزة</small></div>'+hl.map(x=>'<div class="nx-row"><span>'+(x.ok?'✓':'⚠️')+' '+esc(x.t)+'</span></div>').join('')+'<div class="nx-row" data-brd="'+F.issues.d+'"><span>'+(F.issues.v?'⚠️':'✓')+' فحص الحسابات</span><span class="n">'+F.issues.v+' ↗</span></div>'+'<div class="nx-row" data-brd="'+F.homeM.d+'"><span>مصاريف البيت الشهر ده</span><span class="n">'+esc(num(F.homeM.v))+'</span></div></div>';
 return kp+'<div class="nx-grid">'+strat+pend+plc+occc+coll+compCard()+safes+stf+sup+sys+keyCard()+'</div>'}
function paintChat(){const el=document.getElementById('bzlog');if(!el)return;el.innerHTML=BR.log.map(x=>'<div class="nx-q">'+esc(x.q)+'</div><div class="nx-a">'+(x.think?(x.ai?'<span class="nx-cur">'+rich(x.ai)+'</span>':'<span class="nx-think"><i></i><i></i><i></i> بفكّر في كل أرقامك…</span>'):x.a)+'</div>').join('');el.scrollTop=el.scrollHeight}
function drawer(){const el=document.getElementById('nxdr');if(!el)return;const d=BR.dr&&DR[BR.dr];if(!d){el.classList.remove('on');return}
 const tot=d.rows.filter(r=>!r.h&&!r.sub&&typeof r.v=='number');
 el.innerHTML='<button type="button" class="nx-x" data-br="drx" style="float:left" aria-label="قفل">✕</button><h3>'+esc(d.t)+'</h3><div class="s">'+(d.note?esc(d.note)+' ':'')+(d.rows.length?d.rows.length+' سطر':'')+'</div>'
  +(d.rows.length?d.rows.map(r=>'<div class="rw'+(r.h?' h':'')+(r.sub?' sub':'')+'"'+(r.b?' data-brop="'+esc(r.b)+'"':'')+'><span>'+esc(r.l)+(r.b?' ↗':'')+'</span>'+(typeof r.v=='number'?'<span class="n '+(r.v<0?'neg':'')+'">'+esc(num(r.v))+'</span>':'')+'</div>').join(''):'<div class="bz-sub">مفيش سطور.</div>')
  +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">'+(d.r?'<button type="button" class="nx-btn" data-brgoto="'+esc(d.r)+'">افتح شاشة «'+esc(RT[d.r]||d.r)+'»</button>':'')+'<button type="button" class="nx-btn" data-brq="'+esc('اشرحلي «'+d.t+'» وإيه المهم فيه وأعمل إيه')+'">🧠 حلّلها</button></div>';
 el.classList.add('on');el.scrollTop=0}
function paint(){let el=document.getElementById('brain');if(!own()||!BR.open){if(el)el.remove();try{document.documentElement.style.overflow=''}catch(_){}return}css();aiLoad();
 if(!el){el=document.createElement('div');el.id='brain';el.setAttribute('role','dialog');el.setAttribute('aria-label','العقل');document.body.appendChild(el);try{document.documentElement.style.overflow='hidden'}catch(_){}
  const lite=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;el.classList.toggle('lite',lite);el.classList.add('fresh');setTimeout(()=>{if(!lite)countUp(el)},80);setTimeout(()=>el.classList.remove('fresh'),1600)}
 let k=null;try{k=KB(true)}catch(e){k=null}
 const cur=k&&k.cur,F=k?k.F:{},cp=cur?'m'+cur.ym.replace('-',''):'';
 const sum=k?(cur?mLbl2(cur.ym)+': '+cur.n+' فرح، صافي متوقع '+num(cur.net)+' ج. ':'')+(F.overdue&&F.overdue.v?'متأخر على العرسان '+num(F.overdue.v)+' ج. ':'')+(k.P0.length?k.P0.length+' حاجة مستنية قرارك.':'مفيش حاجة مستنياك.'):'';
 const top='<div class="nx-top"><div class="nx-brand"><b>MARASSI ◈ NEXUS</b><small>OWNER INTELLIGENCE · '+esc(dmy(today()))+(typeof APPV!='undefined'?' · v'+esc(String(new Date(APPV*1000).toLocaleTimeString('en-GB',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'})).replace(':','')):'')+'</small></div><span class="nx-chip '+(navigator.onLine?'':'bad')+'"><i></i>'+(navigator.onLine?'البيانات لايف':'من غير نت')+'</span><span class="nx-chip '+(AI.k?(AI.st=='bad'?'bad':''):'warn')+'"><i></i>'+(AI.k?(AI.st=='bad'?'التفكير واقف':'التفكير الكامل شغال'):'التفكير الكامل مش متفعّل')+'</span><button type="button" class="nx-x" data-br="x" aria-label="قفل العقل">✕</button></div>';
 const hero='<div class="nx-hero"><div id="nxcore" class="nx-core '+(BR.cs||'idle')+'"><div class="r r1"></div><div class="r r2"></div><div class="r r3"></div><i class="hu"></i><i class="hu hu2"></i><i class="tk"></i><i class="gl"></i><i class="sw"></i><i class="o o1"><s></s></i><i class="o o2"><s></s></i><i class="o o3"><s></s></i><i class="vw"></i><div class="orb"></div><div class="lbl">NEXUS CORE</div></div><div class="nx-hi"><div class="nx-h1" role="heading" aria-level="1">'+hello()+'، <em style="direction:ltr;display:inline-block">Marassi Club Brain</em></div><p>'+esc(sum)+'</p>'
  +'<form id="brf" class="nx-ask" autocomplete="off"><button type="button" class="nx-mic'+(BR.call?' on':'')+'" data-br="call" aria-label="كلّمني بالصوت" title="كلّمني">'+MIC+'</button><input name="q" placeholder="اسألني أي حاجة: مكسبي، مين متأخر، أعمل إيه الشهر الجاي…" aria-label="اسأل العقل"><button class="nx-send" type="submit">اسأل</button></form>'
  +'<div class="nx-sugg">'+(k?suggest(k).map(q=>'<button type="button" data-brq="'+esc(q)+'">'+esc(q)+'</button>').join(''):'')+'</div><div id="bzlog" class="nx-chat"></div></div></div>';
 let body='';try{body=k?dash():'<div class="nx-note">البيانات لسه بتحمّل…</div>'}catch(e){body='<div class="nx-note">مقدرتش أحسب اللوحة: '+esc(String(e&&e.message||e).slice(0,120))+'</div>'}
 const sc=el.scrollTop;el.innerHTML='<div class="nx-bg"></div><div class="nx-wrap">'+top+hero+'<div id="nxdash">'+body+'</div></div><aside id="nxdr" class="nx-dr" aria-label="التفاصيل"></aside>';el.scrollTop=sc;BR.sig=sig();paintChat();drawer();ioObs()}
function repaint(){if(!BR.open)return;const d=document.getElementById('nxdash');if(!d)return paint();try{d.innerHTML=dash();BR.sig=sig();ioObs()}catch(_){}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#brain [data-br],#brain [data-brop],#brain [data-brgo],#brain [data-brq],#brain [data-brd],#brain [data-brgoto],#brain [data-brsv],#brainbtn');if(!a||!own())return;e.preventDefault();e.stopPropagation();
 if(a.dataset.brq){const i=document.querySelector('#brf input[name=q]');BR.dr='';drawer();qa(a.dataset.brq);const c=document.getElementById('bzlog');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(a.dataset.brd){BR.dr=a.dataset.brd;drawer();return}
 if(a.dataset.brgo!=null){doChange(BR.pend[+a.dataset.brgo]);return}
 if(a.dataset.brgoto){BR.open=false;BR.dr='';paint();try{go(a.dataset.brgoto)}catch(_){}return}
 if(a.dataset.brsv!=null){const x=BR.res&&BR.res.rows[+a.dataset.brsv];if(x){CFG.mkh=(Array.isArray(CFG.mkh)?CFG.mkh:[]).concat([{n:x.n,a:'',p:x.p,s:(x.u?(()=>{try{return new URL(x.u).hostname}catch(_){return 'بحث جوجل'}})():'بحث جوجل')+(x.k?' · '+x.k:''),d:today()}]);Promise.resolve(sv('cfg',CFG)).catch(()=>{});toast('السعر اتسجل');BR.res.rows.splice(+a.dataset.brsv,1);repaint()}return}
 if(a.dataset.brop){const b=B.find(x=>x&&x.id==a.dataset.brop);if(b){BR.open=false;BR.dr='';paint();try{go('bookings');setTimeout(()=>openBooking(b.id),120)}catch(_){}}return}
 if(a.id=='brainbtn'&&BR.noTap&&Date.now()<BR.noTap)return;
 const k=a.id=='brainbtn'?'open':a.dataset.br;
 if(k=='open'){BR.open=!BR.open;paint();return}
 if(k=='drx'){BR.dr='';drawer();return}
 if(k=='x'){BR.open=false;BR.dr='';stopVoice();paint();return}
 if(k=='key'){BR.keyEdit=true;repaint();return}
 if(k=='research'){BR.res={busy:true};repaint();aiResearch().then(r=>{BR.res=r.err?{err:r.err}:{rows:r.rows,src:r.src};repaint()});return}
 if(k=='call'){if(V.ctx&&BR.call){recStop(true);return}BR.call=!BR.call;if(BR.call){aiLoad();if(AI.k&&!(V.st&&V.st.active)&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&(()=>{try{return localStorage.getItem('mcMicPath')!='sr'}catch(_){return true}})()){try{V.gum=navigator.mediaDevices.getUserMedia({audio:true});V.gum.catch(()=>{})}catch(_){V.gum=null}}unlock();core('listen');hint('بجهّز المايك…');vDiag('tap',AI.k?'key':'nokey');listen()}else stopVoice();return}},true);
document.addEventListener('submit',async e=>{const f=e.target;if(!f||!['brf','brm','brk'].includes(f.id)||!own())return;e.preventDefault();e.stopPropagation();const fd=new FormData(f);
 if(f.id=='brf'){const q=String(fd.get('q')||'');f.reset();qa(q);return}
 if(f.id=='brk'){const v=fd.get('k');BR.keyMsg='بجرّب المفتاح مع جوجل…';BR.keyBad=false;repaint();const sc=()=>{const c=document.getElementById('nxkey');if(c)c.scrollIntoView({block:'center'})};sc();try{await aiSaveKey(v);BR.keyEdit=false;BR.keyMsg='';toast('✓ التفكير الكامل اتفعّل');paint()}catch(err){BR.keyMsg=String(err&&err.message||err);BR.keyBad=true;toast(BR.keyMsg,true);repaint();sc()}return}
 const n=String(fd.get('n')||'').trim();if(!n)return;CFG.mkh=(Array.isArray(CFG.mkh)?CFG.mkh:[]).concat([{n,a:String(fd.get('a')||'').trim(),p:+fd.get('p')||0,s:String(fd.get('s')||'').trim(),d:today()}]);try{await sv('cfg',CFG)}catch(_){}toast('القاعة اتسجلت');repaint()},true);
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&BR.open&&own()){if(BR.dr){BR.dr='';drawer()}else{BR.open=false;paint()}}});
/* the floating brain button: the owner can drag it anywhere (finger or mouse); the spot is kept on this device. A tap opens the brain, a drag doesn't. */
function bpos(b){try{const p=JSON.parse(localStorage.getItem('mcBrainPos')||'null');if(!p||!isFinite(p.x)||!isFinite(p.y))return;const W=innerWidth-60,H=innerHeight-60;b.style.left=Math.round(Math.max(4,Math.min(W-4,p.x*W)))+'px';b.style.top=Math.round(Math.max(4,Math.min(H-4,p.y*H)))+'px';b.style.bottom='auto'}catch(_){}}
function bdrag(b){let st=null;
 b.addEventListener('pointerdown',e=>{if(e.button>0)return;const r=b.getBoundingClientRect();st={x:e.clientX,y:e.clientY,ox:e.clientX-r.left,oy:e.clientY-r.top,mv:false,id:e.pointerId}});
 b.addEventListener('pointermove',e=>{if(!st||e.pointerId!=st.id)return;if(!st.mv){if(Math.hypot(e.clientX-st.x,e.clientY-st.y)<8)return;st.mv=true;b.classList.add('drag');try{b.setPointerCapture(e.pointerId)}catch(_){}}
  e.preventDefault();const W=innerWidth-60,H=innerHeight-60;b.style.left=Math.max(4,Math.min(W-4,e.clientX-st.ox))+'px';b.style.top=Math.max(4,Math.min(H-4,e.clientY-st.oy))+'px';b.style.bottom='auto'});
 const end=e=>{if(!st||e.pointerId!=st.id)return;const mv=st.mv;st=null;b.classList.remove('drag');if(!mv)return;BR.noTap=Date.now()+300;
  try{const r=b.getBoundingClientRect(),W=Math.max(1,innerWidth-60),H=Math.max(1,innerHeight-60);localStorage.setItem('mcBrainPos',JSON.stringify({x:r.left/W,y:r.top/H}))}catch(_){}};
 b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
 addEventListener('resize',()=>bpos(b))}
function btn(){let b=document.getElementById('brainbtn');if(!own()){if(b)b.remove();return}css();if(!b){b=document.createElement('button');b.id='brainbtn';b.type='button';b.setAttribute('aria-label','العقل');b.title='العقل';b.innerHTML='<i class="p"></i><i class="r"></i><i class="o"><s></s></i>';document.body.appendChild(b);bdrag(b);bpos(b)}
 let n=0;try{n=pending().length}catch(_){}b.classList.toggle('has',n>0);b.style.display=BR.open?'none':''}
setInterval(()=>{try{btn();if(BR.open&&!BR.busy&&sig()!=BR.sig&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#brain form')))repaint()}catch(_){}},20000);setTimeout(()=>{try{btn()}catch(_){}},3000);
window.__brain={insights,plan,hallMonths,occMonths,safesSeries,wedEcon,dueSoon,overdue,answer,feas,months,pl,bookStart,dayCost,renov,advice,findBks,editsRep,wrongs,supDetail,findSup,aPath,period,moneyRep,bkDetail,dateIn,change,homeRep,freeDays,balances,pending,upcoming,N,route,staff,staffAll,supDues,KB,ctx,rich,plain,aiModels,ramadanIn,occ,AI,DR,wav,V,keyClean,gErr,pvScrub,sayText,pvCheck:()=>{const c=ctx(),cl=x=>String(x||'').replace(/[\u064B-\u0652\u0640]/g,'').trim().split(/\s+/).filter(Boolean);let full=0,pair=0,n=0;B.forEach(b=>{if(!b)return;['gn','bn'].forEach(f=>{const w=cl(b[f]);if(w.length<2)return;n++;if(c.includes(w.join(' ')))full++;if(c.includes(w[0]+' '+w[1]))pair++})});return {checked:n,full,pair}},open:()=>{BR.open=true;paint()},ask:qa};
})();

