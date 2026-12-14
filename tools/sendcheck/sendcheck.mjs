// READ-ONLY: were the contracts / receipts that went to grooms from the official number drawn complete?
// Reads bookings + costs + the activity log (writes nothing), opens this repo's index.html in a local browser with ALL network blocked
// (local mode: no database, no Worker, nothing can be sent), and for every official send redraws the same documents exactly the way
// awRender does — once at PC width and once at phone width — and checks that nothing spills outside the page (= would be cut in the picture).
// Prints booking code, hall, wedding date, which device logged the send and ok/CUT only — no names, phones or amounts (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { chromium } from 'playwright';
import fs from 'node:fs';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const FROM = process.env.FROM || '2026-12-12T20:00:00Z';
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const mc2 = { B };
const LIST = ['home', 'ads', 'sup', 'emp', 'bsv', 'usr', 'fix', 'exg', 'elc', 'adj', 'att', 'trf', 'cls', 'cus', 'loc'];
(await db.collection('costs').get()).docs.forEach((d) => { const x = d.data() || {}; let j = null; try { j = x.j != null ? JSON.parse(x.j) : null; } catch {} if (j == null) return;
  if (LIST.includes(d.id)) mc2[d.id.toUpperCase()] = j; else if (d.id === 'cfg') mc2.CFG = j; else if (d.id === 'seq') mc2.SEQ = j; else if (d.id === 'ntf') mc2.NTF = j; else if (d.id === 'tsk') mc2.TSK = j; });
const logs = (await db.collection('log').where('t', '>=', FROM).get()).docs.map((d) => d.data()).filter((l) => l && l.n && l.n.k === 'wa' && l.n.wa && l.n.wa.t === 'cus');
const sends = []; const seen = new Set();
for (const l of logs) { const w = l.n.wa; const key = w.api || (w.bid + '|' + w.c + '|' + (w.rs || []).join(',')); if (seen.has(key)) continue; seen.add(key);
  sends.push({ t: l.t, bid: w.bid, c: !!w.c, rs: w.rs || [], api: !!w.api, dv: String(l.dv || '').replace(/^\w{6} — /, '').replace(/ — [\w.\-]+$/, '') }); }
sends.sort((a, b) => a.t.localeCompare(b.t));
const html = fs.readFileSync('../../index.html', 'utf8').split('\n');
const at = html.findIndex((s) => s.startsWith('async function awRender(html)'));
if (at < 0) throw new Error('awRender not found');
html.splice(at + 3, 0, 'window.__T={awRender,capDoc,printC,printR,P,getB:()=>B};');
const page0 = html.join('\n').replace('<head>', '<head><script>window.claude={};</script>');
fs.writeFileSync('/tmp/sc.html', page0);
const h2c = fs.readFileSync('node_modules/html2canvas/dist/html2canvas.min.js');
const br = await chromium.launch();
async function run(vp) {
  const pg = await br.newPage({ viewport: vp });
  await pg.addInitScript((d) => { try { localStorage.setItem('mc2', d); } catch {} }, JSON.stringify(mc2));
  await pg.route(/^https?:/, (r) => /html2canvas/.test(r.request().url()) ? r.fulfill({ body: h2c, contentType: 'application/javascript' }) : r.abort());
  await pg.goto('file:///tmp/sc.html'); await pg.waitForFunction(() => window.__T && window.html2canvas, null, { timeout: 60000 }); await pg.waitForTimeout(1500);
  const r = await pg.evaluate(async (S) => { const T = window.__T, out = [];
    for (const s of S) { const b = T.getB().find((z) => z.id == s.bid); if (!b) { out.push({ miss: 1 }); continue; }
      const parts = []; if (s.c) { const c = T.capDoc(() => T.printC(b)); if (c[1]) parts.push(c[1]); }
      s.rs.forEach((no) => { const i = T.P(b).findIndex((p) => p.no == no); if (i >= 0) { const c = T.capDoc(() => T.printR(b, i)); if (c[1]) parts.push(c[1]); } });
      let cut = 0, w = 0;
      for (const h of parts) { const PR = document.getElementById('pr');
        PR.style.cssText = 'position:fixed;left:0;top:0;width:820px;height:auto;overflow:visible;z-index:-5;padding:0;background:#fff'; PR.className = 'show'; PR.innerHTML = '<div class="ct">' + h + '</div>';
        await new Promise((r) => setTimeout(r, 120)); const ct = PR.querySelector('.ct'), R = ct.getBoundingClientRect();
        ct.querySelectorAll('*').forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && q.height && (q.left < R.left - 1 || q.right > R.right + 1)) cut++; if (e.scrollWidth > e.clientWidth + 1 && /auto|hidden|scroll/.test(getComputedStyle(e).overflowX)) cut++; });
        w = Math.max(w, ct.scrollWidth - ct.clientWidth); PR.className = ''; PR.innerHTML = ''; PR.style.cssText = ''; }
      out.push({ no: b.no, hall: b.hall || 'm', date: b.date, docs: parts.length, cut, w }); }
    return out; }, sends);
  await pg.close(); return r;
}
const pc = await run({ width: 1366, height: 768 }), ph = await run({ width: 390, height: 844 });
await br.close();
const lines = sends.map((s, i) => [s.t.slice(5, 16), pc[i].no || '?', pc[i].hall === 'l' ? 'لامور' : 'مراسي', pc[i].date || '', (s.c ? 'عقد' : '') + (s.rs.length ? '+إيصال×' + s.rs.length : ''), s.api ? 'رسمي' : 'كمبيوتر', s.dv, 'PC:' + (pc[i].miss ? 'missing' : pc[i].cut ? 'CUT' : 'ok'), 'PHONE:' + (ph[i].miss ? 'missing' : ph[i].cut ? 'CUT' : 'ok')].join(' | '));
const sum = `sends=${sends.length} pc_cut=${pc.filter((x) => x.cut).length} phone_cut=${ph.filter((x) => x.cut).length} logged_on_phone=${sends.filter((s) => /iPhone|Android/.test(s.dv)).length}`;
console.log(sum); lines.forEach((l) => console.log(l));
fs.writeFileSync('res.txt', [sum, ...lines].join('\n'));
const chunks = []; for (let i = 0; i < lines.length; i += 15) chunks.push(lines.slice(i, i + 15).join('%0A'));
console.log(`::notice title=summary::${sum}`); chunks.slice(0, 8).forEach((c, k) => console.log(`::notice title=part ${k + 1}::${c}`));
