import { readFileSync } from 'node:fs';
const D = new Function(readFileSync(new URL('./sample.txt', import.meta.url), 'utf8') + ';return {DATA,T,add}')(); export const DATA = D.DATA; const { T, add } = D;
const ym = T.slice(0, 7), pd = new Date(+ym.slice(0, 4), +ym.slice(5, 7) - 2, 1, 12), pm = pd.getFullYear() + '-' + String(pd.getMonth() + 1).padStart(2, '0');
// made-up people
DATA.EMP = [{ id: 'e1', n: 'سامية', t: 'm', r: 7000, l: [{ d: ym + '-03', a: 550, k: 'adv', m: ym }, { d: ym + '-15', a: 725, k: 'adv', m: ym }, { d: ym + '-10', a: 1000, k: 'sal', m: ym }, { d: pm + '-18', a: 400, k: 'adv', m: pm }, { d: pm + '-28', a: 6600, k: 'sal', m: pm }] },
  { id: 'e2', n: 'رشيدة', t: 'm', r: 6500, l: [{ d: ym + '-02', a: 650, k: 'adv', m: pm }, { d: ym + '-20', a: 900, k: 'sal', m: ym }] }, { id: 'e3', n: 'عامل البوابة', t: 'd', r: 200, c: 1, l: [{ d: ym + '-01', a: 1000, k: 'adv', loan: 1, m: ym }, { d: ym + '-12', a: 150, k: 'day', m: ym }, { d: ym + '-12', a: 50, k: 'day', mt: 'loan', m: ym }] },
  { id: 'e4', n: 'بهاء', t: 'm', r: 5000, l: [] }];
DATA.SUP = [{ id: 's1', n: 'مؤسسة النور للورد', l: [{ d: ym + '-05', a: 2350, k: 'p', no: 'V-1' }, { d: pm + '-20', a: 1200, k: 'p', no: 'V-0' }] }, { id: 's2', n: 'بدر للمشروبات', l: [{ d: ym + '-08', a: 4300, k: 'b' }, { d: ym + '-09', a: 1800, k: 'p', no: 'V-2' }] }];
DATA.ATT = [{ id: 'a1', e: 'e1', d: T, in: '10:05' }, { id: 'a2', e: 'e1', d: add(T, -1), in: '10:00', out: '18:00' }];
export const QS = [
  ['سامية واخدة سلف كام؟', 1275, /مفيش سلف|ما أخدتش/], ['طيب ورشيدة؟', [650]], ['آخر سلفة لسامية كانت إمتى؟', [725]], ['سامية باقيلها كام؟', 7000 - 2275], ['ساميه خدت سلف كام الشهر اللي فات؟', 400],
  ['مين واخد سلف الشهر ده وكل واحد كام؟', [1275]], ['مجموع السلف الشهر ده كام؟', 1275], ['عامل البوابة عليه سلفة كام؟', 950], ['بهاء واخد سلف؟', /بهاء|مفيش|سلف/], ['أستاذة رشيده اتصرف لها كام؟', 900],
  ['دفعنا كام لبتاع الورد النور الشهر ده؟', 2350], ['بدر للمشروبات ليه كام؟', 2500], ['آخر دفعة لمؤسسة النور كانت كام وإمتى؟', 2350], ['سامية جت النهارده الساعة كام؟', /10|عشرة|عشره/], ['How much advance did Samia take this month?', 1275], ['What is left for Rashida this month?', 5600]];
