// extracted verbatim from index.html (monthly supplier order logic) — read-only use
const HALLS={m:{n:'Marassi Club',p:25000,cap:400,staff:4,items:['400 كرسي شامل الترابيزات والفوتيهات والقعدات العربي','2 شاشة LED','أجهزة ليزر','كاميرا فيديو + فلاشة الفرح','دي جي','غرفة تجهيز العروسة']},l:{n:'Lamour',p:15000,cap:300,staff:3,items:['300 كرسي (30 ترابيزة × 10 كراسي)','شاشة LED','أجهزة ليزر','كاميرا فيديو + فلاشة الفرح','دي جي','غرفة تجهيز العروسة']}};
const money2=n=>(Math.round((+n||0)*100)/100).toLocaleString('en-US')+' ج',fmtq=n=>Number.isInteger(+n)?String(+n):(+n).toFixed(1);
const SH=b=>(b.shows||[]).filter(x=>x.t||x.p||x.c);
const MQ=b=>{const o={m1:+b.m1||0,m2:+b.m2||0,m3:+b.m3||0,m4:+b.m4||0,m5:+b.m5||0,o1:+b.o1||0,o2:+b.o2||0,o3:+b.o3||0};if(!o.m1&&!o.m2&&!o.m3&&!o.m4&&!o.m5&&b.meals&&+b.mealQty)o.m3=+b.mealQty;return o};
const tablesOf=b=>{const q=MQ(b);return Math.ceil((q.m3+q.m4)/Math.max(1,+CFG.cpt||10))};
const needOf=b=>{const q=MQ(b),ml=q.m1+q.m2+q.m3+q.m4+q.m5+q.o1+q.o3;return{plate:+CFG.platesOwned>0?Math.max(0,ml-(+CFG.platesOwned)):0,can:q.m2+q.m3+q.m4+(+b.cans||0),water:tablesOf(b)*(+CFG.bpt||2)+(+b.wat||0),fork:q.m1+q.m2+q.m3+q.m4+q.m5,gat:q.m1+q.m2+q.m3+(b.g3?0:q.m4),gat3:q.m5+(b.g3?q.m4:0),pat:q.m3+(+b.pats||0)+q.m4*(+b.mp||0),shr:q.m4*2}};
const KKT=()=>ADS.filter(x=>x.id=='c_kkt'||/كتب\s*(ال)?كتاب/.test(x.n||'')).map(x=>x.id);
const micOn=b=>KKT().some(id=>+(((b.adds||{})[id])||{}).q>0);
const hasIt=(s,k)=>Array.isArray(s.its)?s.its.includes(k):false;
const AQ=(b,x)=>{const A=b.adds||{};if(x.par){const a=A[x.par];return a&&+a.q?{q:+a.q,p:0}:null}return A[x.id]};
const itemSup=(x,b)=>(((b.hall||'m')=='l'?x.spl:x.spm)||x.sp||'');
const adCo=a=>a&&a.c!=null&&a.c!==''&&isFinite(+a.c);/* تكلفة خاصة للبند في الحجز ده بس (المالك) — لو مش متحددة: تكلفة قائمة الأسعار */
const adUnit=(x,a)=>adCo(a)?+a.c:(+x.sh)?((+a.p||+x.p||0)*(+x.sh)/100):(+x.c||0);
const bsvCost=(z,b)=>+((b.hall||'m')=='l'?z.cl:z.cm)||0;
const bsvSup=(z,b)=>(((b.hall||'m')=='l'?z.spl:z.spm)||'');
const lkRows=(s,b)=>{const r=[],L=s.lk||[];if(s.hall&&s.hall!=(b.hall||'m'))return r;if(L.includes('kk')&&micOn(b)&&+CFG.micC)r.push({key:'kk',n:'مايك وايرلس كتب كتاب',q:1,u:+CFG.micC});if(L.includes('drone')&&b.drone&&+CFG.droneC)r.push({key:'drone',n:'درون',q:1,u:+CFG.droneC});
 if(L.includes('ses')){const u=b.ses=='1'?+CFG.ses1C:b.ses=='2'?+CFG.ses2C:0;if(u)r.push({key:'ses',n:b.ses=='2'?'سيشن كامل':'سيشن',q:1,u})}
 if(L.includes('mixer')&&b.mixer&&+CFG.mixC)r.push({key:'mixer',n:'ميكسر',q:1,u:+CFG.mixC});
 if(L.includes('shows'))SH(b).forEach(x=>{if(+x.c)r.push({key:'shows',n:x.t||'فقرة استعراضية',q:1,u:+x.c})});return r};
const MONN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const SMLB={gat:'جاتوه',gat3:'جاتوه 3 كوش',pat:'ميني باتيه',shr:'حلويات شرقية',can:'كانز',water:'مياه',fork:'شوك',plate:'طبق بلاستيك'};
function monItems(sp,b){const r=[],n=needOf(b);Object.keys(SMLB).forEach(k=>{if(hasIt(sp,k)&&+n[k])r.push([SMLB[k],+n[k]])});
 ADS.forEach(x=>{if(itemSup(x,b)!=sp.id)return;const a=AQ(b,x);if(a&&+a.q)r.push(sp.mprice?[x.n,+a.q,Math.round(adUnit(x,a))]:[x.n,+a.q])});
 BSV.forEach(z=>{if(bsvSup(z,b)==sp.id&&bsvCost(z,b))r.push(sp.mprice?[z.n,1,Math.round(bsvCost(z,b))]:[z.n,1])});
 try{lkRows(sp,b).forEach(z=>r.push(sp.mprice?[z.n,+z.q||1,Math.round(+z.u||0)]:[z.n,+z.q||1]))}catch(_){}
 (b.extras||[]).forEach(x=>{if(x.sp==sp.id&&x.t)r.push([x.t,1])});try{const dj=ADS.find(z=>z.id=='c_dj'),mine=dj&&((b.hall||'m')=='l'?dj.spl:dj.spm)==sp.id;if(mine){const xt=(b.extras||[]).some(x=>/سيستم|دي جي|dj/i.test(x.t||'')&&/خارج|بره|برا/.test(x.t||'')),xa=ADS.some(z=>/سيستم|دي جي/.test(z.n||'')&&/خارج|بره|برا/.test(z.n||'')&&+((b.adds||{})[z.id]||{}).q>0);if(xt||xa)r.push(['🎧 فيه سيستم دي جي من الخارج (للعلم)',1])}}catch(_){}return r}
function monLbl(ym){const m=ym.slice(0,7),h=ym[7],mn=MONN[+m.slice(5,7)-1]+' '+m.slice(0,4);if(!h)return 'شهر '+mn;const last=new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();return h=='a'?'من 1 لـ 15 '+mn:'من 16 لـ '+last+' '+mn}
function monRows(sp,ym){const m=ym.slice(0,7),h=ym[7];return B.filter(b=>b.st!='ملغي'&&String(b.date||'').slice(0,7)==m&&(!h||(h=='a'?+b.date.slice(8,10)<=15:+b.date.slice(8,10)>15)))
 .sort((a,c)=>a.date<c.date?-1:a.date>c.date?1:((a.hall||'m')<(c.hall||'m')?-1:1))
 .map(b=>({d:b.date,h:HALLS[b.hall||'m'].n+(b.per=='d'?' – نهاري':''),it:monItems(sp,b)})).filter(z=>z.it.length)}
const smKey=z=>z.d+'|'+z.h,smTxt=z=>z.it.map(([n,q,u])=>(q==1?n:fmtq(q)+' '+n)+(u!=null?' ('+fmtq(q*u)+' ج)':'')).join(' + '),smSum=z=>z.it.reduce((t,[n,q,u])=>t+(u!=null?q*u:0),0);
function supHash(rows,T){const t=(rows||[]).filter(z=>String(z.d||'')>=T).map(z=>smKey(z)+'='+smTxt(z)).sort().join('\n');let h=5381;for(let i=0;i<t.length;i++)h=((h*33)^t.charCodeAt(i))>>>0;return h.toString(16)+'.'+t.length}
function monDiff(prev,rows){if(!prev||!prev.rows)return[];const P={},N={},out=[];prev.rows.forEach(z=>P[smKey(z)]=z);rows.forEach(z=>N[smKey(z)]=z);
 rows.forEach(z=>{const o=P[smKey(z)];if(!o)out.push(['add',z]);else if(smTxt(o)!=smTxt(z))out.push(['chg',z,o])});
 prev.rows.forEach(z=>{if(!N[smKey(z)])out.push(['del',z])});return out.sort((a,c)=>a[1].d<c[1].d?-1:1)}
