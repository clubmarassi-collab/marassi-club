// One-off (owner asked 2026-12-18): V-00201 (1,800 cash, 18/12, «كرين فرح مراسي 18/12/2026») was recorded under
// «فوتوغرافر – أحمد عفيفي» by mistake; it belongs to the crane supplier «أحمد سليمان». Move the SAME entry (same voucher no.,
// date, amount, method, safe, user, ts) to the crane supplier, creating that supplier only if missing. Nothing is deleted.
// Backs up costs/sup first (arg 1). Prints flags only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const AF = 'i1797368317071zkv4', NO = 'V-00201', TS = '2026-12-18T19:52:09.004Z';
const rS = db.doc('costs/sup');
const res = {};
let moved;
await db.runTransaction(async (tx) => {
  const dS = await tx.get(rS);
  const jS = (dS.data() || {}).j;
  if (typeof jS !== 'string') throw new Error('costs/sup missing');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), sup: dS.data() }));
  const SUP = JSON.parse(jS);
  if (!Array.isArray(SUP) || SUP.length < 5) throw new Error('unexpected shape');
  let cr = SUP.find((z) => /سليمان/.test(z.n || '') && /كرين|ونش/.test(z.n || ''));
  const af = SUP.find((z) => z.id === AF);
  const i = af ? (af.l || []).findIndex((e) => e.no === NO && e.ts === TS && +e.a === 1800 && e.k === 'p') : -1;
  if (i < 0) {
    if (cr && (cr.l || []).some((e) => e.no === NO && e.ts === TS)) { res.already = 1; return; }
    throw new Error('entry not found');
  }
  if (!cr) {
    cr = { id: 'i' + Date.now() + Math.random().toString(36).slice(2, 6), n: 'كرين – أحمد سليمان', p: '', d: 'كرين الأفراح', t: '', its: [], nmode: 'wedding', kind: 'svc', lk: [], pay: 'acct', dayIts: [], l: [], hall: '', mode: 'buy', mf: 0, mfs: '2026-12', mfn: '' };
    SUP.push(cr); res.created = 1;
  }
  [moved] = af.l.splice(i, 1);
  cr.l = (cr.l || []).concat([moved]);
  res.moved = 1; res.crId = cr.id;
  tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true });
});
const S2 = JSON.parse((await rS.get()).data().j);
const af2 = S2.find((z) => z.id === AF), cr2 = S2.find((z) => /سليمان/.test(z.n || '') && /كرين|ونش/.test(z.n || ''));
const ok = !!cr2 && (cr2.l || []).filter((e) => e.no === NO).length === 1 && !(af2.l || []).some((e) => e.no === NO) && S2.flatMap((s) => s.l || []).filter((e) => e.no === NO).length === 1;
const sum = (s) => (s.l || []).filter((e) => e.k == 'p' && !e.ln).reduce((t, e) => t + (+e.a || 0), 0);
if (res.moved) {
  const t = new Date().toISOString();
  await db.collection('log').doc('supfix_' + Date.now()).set({ t, a: '🔁 تصحيح: إيصال صرف V-00201 (1,800 ج نقدي – 18/12 – كرين فرح مراسي 18/12/2026) اتنقل من «فوتوغرافر – أحمد عفيفي» لـ«' + cr2.n + '» بنفس الرقم والتاريخ والمبلغ والخزنة', ref: NO, u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
  await db.collection('audit').doc('supfix_' + Date.now()).set({ t, c: 'costs', d: 'sup', ref: 'sup', un: 'السيستم (بطلب المالك)', role: 'owner', dv: 'server', ch: [{ p: '[id:' + AF + '].l[no:' + NO + ']', o: JSON.stringify(moved), n: null }, { p: '[id:' + cr2.id + '].l[no:' + NO + ']', o: null, n: JSON.stringify(moved) }] });
}
console.log(JSON.stringify({ ok, ...res, afPaid: sum(af2), crPaid: sum(cr2), crLen: (cr2.l || []).length, supN: S2.length }));
if (!ok) process.exit(1);
