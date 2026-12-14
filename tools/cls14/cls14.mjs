// One-off (owner 2026-12-14 23:26 Cairo: «الفلوس دي خلاص ٢٠٠ الف في خزنه البيت»): the 14/12 closing counted the office
// safe BEFORE the owner moved 200,000 to the home safe (recorded in costs/home, dated 14/12). So the saved count is
// 200,000 too high. Changes ONLY the cash figure of the 14/12 closing: 228,360 → 28,360. Aborts unless the home move
// exists and the closing still says 228,360. Prints flags only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const R = { cls: db.doc('costs/cls'), home: db.doc('costs/home') };
const D = '2026-12-14', FROM = 228360, TO = 28360, MV = 200000, TS = new Date().toISOString();
const res = {};
await db.runTransaction(async (tx) => {
  const [c, h] = await Promise.all([tx.get(R.cls), tx.get(R.home)]);
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, cls: c.data(), home: h.data() }));
  const CLS = JSON.parse(c.data().j), HOME = JSON.parse((h.data() || {}).j || '[]');
  res.homeMove = HOME.some((x) => x && x.d === D && x.k !== 'out' && +x.a === MV && (x.mt || 'cash') === 'cash');
  const r = CLS.find((x) => x && x.d === D);
  res.cls = !!r;
  if (r && r.c && +r.c.cash === TO) { res.already = true; return; }
  if (!res.homeMove) throw new Error('home move not found ' + JSON.stringify(res));
  if (!r || !r.c || +r.c.cash !== FROM) throw new Error('closing not as expected ' + JSON.stringify(res));
  r.c.cash = TO;
  r.note = ((r.note || '') + ' | اتعدّلت النقدية بعد ما المالك نقل 200,000 لخزنة البيت (بطلبه)').replace(/^ \| /, '');
  r.fixTs = TS;
  tx.set(R.cls, { j: JSON.stringify(CLS) }, { merge: true });
  res.fixed = true;
});
const C = JSON.parse((await R.cls.get()).data().j);
res.now = (C.find((x) => x && x.d === D) || { c: {} }).c.cash === TO;
console.log(JSON.stringify(res));
