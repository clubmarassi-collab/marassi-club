;window.__probe=(function(){const W=['id','no','hall','per','st','date','disc','discReq','discWhy','free','freeAmt','guests','evn','evt','cd','due','cx','pk','gst'];
const tm={};const T=(k,f)=>{const t=performance.now();let v;try{v=f()}catch(e){v={err:String(e)}}tm[k]=Math.round(performance.now()-t);return v};
const strip=o=>JSON.parse(JSON.stringify(o,(k,v)=>/^(gp|bp|wano|ph|phone|tel|nid|nidg|nidb|idn|img|pic|photo|sig|ids|idimg|front|back)$/i.test(k)?undefined:(typeof v=='string'&&v.length>300?v.slice(0,80)+'…':v)));
const txt=h=>String(h||'').replace(/<br\s*\/?>/g,'\n').replace(/<\/div>/g,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim();
return {ready:()=>{try{return S&&S.owner&&B&&B.length>5}catch(_){return false}},
times:()=>tm,
data:()=>{const yms=[];let y=2026,m=1;for(let i=0;i<24;i++){yms.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}
 return {today:today(),nB:B.length,
 B:B.map(b=>{const o={};W.forEach(k=>{if(b[k]!=null)o[k]=b[k]});o.gn1=String(b.gn||'').split(' ')[0];o.total=Math.round(total(b));o.paid=Math.round(paid(b));let d=0;try{d=Math.round(dc(b))}catch(_){d=-1}o.dc=d;o.pays=(b.pays||[]).map(p=>({d:p.d,a:+p.a||0,mt:p.mt}));o.adds=Object.keys(b.adds||{}).length;o.ts=b.ts||b.cat||'';return o}),
 EXG:strip(EXG.map(x=>({d:x.d,a:x.a,cat:x.cat,i:x.i,mt:x.mt,fs:x.fs,bid:x.bid,u:x.u}))),
 EMP:EMP.map(e=>({n:e.n,t:e.t,r:e.r,c:e.c,h:e.h,hid:e.hid,since:e.since||e.sd||'',l:(e.l||[]).map(x=>({d:x.d,a:x.a,k:x.k,m:x.m,mt:x.mt,loan:x.loan}))})),
 SUP:SUP.map(s=>{let v=0;try{v=Math.round(sbT(s))}catch(e){v='err'}return {n:s.n,mode:s.mode,mf:s.mf,mfs:s.mfs,bal:v,nl:(s.l||[]).length}}),
 OTH:strip(OTH.map(o=>({d:o.d,a:o.a,cat:o.cat,mt:o.mt}))),ELC:strip((typeof ELC!='undefined'?ELC:[]).map(x=>({d:x.d,a:x.a,h:x.h}))),FIX:strip(typeof FIX!='undefined'?FIX:[]),
 CH:CH,PAYM:PAYM,safes:CH.map(c=>({c,v:Math.round(chBal(c))})),trz:Math.round(trzTotal()),HALLS:HALLS,cfgKeys:Object.keys(CFG),mkh:CFG.mkh||null,
 aud:yms.map(ym=>{try{const x=auditSummary(ym);return {ym,n:x.mb.length,rv:Math.round(x.rv),dd:Math.round(x.dd),sal:x.sal,gx:Math.round(x.gx),el:Math.round(x.el),fx:x.fx,ck:x.ck,oi:x.oi,smf:x.smf,net:Math.round(x.net),tIn:Math.round(x.tIn),tOut:Math.round(x.tOut),byCat:x.byCat}}catch(e){return {ym,err:String(e)}}}),
 issues:(()=>{try{return auditIssues().map(x=>({lv:x.lv,area:x.area,t:x.t,d:x.d}))}catch(e){return String(e)}})(),
 firstPay:(()=>{let m='9';B.forEach(b=>(b.pays||[]).forEach(p=>{if(p.d&&p.d<m)m=p.d}));return m})(),firstExp:EXG.reduce((m,x)=>x.d&&x.d<m?x.d:m,'9'),
 logsN:(S.logs||[]).length}},
brain:()=>{const z=window.__brain;const r={};
 r.feas=T('feas',()=>{const f=z.feas();const c=x=>{const o={...x};delete o.mb;return o};return {...f,M:f.M.map(c),A:f.A.map(x=>x.ym),F:(f.F||[]).map(x=>x.ym)}});r.KB=T('KB',()=>{const k=z.KB&&z.KB(true);return k?Object.values(k.F).map(x=>[x.id,x.t,x.v]):null});r.ctxLen=T('ctx',()=>z.ctx?z.ctx().length:0);r.ctxText=z.ctx?z.ctx():'';r.insights=T('insights',()=>z.insights());r.plan=T('plan',()=>z.plan());r.renov=T('renov',()=>z.renov());
 r.advice=T('advice',()=>z.advice(z.feas()));r.staff=T('staffAll',()=>z.staffAll());r.bal=T('balances',()=>z.balances().map(b=>b.no));r.sup=T('supDues',()=>z.supDues());
 r.hallMonths=T('hallMonths',()=>z.hallMonths());r.occ=T('occMonths',()=>z.occMonths());r.safes=T('safesSeries',()=>z.safesSeries());r.wed=T('wedEcon',()=>z.wedEcon());
 r.due=T('dueSoon',()=>z.dueSoon().map(b=>b.no));r.over=T('overdue',()=>z.overdue().map(b=>b.no));r.home=T('homeRep',()=>{const x=z.homeRep();return {day:x.day,week:x.week,month:x.month,year:x.year}});
 r.pending=T('pending',()=>z.pending().map(x=>x.t+' '+x.b.no));r.wrongs=T('wrongs',()=>z.wrongs().length);r.free=T('freeDays',()=>z.freeDays(60).length);
 r.money=T('moneyRep',()=>{const x=z.moneyRep(today().slice(0,8)+'01',today());return {inT:x.inT,outT:x.outT,inBy:x.inBy,outBy:x.outBy,safes:x.safes}});
 r.dayCost=T('dayCost',()=>{const x=z.dayCost(today());if(x)delete x.wd;return x});
 try{const t=performance.now();for(let i=0;i<3;i++){document.getElementById('brain')&&document.getElementById('brain').remove()}tm.note='paint measured in perf'}catch(_){}
 return r},
ask:q=>{try{const t=performance.now();const a=window.__brain.answer(q);return {q,k:a.k,ms:Math.round(performance.now()-t),say:a.say,text:txt(a.html).slice(0,1500)}}catch(e){return {q,err:String(e)}}}}})();
