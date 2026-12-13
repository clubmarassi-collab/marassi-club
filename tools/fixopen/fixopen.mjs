// One-off (owner approved 2026-12-13 on the card «الـ 14,000 بتاعة LM-0016 اتقبضت إمتى فعلاً؟» → «زمان يوم 24/11 (قبل السيستم)»):
// R-00154 (LM-0016) 14,000 cash dated 24/11 was entered after the system's opening count, so it was counted twice.
// Same thing the app's «مطابقة مع الفلوس الفعلية» does: opening "with the accountant" (cfg.open.cus) −14,000. The payment itself is NOT touched.
// Aborts unless every expected value matches. Prints flags only — no names, phones or amounts (public repo).
// Usage: node fixopen.mjs <backup-out.json>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const ref = db.doc('costs/cfg');
const res = {};
const bs = await db.collection('bookings').get();
const b = bs.docs.map((d) => d.data()).find((x) => x.no === 'LM-0016');
const p = b && (b.pays || []).filter((x) => x.no === 'R-00154');
if (!p || p.length !== 1 || +p[0].a !== 14000 || p[0].d !== '2026-11-24' || (p[0].mt || 'cash') !== 'cash') throw new Error('R-00154 not as expected — nothing changed');
res.payment_ok = true;
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref);
  const raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('cfg has no j');
  writeFileSync(process.argv[2], JSON.stringify({ path: 'costs/cfg', data: d.data(), at: new Date().toISOString() }));
  const C = JSON.parse(raw);
  C.open = C.open || {};
  if (C.openFix154) { res.already = true; return; }
  if (+C.open.cus !== -409300) throw new Error('opening value differs — nothing changed');
  C.open.cus = -409300 - 14000;
  C.openFix154 = '2026-12-13 R-00154 LM-0016 قبل السيستم';
  tx.set(ref, { j: JSON.stringify(C) }, { merge: true });
  res.changed = true;
});
const C2 = JSON.parse((await ref.get()).data().j);
res.after_ok = +C2.open.cus === -423300;
if (res.changed) await db.collection('log').doc('fixopen_' + Date.now()).set({ t: new Date().toISOString(), a: '🧮 تصحيح الرصيد الافتتاحي (مع المحاسبة) −14,000: دفعة R-00154 (LM-0016) اتقبضت 24/11 قبل بداية السيستم وكانت محسوبة في أول عدّ — الدفعة زي ما هي', ref: 'LM-0016', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
