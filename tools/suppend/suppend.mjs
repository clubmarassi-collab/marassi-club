// READ-ONLY: which supplier WhatsApp messages are still waiting (payments, statements, monthly orders) and why.
// Writes nothing. Public repo: details are printed only ENCRYPTED with pub.pem; plain output = counts only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs'; import cr from 'node:crypto'; import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const J = async (k) => { const d = (await fs.collection('costs').doc(k).get()).data(); try { return JSON.parse(d && d.j || 'null'); } catch { return null; } };
const SUP = (await J('sup')) || [], NTF = (await J('ntf')) || {};
const B = (await fs.collection('bookings').get()).docs.map((d) => d.data());
const dg = (s) => String(s || '').replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[^0-9]/g, '');
const wakNum = (d) => { d = dg(d); if (d.startsWith('00')) d = d.slice(2); if (d.length == 12 && d.startsWith('201')) d = '0' + d.slice(2); if (d.length == 11 && d.startsWith('01')) return d != '01000577739' ? d : ''; return d.length >= 8 && d.length <= 15 && /^[1-9]/.test(d) ? d : ''; };
const WAKS = (p) => { const w = NTF['wak|' + (wakNum(p) || dg(p))]; return w && w.st == 'LIKELY' && String(w.ts || '') < '2026-12-11T08:20:00.000Z' ? undefined : w; };
const isClient = (s) => { const ph = wakNum(s.p); if (ph.length < 8) return false; return B.some((b) => b && [b.gp, b.bp, b.wano].some((x) => wakNum(x || '') == ph)); };
const NT_GO = '2026-12-13T16:30:00.000Z', SUP_API_GO = '2026-12-12T22:00:00.000Z', SUP_GO = '2026-12-11T06:30:00.000Z';
// Worker messages (sup_*)
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken;
let WM = []; try { const r = await fetch('https://marassi-whatsapp.clubmarassi.workers.dev/messages?limit=500', { headers: { authorization: 'Bearer ' + tk } }); const j = await r.json(); WM = (j.messages || []).filter((m) => /^sup_/.test(m.kind)).map((m) => ({ idem: m.idem, kind: m.kind, to: m.to_num, st: m.status, at: m.created_at, err: m.err_code || m.err_text || '' })); } catch (e) { WM = [{ err: String(e) }]; }
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
const CFG = (await J('cfg')) || {}, ADS = (await J('ads')) || [], BSV = (await J('bsv')) || [];
const L = new Function('B', 'ADS', 'BSV', 'CFG', 'SUP', readFileSync('monlogic.js', 'utf8') + ';return {monRows,monDiff,smTxt,supHash};')(B, ADS, BSV, CFG, SUP);
const fu = (z) => String(z.d || '') >= today;
const orders = SUP.filter((sp) => (sp.nmode == 'month' || sp.mimg)).map((sp) => {
  const cur = today.slice(0, 7), nx = (() => { const d = new Date(cur + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 7); })();
  const yms = new Set(Object.keys(NTF).filter((k) => k.startsWith('mon|' + sp.id + '|')).map((k) => k.split('|')[2]).filter((m) => m.slice(0, 7) >= cur));
  (sp.mhalf ? [cur + 'a', cur + 'b', nx + 'a', nx + 'b'] : [cur, nx]).forEach((m) => yms.add(m));
  const months = [...yms].sort().map((ym) => {
    let rows; try { rows = L.monRows(sp, ym); } catch (e) { return { ym, err: String(e) }; }
    const prev = NTF['mon|' + sp.id + '|' + ym] || null;
    const df = prev && prev.rows ? L.monDiff({ rows: prev.rows.filter(fu) }, rows.filter(fu)).map(([k, z, o]) => ({ k, d: z.d, h: z.h, now: L.smTxt(z), was: o ? L.smTxt(o) : undefined })) : null;
    return { ym, sentAt: prev && prev.ts, by: prev && prev.u, api: prev && prev.api, sameHash: prev ? (prev.h || (prev.rows && L.supHash(prev.rows, today))) === L.supHash(rows, today) : null, rowsNow: rows.filter(fu).length, neverSent: !prev, diff: df, comingRows: !prev ? rows.filter(fu).map((z) => z.d + ' ' + z.h + ': ' + L.smTxt(z)) : undefined };
  });
  return { n: sp.n, nmode: sp.nmode, mhalf: sp.mhalf, ph: wakNum(sp.p), months };
});
const sups = SUP.map((s) => {
  const ph = wakNum(s.p), w = ph ? WAKS(ph) : null;
  const pend = [], recent = [];
  (s.l || []).forEach((e) => {
    if (!e || !e.ts || e.ts < '2026-12-01') return;
    const isPay = e.k == 'p' && !e.lnd && e.mt != 'loan' && +e.a > 0;
    const isGoodsIn = e.k == 'b' && s.kind == 'goods' && !e.ob && e.it && +e.a > 0;
    if (!isPay && !isGoodsIn) return;
    const key = (e.k == 'b' ? 'awb|' : 'awv|') + s.id + '|' + e.ts, done = NTF[key];
    const row = { k: e.k, a: e.a, d: e.d, ts: e.ts, no: e.no, i: e.i, mt: e.mt, sent: done ? { ts: done.ts, api: done.api, u: done.u } : null, apif: NTF['apif|' + key] || null, retries: NTF['supr|' + key] || 0 };
    row.eligibleOfficial = isPay ? e.ts >= SUP_API_GO : e.ts >= NT_GO;
    (done ? recent : pend).push(row);
  });
  const mon = Object.fromEntries(Object.entries(NTF).filter(([k]) => k.startsWith('mon|' + s.id + '|')).map(([k, v]) => [k.split('|')[2], { ts: v.ts, u: v.u, api: v.api, n: (v.rows || []).length, pr: v.pr }]));
  return { id: s.id, n: s.n, cn: s.cn, kind: s.kind, nmode: s.nmode, mimg: s.mimg, mhalf: s.mhalf, ph, hasPh: !!ph, client: isClient(s), wak: w || null, supuv: NTF['supuv|' + s.id] || null, pend, recent, mon };
});
const keyFlags = Object.fromEntries(Object.entries(NTF).filter(([k]) => /^(sendOff|waApi|api)/.test(k)).map(([k, v]) => [k, v]));
const BK = B.filter((b) => ['MC-0015','MC-0014','LM-0014'].includes(b.no)).map((b) => ({ no: b.no, date: b.date, hall: b.hall, st: b.st, keys: Object.keys(b), amd: b.amd, wal: b.wal, ts: b.ts, uts: b.uts, ets: b.ets, mts: b.mts }));
const sweet = SUP.map((sp) => ({ n: sp.n, wak: (wakNum(sp.p) ? WAKS(wakNum(sp.p)) : null), its: sp.its, kind: sp.kind, nmode: sp.nmode, mimg: sp.mimg, mhalf: sp.mhalf, rows: (() => { try { return L.monRows(sp, '2026-12').filter((z) => z.d >= '2026-12-14' && z.d <= '2026-12-18').map((z) => z.d + ' ' + z.h + ': ' + L.smTxt(z)); } catch (e) { return String(e); } })(), prevRows: ((NTF['mon|' + sp.id + '|2026-12'] || {}).rows || []).filter((z) => z.d >= '2026-12-14' && z.d <= '2026-12-18').map((z) => z.d + ' ' + z.h + ': ' + L.smTxt(z)) }));
let DG = {}; try { (await fs.collection('diag').get()).docs.forEach((d) => { const x = JSON.stringify(d.data()); if (/sup|mon\|/.test(x)) DG[d.id] = (x.match(/[^"]{0,40}(sup\.|mon\|)[^"]{0,120}/g) || []).slice(-60); }); } catch (e) { DG = String(e); }
const det = { BK, sweet, DG, today, orders, sendOff: NTF.sendOff, keyFlags, sups, worker: WM };
const ak = cr.randomBytes(32), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', ak, iv); const ct2 = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(det))), c.final()]);
const enc = [cr.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, ak), iv, c.getAuthTag(), ct2].map((b) => b.toString('base64')).join('.');
console.log(JSON.stringify({ n_sup: SUP.length, n_pend: sups.reduce((t, s) => t + s.pend.length, 0), n_worker_sup: WM.length, enc }));
// run 1797283035
// run 1797283435
// run 1797284289
// run 1797285589
