// Helpers that pull real code out of index.html so the tests run the same
// lines the app runs.
import { readFileSync } from 'node:fs';
export const HTML = readFileSync(new URL('../../index.html', import.meta.url), 'utf8');
export function between(a, b) {
  const i = HTML.indexOf(a), j = HTML.indexOf(b, i);
  if (i < 0 || j < 0) throw new Error('marker not found: ' + a);
  return HTML.slice(i, j + b.length);
}
export function line(startsWith) {
  const l = HTML.split('\n').filter(x => x.trimStart().startsWith(startsWith));
  if (l.length !== 1) throw new Error('expected one line starting ' + startsWith + ', got ' + l.length);
  return l[0].trim();
}
// every plain inline <script> body (no src, no type), for a syntax check
export function scripts() {
  const out = []; const re = /<script>([\s\S]*?)<\/script>/g; let m;
  while ((m = re.exec(HTML))) if (m[1].trim()) out.push(m[1]);
  return out;
}

// PXLOCK1: tests that run one fragment of the app get the price helpers with «no price history» (today's list), which is what the app does when no price ever changed. The one worker account (empSum) comes from the app itself.
export const PXNOW = "const cP=(b,k)=>CFG[k],cC=(b,k)=>CFG[k],adP=(x)=>x?x.p:0,eR=(e)=>+e.r||0,eC=(e)=>+e.c||1,eDue=(e)=>eR(e)*eC(e),eSal=(e)=>+e.r||0,gexOf=(x)=>!x.bid;\n" + between('function empSum(e,ym){', 'nEnd:days(true).length}}').replaceAll('forM(x)', "(x.m||String(x.d||'').slice(0,7))").replaceAll('!empOff(e,b.date)', "!(e.off||[]).some(y=>y&&y.d==b.date)") + "\n"
  // what was handed over, as the screens say it (PAIDSAY1)
  + "const {pdEmp,pdSup,pdEnd}=(()=>{const forM=x=>x.m||String(x.d||'').slice(0,7),lnRow=x=>!!x&&x.mt=='loan',mslOf=(e,m)=>e&&e.stl&&e.stl[m]||null,empFx=e=>typeof FIX=='undefined'?[]:FIX.filter(x=>x&&x.wk&&x.wk==e.id),fixP=(x,m)=>(x.l||[]).reduce((t,z)=>t+(forM(z)==m?+z.a||0:0),0),mNm=m=>m;" + between('/*PAIDSAY1-BEGIN', '/*PAIDSAY1-END*/') + "return {pdEmp,pdSup,pdEnd}})();\n";

// The change-history reader (AUDTXT) the Brain uses for staff edits, with the few page helpers it needs where a test does not give its own.
export const AUDT = (() => { const i = HTML.indexOf('/*AUDTXT-BEGIN'); return HTML.slice(i, HTML.indexOf('/*AUDTXT-END*/', i)) })();
export const AUDENV = { ADS: [], SUP: [], EMP: [], LISTS: {}, DRAK: { exg: 'مصاريف القاعة', emp: 'الموظفين واليوميات', cus: 'كاش المحاسبة', att: 'الحضور', sup: 'الموردين' }, METERS: {}, ITN: {}, LKN: {}, sesN: {}, PAYM: { cash: 'نقدي' }, perN: p => p, supN: () => '', dmy: d => String(d).split('-').reverse().join('/'), mLbl: m => m, fmtq: q => String(+q), devNm: d => d, bWhen: () => '', drBkT: b => b.no + (b.gn ? ' (' + b.gn + ')' : '') };
