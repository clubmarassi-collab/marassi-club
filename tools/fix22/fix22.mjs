// One-time 22/12: the two card photos sent 21/12 23:14 Cairo, captioned for a Marassi 22/4/2027 wedding, were put on MC-0055 (Marassi 15/3/2027)
// because the «back after front» rule ran before the caption date. Move them to the one Marassi booking on 2027-04-22. Backup in diag/bk_fix22. Logs codes only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const C = 'true_120363405573539672@g.us_', IDS = [C + 'A5F25A52A5963FBD28E536866F38509E_211527240040605@lid', C + 'A55F762C06300C2E44A349BD7CFCCDD6_211527240040605@lid'];
await db.runTransaction(async (t) => {
  const bk = await t.get(db.collection('bookings').where('date', '==', '2027-04-22'));
  const ds = []; for (const id of IDS) ds.push(await t.get(db.doc('scans/' + id)));
  const cand = bk.docs.map((d) => d.data()).filter((b) => b.st != 'ملغي' && (b.hall || 'm') == 'm');
  if (cand.length != 1) { console.log('bookings on that date:', cand.length, '— nothing done'); return; }
  const meta = ds.filter((d) => d.exists).map((d) => { const x = { ...d.data() }; delete x.data; return { id: d.id, ...x }; });
  t.set(db.doc('diag/bk_fix22'), { j: JSON.stringify(meta), at: new Date().toISOString() });
  let n = 0; for (const d of ds) if (d.exists && d.data().r == 'MC-0055') { t.update(d.ref, { r: cand[0].no, t: 'بطاقة صاحب الحجز — ' + cand[0].no }); n++; }
  console.log('done moved', n, '→', cand[0].no);
});
