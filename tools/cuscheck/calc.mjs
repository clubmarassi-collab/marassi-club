// READ-ONLY review of how the month figures are made (Dec 2026 and Nov 2026). Writes nothing. Encrypted output.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const L = {}; let CFG = {};
(await db.collection('costs').get()).docs.forEach((d) => { const x = d.data() || {}; let j = null; try { j = x.j != null ? JSON.parse(x.j) : null } catch {} if (j == null) return; if (d.id === 'cfg') CFG = j; else L[d.id] = j; });
const A = (k) => Array.isArray(L[k]) ? L[k] : [];
const EXG = A('exg'), ELC = A('elc'), OTH = A('oth'), EMP = A('emp'), FIX = A('fix'), SUP = A('sup'), TRF = A('trf'), CUS = A('cus');
const inM = (d, ym) => String(d || '').slice(0, 7) == ym, sum = (a, f = (x) => +x.a || 0) => a.reduce((t, x) => t + f(x), 0);
const out = { at: new Date().toISOString(), months: {} };
for (const ym of ['2026-11', '2026-12']) {
  const gx = sum(EXG.filter((x) => inM(x.d, ym) && !x.bid)), gxBid = sum(EXG.filter((x) => inM(x.d, ym) && x.bid)), home = sum(EXG.filter((x) => inM(x.d, ym) && !x.bid && x.cat == 'البيت'));
  const salRate = sum(EMP.filter((e) => e.t == 'm'), (e) => +e.r || 0);
  const empPaid = {}; EMP.forEach((e) => (e.l || []).forEach((p) => { if (inM(p.d, ym) && p.mt != 'loan') { const k = (e.t == 'm' ? 'm_' : 'd_') + (p.k || 'x'); empPaid[k] = (empPaid[k] || 0) + (+p.a || 0) } }));
  const salFor = {}; EMP.forEach((e) => (e.l || []).forEach((p) => { if (p.k == 'sal' && p.m) salFor[p.m] = (salFor[p.m] || 0) + (+p.a || 0) }));
  const fixRate = sum(FIX.filter((x) => x.k != 'draw')), fixPaid = sum(FIX.filter((x) => x.k != 'draw').flatMap((x) => (x.l || []).filter((e) => inM(e.d, ym)))), fixFor = sum(FIX.filter((x) => x.k != 'draw').flatMap((x) => (x.l || []).filter((e) => e.m == ym)));
  const supBuy = sum(SUP.flatMap((x) => (x.l || []).filter((e) => e.k == 'b' && inM(e.d, ym)))), supPay = sum(SUP.flatMap((x) => (x.l || []).filter((e) => e.k == 'p' && inM(e.d, ym))));
  const nW = B.filter((b) => inM(b.date, ym) && b.st != 'ملغي').length;
  out.months[ym] = { nW, gx, gxBid, home, elc: sum(ELC.filter((x) => inM(x.d, ym))), oth: sum(OTH.filter((x) => inM(x.d, ym))), salRate, salPaidFor: salFor[ym] || 0, empPaid, fixRate, fixPaid, fixFor, supBuy, supPay, fixItems: FIX.map((x) => ({ n: x.n, k: x.k, a: x.a, from: x.from || x.s || x.ts || '' })) };
}
out.trfCash = TRF.filter((x) => x.from == 'cash' || x.to == 'cash').map((x) => ({ d: x.d, from: x.from, to: x.to, a: x.a }));
out.empKinds = EMP.map((e) => ({ t: e.t, r: e.r, n: (e.l || []).length, hid: !!e.hid }));
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
