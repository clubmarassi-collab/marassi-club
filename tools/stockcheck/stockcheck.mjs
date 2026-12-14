// READ-ONLY: cans + water stock exactly as the app's «المخزن» screen computes it (stock()).
// Reads bookings + costs (writes nothing), opens index.html locally with ALL network blocked.
// Prints quantities, dates and booking codes only — no names, phones or money.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { chromium } from 'playwright';
import fs from 'node:fs';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const mc2 = { B };
const LIST = ['home', 'ads', 'sup', 'emp', 'bsv', 'usr', 'fix', 'exg', 'elc', 'adj', 'att', 'trf', 'cls', 'cus', 'loc'];
(await db.collection('costs').get()).docs.forEach((d) => { const x = d.data() || {}; let j = null; try { j = x.j != null ? JSON.parse(x.j) : null; } catch {} if (j == null) return;
  if (LIST.includes(d.id)) mc2[d.id.toUpperCase()] = j; else if (d.id === 'cfg') mc2.CFG = j; else if (d.id === 'seq') mc2.SEQ = j; else if (d.id === 'ntf') mc2.NTF = j; else if (d.id === 'tsk') mc2.TSK = j; });
const html = fs.readFileSync('../../index.html', 'utf8').split('\n');
const at = html.findIndex((s) => s.startsWith('const PKI=it=>'));
if (at < 0) throw new Error('PKI not found');
html.splice(at + 1, 0, 'window.__T={MQ,stock,needOf,stockStart,today,PKI,getB:()=>B,getSUP:()=>SUP,getADJ:()=>ADJ};');
fs.writeFileSync('/tmp/st.html', html.join('\n').replace('<head>', '<head><script>window.claude={};</script>'));
const br = await chromium.launch();
const pg = await br.newPage();
await pg.addInitScript((d) => { try { localStorage.setItem('mc2', d); } catch {} }, JSON.stringify(mc2));
await pg.route(/^https?:/, (r) => r.abort());
await pg.goto('file:///tmp/st.html'); await pg.waitForFunction(() => window.__T, null, { timeout: 60000 }); await pg.waitForTimeout(2500);
const r = await pg.evaluate(() => { const T = window.__T, o = { today: T.today(), nB: T.getB().length };
  ['can', 'water'].forEach((it) => { const s = T.stock(it), st = T.stockStart(it), pk = T.PKI(it);
    const buys = []; T.getSUP().forEach((x) => (x.l || []).forEach((y) => { if (y.k == 'b' && y.it == it) buys.push([y.d, +y.q || 0]); }));
    const adj = T.getADJ().filter((a) => a.it == it).map((a) => [a.d, +a.q || 0, a.ofc ? 'OFFICE' : 'count', a.pk || '', a.ts || '']);
    const used = T.getB().filter((b) => b.st != 'ملغي' && st && b.date >= st && b.date <= T.today()).map((b) => [b.date, b.no, +T.needOf(b)[it] || 0]).filter((x) => x[2]).sort();
    const next = T.getB().filter((b) => b.st != 'ملغي' && b.date > T.today()).map((b) => [b.date, b.no, +T.needOf(b)[it] || 0]).filter((x) => x[2]).sort().slice(0, 8);
    o[it] = { ...s, start: st, per: pk.per, packs: s.bal / pk.per, buys: buys.sort(), adj, used, next }; });
  o.meals = T.getB().filter((b) => b.st != 'ملغي' && b.date >= '2026-12-01' && b.date <= '2027-01-01').map((b) => [b.date, b.no, JSON.stringify(T.MQ(b)), +b.wat || 0, +b.cans || 0]).sort();
  return o; });
await br.close();
console.log(JSON.stringify(r, null, 1));
