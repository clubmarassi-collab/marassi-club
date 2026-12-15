// One-off (owner asked 2026-12-15 in the project thread): add supplier «فوتوغرافر – أحمد عفيفي» (session photos)
// with his own price section «تصوير سيشن – أحمد عفيفي» and 4 items (sell / cost as the owner gave them).
// Only ADDS: nothing existing is changed or removed. Safe to re-run (skips what already exists).
// Backs up costs/sup + costs/ads first. Prints flags only (public repo).
// Usage: node addsup.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const uid = () => 'i' + Date.now() + Math.random().toString(36).slice(2, 6);
const G = 'تصوير سيشن – أحمد عفيفي';
const ITEMS = [
  { n: 'طابلوه 30×40', p: 300, c: 100 },
  { n: 'ألبوم فوتو بوك', p: 1500, c: 1000 },
  { n: 'ألبوم عادي', p: 1300, c: 800 },
  { n: 'طابلوه 20×20', p: 150, c: 70 },
];
const rS = db.doc('costs/sup'), rA = db.doc('costs/ads');
const res = {};
await db.runTransaction(async (tx) => {
  const [dS, dA] = await Promise.all([tx.get(rS), tx.get(rA)]);
  const jS = (dS.data() || {}).j, jA = (dA.data() || {}).j;
  if (typeof jS !== 'string' || typeof jA !== 'string') throw new Error('costs/sup or costs/ads missing');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), sup: dS.data(), ads: dA.data() }));
  const SUP = JSON.parse(jS), ADS = JSON.parse(jA);
  if (!Array.isArray(SUP) || SUP.length < 5 || !Array.isArray(ADS) || ADS.length < 10) throw new Error('unexpected data shape');
  let s = SUP.find((z) => /عفيفي/.test(z.n || ''));
  if (s) res.supplier = 'already';
  else {
    s = { id: uid(), n: 'فوتوغرافر – أحمد عفيفي', p: '', d: 'تصوير سيشن + طابلوهات وألبومات', t: '', its: [], nmode: 'wedding', kind: 'svc', lk: [], pay: 'acct', dayIts: [], l: [], hall: '', mode: 'buy', mf: 0, mfs: '2026-12', mfn: '' };
    SUP.push(s);
    res.supplier = 'added';
  }
  for (const it of ITEMS) {
    if (ADS.some((x) => (x.n || '').trim() === it.n)) { res[it.n] = 'already'; continue; }
    ADS.push({ id: uid(), n: it.n, p: it.p, c: it.c, sh: 0, opts: [], g: G, sp: s.id });
    res[it.n] = 'added';
  }
  tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true });
  tx.set(rA, { j: JSON.stringify(ADS) }, { merge: true });
});
const S2 = JSON.parse((await rS.get()).data().j), A2 = JSON.parse((await rA.get()).data().j);
const s2 = S2.find((z) => /عفيفي/.test(z.n || ''));
const ok = !!s2 && ITEMS.every((it) => A2.some((x) => x.n === it.n && x.sp === s2.id && +x.p === it.p && +x.c === it.c && x.g === G));
await db.collection('log').doc('addsup_' + Date.now()).set({ t: new Date().toISOString(), a: '📸 إضافة مورد «فوتوغرافر – أحمد عفيفي» وقسم «' + G + '»: طابلوه 30×40 (300/100)، ألبوم فوتو بوك (1,500/1,000)، ألبوم عادي (1,300/800)، طابلوه 20×20 (150/70) — بيع/تكلفة', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify({ ok, n: Object.values(res).filter((v) => v === 'added').length, dup: Object.values(res).filter((v) => v === 'already').length }));
if (!ok) process.exit(1);
