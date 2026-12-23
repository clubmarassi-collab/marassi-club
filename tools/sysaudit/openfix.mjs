// One-off (owner approved on a card 2026-12-23): receipt R-00205 (LM-0043) was cash received before the system started, entered late
// with its true date. The opening balance already held that cash, so it counted twice. The opening (cfg.open.cus) goes down by the
// receipt's amount, once (flag openFix205) — same as R-00154 on 13/12. The receipt and booking are not touched.
// usage: node openfix.mjs backup <file> | node openfix.mjs apply      — prints flags only (public repo)
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), rC = db.doc('costs/cfg');
const NO = 'LM-0043', R = 'R-00205', START = '2026-12-04', FLAG = 'openFix205';
if (process.argv[2] === 'backup') { writeFileSync(process.argv[3], JSON.stringify({ at: new Date().toISOString(), cfg: (await rC.get()).data() })); console.log('backup ok'); process.exit(0); }
const q = await db.collection('bookings').where('no', '==', NO).get();
if (q.size !== 1) throw new Error('expected one booking');
const p = (q.docs[0].data().pays || []).filter((x) => x.no === R);
if (p.length !== 1 || p[0].mt !== 'cash' || !(p[0].d < START) || !(+p[0].a > 0)) throw new Error('receipt is not a pre-system cash payment');
const amt = +p[0].a;
const res = await db.runTransaction(async (tx) => {
  const d = (await tx.get(rC)).data(), c = JSON.parse(d.j);
  if (c[FLAG]) return { already: 1 };
  if (!c.open || !Number.isFinite(+c.open.cus) || !c.open.cus) throw new Error('unexpected opening');
  const o = +c.open.cus, n = o - amt, t = new Date().toISOString(), un = 'السيستم (بطلب المالك)';
  c.open.cus = n; c[FLAG] = t;
  tx.set(rC, { j: JSON.stringify(c) }, { merge: true });
  tx.set(db.doc('log/' + FLAG), { t, a: '🔁 الرصيد الافتتاحي اتظبط: عربون ' + NO + ' (لامور 16/4/2027) إيصال ' + R + ' مستلم قبل السيستم وكان محسوب مرتين', ref: NO, u: '', un, dv: 'server' });
  tx.set(db.doc('audit/' + FLAG), { t, c: 'costs', d: 'cfg', ref: 'cfg', un, role: 'owner', dv: 'server', ch: [{ p: 'open.cus', o: String(o), n: String(n) }] });
  return { changed: 1, diffOk: o - n === amt };
});
const ok = !!JSON.parse((await rC.get()).data().j)[FLAG];
console.log(JSON.stringify({ ok, ...res })); if (!ok) process.exit(1);
