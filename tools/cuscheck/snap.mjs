// READ-ONLY money snapshot, before/after an update (owner 2026-12-23: «دي فلوس عملاء»). Writes nothing.
// Per booking: paid total, payment count, discount and a fingerprint of every money field; per list: count + fingerprint;
// treasury: accountant's cash parts, office safe, home safe, wallet. Output is encrypted (public repo); only the private key reads it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const h = (v) => crypto.createHash('sha256').update(JSON.stringify(v ?? null)).digest('hex').slice(0, 16);
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const L = {}; let CFG = {}; const listH = {};
(await db.collection('costs').get()).docs.forEach((d) => { const x = d.data() || {}; let j = null; try { j = x.j != null ? JSON.parse(x.j) : null } catch {} if (j == null) return; listH[d.id] = { n: Array.isArray(j) ? j.length : Object.keys(j).length, h: h(j) }; if (d.id === 'cfg') CFG = j; else L[d.id] = j; });
const A = (k) => Array.isArray(L[k]) ? L[k] : [];
const OTH = A('oth'), SUP = A('sup'), EMP = A('emp'), EXG = A('exg'), ELC = A('elc'), FIX = A('fix'), CUS = A('cus'), HOME = A('home'), LOC = A('loc');
const sum = (a) => a.reduce((t, x) => t + (+x.a || 0), 0);
const bk = {}; for (const b of B) { const p = b.pays || []; const money = { pays: p, disc: b.disc, adds: b.adds, free: b.free, freeAmt: b.freeAmt, pr: b.pr, price: b.price, pk: b.pk, svc: b.svc, cx: b.cx, st: b.st };
  bk[b.id] = { no: b.no, st: b.st, paid: sum(p), n: p.length, disc: +b.disc || 0, h: h(money), lastTs: [...p.map((x) => x.ts || ''), ...(b.amd || []).map((x) => x.ts || ''), String(b.uts || b.ts || '')].sort().pop() || '' } }
const ins = [], outs = [];
OTH.forEach((o) => { if (+o.a > 0) ins.push({ mt: o.mt || 'cash', a: +o.a || 0 }) });
B.forEach((b) => (b.pays || []).forEach((p) => { if (!p.pre) ins.push({ mt: p.mt || 'cash', a: +p.a || 0 }) }));
LOC.forEach((b) => { if (b.st == 'ملغي') return; (b.pays || []).forEach((p) => ins.push({ mt: p.mt || 'cash', a: +p.a || 0 })) });
SUP.forEach((x) => (x.l || []).forEach((e) => { if (e.k == 'p' && e.mt != 'loan') outs.push({ mt: e.mt || 'cash', a: +e.a || 0 }) }));
EMP.forEach((x) => (x.l || []).forEach((e) => { if (e.mt != 'loan') outs.push({ mt: e.mt || 'cash', a: +e.a || 0 }) }));
EXG.forEach((e) => outs.push({ mt: e.mt || 'cash', a: +e.a || 0, fs: e.fs, own: e.own }));
ELC.forEach((e) => { if (+e.a > 0) outs.push({ mt: e.mt || 'cash', a: +e.a || 0 }) });
FIX.forEach((x) => (x.l || []).forEach((e) => outs.push({ mt: e.mt || 'cash', a: +e.a || 0 })));
B.forEach((b) => { if (b.st == 'ملغي' && b.cx && +b.cx.back) outs.push({ mt: b.cx.mt || 'cash', a: +b.cx.back }) });
const by = (a, m) => sum(a.filter((x) => x.mt == m));
const cout = outs.filter((x) => x.mt == 'cash'), hand = CUS.filter((x) => x.k == 'in'), sweep = CUS.filter((x) => x.k == 'out' && !x.pend);
const open = CFG.open || {};
const cus = (+open.cus || 0) + by(ins, 'cash') - by(outs, 'cash') + sum(hand) - sum(sweep) + sum(cout.filter((x) => x.fs || x.own));
const homeMvCash = HOME.filter((x) => (x.mt || 'cash') == 'cash').reduce((t, x) => t + (x.k == 'out' ? +x.a || 0 : -(+x.a || 0)), 0);
const drawer = (+open.cash || 0) + sum(sweep) - sum(hand) + homeMvCash - sum(cout.filter((x) => x.fs));
const home = HOME.reduce((t, x) => t + (x.k == 'out' ? -(+x.a || 0) : +x.a || 0), 0);
const ch = {}; for (const m of ['cash', 'insta', 'wallet', 'bank', 'visa']) ch[m] = { in: by(ins, m), out: by(outs, m), open: +open[m] || 0 };
const D23 = []; const pick = (src, e, extra = {}) => { if (e.d == '2026-12-23' || String(e.ts || '') >= '2026-12-23T19') D23.push({ src, d: e.d, a: +e.a || 0, mt: e.mt, cat: e.cat, k: e.k, no: e.no, i: e.i, ts: e.ts, fs: e.fs, own: e.own, ...extra }) };
EXG.forEach((e) => pick('exg', e)); OTH.forEach((e) => pick('oth', e)); ELC.forEach((e) => pick('elc', e)); EMP.forEach((x) => (x.l || []).forEach((e) => pick('emp', e, { who: x.n }))); SUP.forEach((x) => (x.l || []).forEach((e) => pick('sup', e, { who: x.n }))); FIX.forEach((x) => (x.l || []).forEach((e) => pick('fix', e, { who: x.n }))); CUS.forEach((e) => pick('cus', e)); HOME.forEach((e) => pick('home', e));
const out = { lastCls: (Array.isArray(L.cls) ? L.cls : []).slice(-2), lastCus: CUS.slice(-2), D23, at: new Date().toISOString(), n: B.length, bk, lists: listH, tre: { cus, drawer, home, ch, hand: sum(hand), sweep: sum(sweep) } };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// 2026-12-23T22:46:40
// 2026-12-23T23:14:28
// 2026-12-23T23:19:34
// 2026-12-23T23:38:22
