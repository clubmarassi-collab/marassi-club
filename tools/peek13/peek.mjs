// READ-ONLY: data needed to record two owner-paid expenses on 13/12 (buffet rent to Hassan, hall supplies to Shukri).
// Writes nothing. Public repo: details printed only ENCRYPTED with pub.pem; plain output = counts only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs'; import cr from 'node:crypto';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const J = async (k) => { const d = (await fs.collection('costs').doc(k).get()).data(); try { return JSON.parse(d && d.j || 'null'); } catch { return null; } };
const [EXG, SUP, OTH, CFG, SEQ, CLS, CUS, EMP] = await Promise.all(['exg', 'sup', 'oth', 'cfg', 'seq', 'cls', 'cus', 'emp'].map(J));
const B = (await fs.collection('bookings').get()).docs.map((d) => d.data());
const re = /حسن|شكر|بوفي|طلبات/;
const D = '2026-12-13';
const det = {
  bk13: B.filter((b) => b && b.date >= '2026-12-12' && b.date <= '2026-12-14').map((b) => ({ id: b.id, no: b.no, hall: b.hall, date: b.date, st: b.st, gn: b.gn, xbuf: b.xbuf })),
  exg13: (EXG || []).filter((e) => e.d >= '2026-12-12'),
  exgMatch: (EXG || []).filter((e) => re.test((e.cat || '') + ' ' + (e.i || ''))),
  exgCats: [...new Set((EXG || []).map((e) => e.cat))],
  exgLast: (EXG || []).slice(-5),
  sups: (SUP || []).map((s) => ({ id: s.id, n: s.n, kind: s.kind, pay: s.pay, hall: s.hall, lk: s.lk, nmode: s.nmode, ph: s.p ? 'y' : '', nl: (s.l || []).length, last: (s.l || []).slice(-6) })).filter((s) => re.test(s.n || '') || s.last.some((e) => re.test(e.i || ''))),
  supNames: (SUP || []).map((s) => s.n),
  othMatch: (OTH || []).filter((o) => re.test((o.cat || '') + ' ' + (o.w || '')) || o.k == 'buf').slice(-15),
  oth13: (OTH || []).filter((o) => o.d >= '2026-12-12'),
  cfgBuf: Object.fromEntries(Object.entries(CFG || {}).filter(([k]) => /^buf/.test(k))),
  seq: SEQ,
  cls: (CLS || []).slice(-3),
  cus13: (CUS || []).filter((c) => c.d >= '2026-12-12'),
  empMatch: (EMP || []).filter((e) => re.test(e.n || '')).map((e) => ({ id: e.id, n: e.n })),
};
const ak = cr.randomBytes(32), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', ak, iv); const ct2 = Buffer.concat([c.update(JSON.stringify(det)), c.final()]);
const enc = [cr.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, ak), iv, c.getAuthTag(), ct2].map((b) => b.toString('base64')).join('.');
console.log(JSON.stringify({ n_exg: (EXG || []).length, n_sup: (SUP || []).length, enc }));
// rerun 1797202381
