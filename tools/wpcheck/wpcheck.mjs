// READ-ONLY check of the WhatsApp-groups auto-attach (PR 68). Never writes.
// PUBLIC repo: output is encrypted with pub.pem (only the thread holds the private key).
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const FROM = '2026-12-19';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const out = { at: new Date().toISOString(), scans: [], diag: [], elc: [], bookings: [], pays: [] };
const sc = await db.collection('scans').where('d', '>=', FROM).get();
sc.docs.forEach((d) => { const x = d.data(); if (!(String(x.u || '').includes('واتساب') || x.wg || x.k === 'wain' || x.k === 'trf' || x.k === 'elc' || /بطاق/.test(x.t || ''))) return; const o = { id: d.id, ...x }; o.data = String(x.data || '').length; out.scans.push(o); });
const dg = await db.collection('diag').get();
dg.docs.forEach((d) => { if (d.id.startsWith('wapull_') || d.id.startsWith('appv_') || d.id.startsWith('fix22')) out.diag.push({ id: d.id, ...d.data() }); });
const C = {};
for (const k of ['elc']) { const g = await db.doc('costs/' + k).get(); try { C[k] = JSON.parse(g.data().j); } catch { C[k] = []; } }
out.elc = (C.elc || []).filter((e) => e.d >= FROM); out.elcLast = ['m','l','o'].map((m) => (C.elc || []).filter((e) => e.mtr === m && +e.r > 0).slice(-4).map((e) => ({ d: e.d, mtr: e.mtr, r: e.r, a: e.a })));
const bk = await db.collection('bookings').get();
bk.docs.forEach((d) => { const b = d.data(); if (String(b.cts || '') >= FROM || (b.pays || []).some((p) => String(p.ts || '') >= FROM)) out.bookings.push({ id: d.id, no: b.no, hall: b.hall, date: b.date, gn: b.gn, cts: b.cts, st: b.st }); (b.pays || []).forEach((p) => { if ((p.mt || 'cash') !== 'cash' && String(p.ts || '') >= FROM) out.pays.push({ bid: d.id, bno: b.no, no: p.no, a: p.a, mt: p.mt, ts: p.ts, d: p.d }); }); });
out.cols = (await db.listCollections()).map((c) => c.id);
try { const J = async (k) => { const d = await db.doc('costs/' + k).get(); try { return JSON.parse((d.data() || {}).j || '[]'); } catch (_) { return []; } };
  const ex = await J('exg'); out.exg = (Array.isArray(ex) ? ex : []).filter((e) => String(e.d || '') >= '2026-12-17');
  const el = await J('elc'); out.elcPay = (Array.isArray(el) ? el : []).filter((e) => String(e.d || '') >= '2026-12-15' && +e.a > 0);
  const cfg = await J('cfg'), CUS = await J('cus'), HOME = await J('home'), EXA = Array.isArray(ex) ? ex : [];
  const U = '2026-12-18', open = (cfg && cfg.open) || {};
  const sweep = CUS.filter((x) => x.k == 'out' && !x.pend && x.d <= U).reduce((t, x) => t + (+x.a || 0), 0);
  const hand = CUS.filter((x) => x.k == 'in' && x.d <= U).reduce((t, x) => t + (+x.a || 0), 0);
  const home = HOME.filter((x) => x.d <= U && (x.mt || 'cash') == 'cash').reduce((t, x) => t + (x.k == 'out' ? +x.a || 0 : -(+x.a || 0)), 0);
  const fs = EXA.filter((e) => e.fs && (e.mt || 'cash') == 'cash' && e.d && e.d <= U).reduce((t, e) => t + (+e.a || 0), 0);
  out.safe = { openCash: open.cash, sweep, hand, home, fs, drawer: (+open.cash || 0) + sweep - hand + home - fs };
  out.vRecent = [];
  for (const k of ['sup', 'emp', 'fix', 'oth', 'trf']) { const L = await J(k); (Array.isArray(L) ? L : []).forEach((x) => { const sub = Array.isArray(x.l) ? x.l : [x]; sub.forEach((e) => { if (String(e.d || '') >= '2026-12-18') out.vRecent.push({ k, n: x.n || '', ...e }); }); }); }
  out.pay19 = []; bk.docs.forEach((d) => { const b = d.data(); (b.pays || []).forEach((p) => { if (String(p.ts || '') >= '2026-12-19' || String(p.d || '') >= '2026-12-19') out.pay19.push({ bno: b.no, no: p.no, a: p.a, mt: p.mt, ts: p.ts, d: p.d }); }); });
  { const d56 = bk.docs.find((d) => d.data().no == 'MC-0056'); if (d56) { const b = d56.data(); const nt = await J('ntf'), ph = String(b.gp || '').replace(/\D/g, ''), wk = Object.keys(nt || {}).filter((k) => k.startsWith('wak|') && ph && k.slice(4).replace(/\D/g, '').endsWith(ph.slice(-9)));
      const wq = ph ? await db.doc('wkq/' + ph).get().catch(() => null) : null;
      out.mc56aw = { st: b.st, slotPend: !!b.slotPend, freeReq: !!b.freeReq, discReq: !!b.discReq, free: !!b.free, payPos: (b.pays || []).filter((p) => +p.a > 0).length, phLen: ph.length, wanoLen: String(b.wano || '').replace(/\D/g, '').length, bpLen: String(b.bp || '').replace(/\D/g, '').length, wanoT: typeof b.wano, ph0: ph[0], wakQ: b.wakQ, wachk: b.wachk ? Object.keys(b.wachk) : null, sendOff: !!(nt && nt.sendOff), ntfB: Object.keys(nt || {}).filter((k) => k.includes(d56.id)).map((k) => [k.split('|')[0], JSON.stringify(nt[k]).slice(0, 120)]), wak: wk.map((k) => JSON.stringify(nt[k]).replace(/\d{6,}/g, '#').slice(0, 200)), wkq: wq && wq.exists ? JSON.stringify(wq.data()).replace(/\d{6,}/g, '#').slice(0, 300) : null, rq: (b.rq || []).map((q) => !!q.ok) };
      out.mc56 = { id: d56.id, keys: Object.keys(b), gn: b.gn, gn2: b.gn2, wal: (b.wal || []).map((w) => [w.k, w.ts, w.st]), amd: (b.amd || []).length, cts: b.cts }; } }
  out.fix18 = { cus: CUS.some((x) => x.id == 'fix18lamcus'), elc: (await J('elc')).some((x) => x.id == 'fix18lamelc'), bk: (await db.doc('diag/bk_fix18_cus').get()).exists };
  { const SUP = await J('sup'), EMP = await J('emp'), FIX = await J('fix'), OTH = await J('oth'), LOC = await J('loc'), ELC2 = await J('elc');
    const B = (await db.collection('bookings').get()).docs.map((d) => d.data());
    const outs = (u) => { const r = []; const ok = (d) => d && d <= u;
      SUP.forEach((x) => (x.l || []).forEach((e) => { if (e.k == 'p' && e.mt != 'loan' && ok(e.d)) r.push({ s: 'sup', d: e.d, mt: e.mt || 'cash', a: +e.a || 0, no: e.no, i: x.n }); }));
      EMP.forEach((x) => (x.l || []).forEach((e) => { if (ok(e.d) && e.mt != 'loan') r.push({ s: 'emp', d: e.d, mt: e.mt || 'cash', a: +e.a || 0, no: e.no, i: x.n }); }));
      EXA.forEach((e) => { if (ok(e.d)) r.push({ s: 'exg', d: e.d, mt: e.mt || 'cash', a: +e.a || 0, no: e.no, i: e.i, fs: e.fs }); });
      ELC2.forEach((e) => { if (ok(e.d) && +e.a > 0) r.push({ s: 'elc', d: e.d, mt: e.mt || 'cash', a: +e.a || 0, no: e.no }); });
      FIX.forEach((x) => (x.l || []).forEach((e) => { if (ok(e.d)) r.push({ s: 'fix', d: e.d, mt: e.mt || 'cash', a: +e.a || 0, no: e.no, i: x.n }); }));
      B.forEach((b) => { if (b.st == 'ملغي' && b.cx && +b.cx.back && ok(b.cx.d)) r.push({ s: 'cx', d: b.cx.d, mt: b.cx.mt || 'cash', a: +b.cx.back, no: b.cx.no }); }); return r; };
    const ins = (u) => { const r = []; OTH.forEach((o) => { if (+o.a > 0 && o.d && o.d <= u) r.push({ s: 'oth', d: o.d, mt: o.mt || 'cash', a: +o.a || 0, i: o.cat }); });
      B.forEach((b) => (b.pays || []).forEach((p) => { if (p.d && p.d <= u) r.push({ s: 'pay', d: p.d, mt: p.mt || 'cash', a: +p.a || 0, no: p.no, i: b.no }); }));
      LOC.forEach((b) => { if (b.st == 'ملغي') return; (b.pays || []).forEach((p) => { if (p.d && p.d <= u) r.push({ s: 'loc', d: p.d, mt: p.mt || 'cash', a: +p.a || 0 }); }); }); return r; };
    const fsO = (u) => EXA.filter((e) => e.fs && (e.mt || 'cash') == 'cash' && e.d && e.d <= u).reduce((t, e) => t + (+e.a || 0), 0);
    const sw = (u) => CUS.filter((x) => x.k == 'out' && !x.pend && x.d <= u).reduce((t, x) => t + (+x.a || 0), 0);
    const hd = (u) => CUS.filter((x) => x.k == 'in' && x.d <= u).reduce((t, x) => t + (+x.a || 0), 0);
    const sum = (L) => L.filter((x) => x.mt == 'cash').reduce((t, x) => t + x.a, 0);
    out.cusBal = {}; for (const u of ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) out.cusBal[u] = (+(cfg.open || {}).cus || 0) + sum(ins(u)) - sum(outs(u)) + hd(u) - sw(u) + fsO(u);
    out.day18 = { ins: ins('2026-12-18').filter((x) => x.d == '2026-12-18' && x.mt == 'cash'), outs: outs('2026-12-18').filter((x) => x.d == '2026-12-18' && x.mt == 'cash'), cus: CUS.filter((x) => x.d == '2026-12-18') };
    out.pend = CUS.filter((x) => x.pend); }
  out.cusRecent = CUS.filter((x) => x.d >= '2026-12-17'); out.homeRecent = HOME.filter((x) => x.d >= '2026-12-17');
  const cl = await J('cls'); out.cls = (Array.isArray(cl) ? cl : []).filter((e) => String(e.d || '') >= '2026-12-17'); } catch (e) { out.exgErr = String(e); }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, key);
console.log('ENC:' + [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// images of the WhatsApp-group photos (wain/trf/card), one encrypted line each, for OCR testing
const encOne = (obj) => { const k = crypto.randomBytes(32), v = crypto.randomBytes(12); const cc = crypto.createCipheriv('aes-256-gcm', k, v); const t = Buffer.concat([cc.update(JSON.stringify(obj)), cc.final()]); return 'IMG:' + [crypto.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, k), v, cc.getAuthTag(), t].map((b) => b.toString('base64')).join('.'); };
sc.docs.forEach((d) => { const x = d.data(); { const w = String(x.wt || ''); if (!(x.wg && (w == '2026-12-21 23:13:37' && !x.wc))) return; } console.log(encOne({ id: d.id, wg: x.wg, wc: x.wc, wt: x.wt, t: x.t, data: x.data })); });
console.log('counts', out.scans.length, out.diag.length, out.elc.length, out.bookings.length, out.pays.length);
// run 2026-12-17T21:11:35
// run 2026-12-17T22:23:52
// run 2026-12-17T22:32:32
// run 2026-12-17T22:46:39
// run 2026-12-17T23:04:28
// run 2026-12-17T23:10:49
// run 2026-12-17T23:21:25
// run 2026-12-17T23:56:20
// run 2026-12-18T00:05:29
// run 2026-12-18T00:10:25
// run 2026-12-18T00:44:21
// run 2026-12-18T00:46:11
// run 2026-12-18T01:02:26
// run 2026-12-18T01:09:07
// run 012738
// run 020408
// run 021838
// run 050025
// run 150030
// run 150605
// run 175752
// run 180011
// run 180635
// run 183014
// run 185340
// run 192233
// run 211756
// run 215036
// run 215237
// run 220031
// run 220251
// run 220614
// run 150023
// run 233407

// run img19
// run 1797723492
// run 1797724102
// run 1797887524
// run 1797887647
// run 1797888011
// run 1797900355
// run 1797900465
// run 1797901181
// run 1797901837
// run 1797901916
// run 1797902216
// run 1797902358
// run 1797902471
// run 1797902591
// run 1797909570
// run 1797909696
