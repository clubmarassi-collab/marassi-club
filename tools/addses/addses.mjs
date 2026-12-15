// One-off (owner 2026-12-15: Ahmed Afifi shoots the session, cost 1000, sell 3000):
// 1) add «فوتوسيشن – أحمد عفيفي» 3000/1000 in his section, linked to him;
// 2) hide the old K&K «فوتوسيشن» (c_pho) from NEW bookings only (mo=[13]); bookings that already have it keep it, price and supplier unchanged.
// Backs up costs/ads first. Prints flags only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const uid = () => 'i' + Date.now() + Math.random().toString(36).slice(2, 6);
const G = 'تصوير سيشن – أحمد عفيفي', N = 'فوتوسيشن – أحمد عفيفي';
const rS = db.doc('costs/sup'), rA = db.doc('costs/ads');
const res = {};
await db.runTransaction(async (tx) => {
  const [dS, dA] = await Promise.all([tx.get(rS), tx.get(rA)]);
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), ads: dA.data() }));
  const SUP = JSON.parse(dS.data().j), ADS = JSON.parse(dA.data().j);
  const s = SUP.find((z) => /عفيفي/.test(z.n || ''));
  if (!s) throw new Error('supplier missing');
  if (ADS.some((x) => x.n === N)) res.add = 'already';
  else { const i = ADS.reduce((m, x, k) => (x.sp === s.id ? k : m), -1); ADS.splice(i < 0 ? ADS.length : i + 1, 0, { id: uid(), n: N, p: 3000, c: 1000, sh: 0, opts: [], g: G, sp: s.id }); res.add = 'added'; }
  const o = ADS.find((x) => x.id === 'c_pho');
  // owner 21:11 «ده حاجه وده حاجه»: K&K session stays offered — undo the hide.
  if (o && Array.isArray(o.mo) && o.mo.length === 1 && o.mo[0] === 13) { delete o.mo; res.hide = 'unhidden'; } else res.hide = 'nothing';
  tx.set(rA, { j: JSON.stringify(ADS) }, { merge: true });
});
const A2 = JSON.parse((await rA.get()).data().j);
res.ok = !(A2.find((x) => x.id === 'c_pho') || {}).mo && A2.some((x) => x.n === N && +x.p === 3000 && +x.c === 1000 && x.g === G);
await db.collection('log').doc('unhide_' + Date.now()).set({ t: new Date().toISOString(), a: '📸 رجوع «فوتوسيشن» بتاع خالد وكريم يظهر في الحجوزات الجديدة (الاتنين موجودين: خالد وكريم وأحمد عفيفي)', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
if (!res.ok) process.exit(1);
