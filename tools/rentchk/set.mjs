// One monthly item goes up from 2027-01 on the owner's word (2/1/2027); earlier months keep the old amount. Backup first, one transaction, runs once. No amount is written here or printed.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), ID = 'i1796104648482vpqv', D = '2027-01-01', key = 'f.' + ID + '.a', ts = new Date().toISOString();
const fixR = db.doc('costs/fix'), pxR = db.doc('costs/pxh');
const [f0, p0] = await Promise.all([fixR.get(), pxR.get()]);
await getStorage().bucket('marassi-app-backups').file('manual/monthly-item-' + ts.replace(/\W/g, '') + '.json').save(JSON.stringify({ fix: f0.data() || null, pxh: p0.data() || null }));
const r = await db.runTransaction(async (t) => {
  const [f, p] = [await t.get(fixR), await t.get(pxR)], L = JSON.parse(f.data().j), H = p.exists ? JSON.parse(p.data().j) : [];
  const x = L.find((z) => z.id === ID); if (!x) return 'missing';
  if (H.some((h) => h.k === key)) return 'already';
  if ((x.l || []).some((e) => (e.m || String(e.d).slice(0, 7)) >= '2027-01')) return 'paid';
  const old = +x.a, now = Math.ceil((old + 1) / 1000) * 1000; x.a = now;
  H.push({ id: 'px' + Date.now(), k: key, v: old, to: ts, d: D, s: 1 });
  t.set(fixR, { ...f.data(), j: JSON.stringify(L) }); t.set(pxR, { ...(p.data() || {}), j: JSON.stringify(H) });
  const who = { un: 'السيستم (بطلب المالك)', dv: 'server' }, m = (n) => n.toLocaleString('en-US') + ' ج';
  t.set(db.collection('log').doc(), { t: ts, a: '✏️ «' + x.n + '» بقى ' + m(now) + ' من يناير 2027 (كان ' + m(old) + ')', ref: '', u: '', ...who });
  t.set(db.collection('audit').doc(), { t: ts, c: 'costs', d: 'fix', ref: 'fix', role: 'owner', ...who, ch: [{ p: '[id:' + ID + '].a', o: old, n: now }] });
  return 'done';
});
console.error('set: ' + r);
