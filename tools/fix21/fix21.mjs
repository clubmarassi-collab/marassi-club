// One-time 21/12 (checked by looking at the photos): fix the free reader's meter misreads of 19–20/12 and two card photos put on the wrong booking.
// Meters: Lamour 19/12 = 717.53 (was unread), Lamour 20/12 = 415.60 (saved 1415.6), office 20/12 = 759.64 (saved 1159.64), Marassi 20/12 = 1252.08 (was unread).
// Cards: back of the LM-0041 groom's card went to MC-0054 → moved to LM-0041. The two photos captioned for a Marassi 31/3/2027 booking are a woman's card,
// not the MC-0054 groom (MC-0054 is another date) → moved to the Marassi 31/3/2027 booking if exactly one exists, else back to «محتاجة ربط».
// Nothing deleted. Backups (no image data) in diag/bk_fix21_*. Logs flags/codes only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const M = 'false_120363408948412565@g.us_3A', C = 'true_120363405573539672@g.us_';
const S = { l19a: M + '7122E1905C1A25C6C9_50753762763006@lid', l19b: M + 'E4CACB0CDD675C6BE8_50753762763006@lid',
  l20a: M + '17FD95AC73D00C8F92_50753762763006@lid', l20b: M + '0187C9E0A94E575EE9_50753762763006@lid',
  o20a: M + '1084C24E9E41344A81_50753762763006@lid', o20b: M + '9C2B292D42B824E341_50753762763006@lid',
  m20a: M + 'CB18D86B75529FF448_50753762763006@lid', m20b: M + 'A956085B44258D7301_50753762763006@lid',
  back41: C + 'A5F8AD0ADFFE80A36C964414E499AE01_211527240040605@lid', w1: C + 'A50275B847E09377483AC679C0C1F19B_211527240040605@lid', w2: C + 'A5FD06BCE713D0A027BD69C261227459_211527240040605@lid' };
const MET = { m: 'Marassi Club', o: 'المكتب', l: 'Lamour' };
await db.runTransaction(async (t) => {
  const e = await t.get(db.doc('costs/elc'));
  const bk = await t.get(db.collection('bookings').where('date', '==', '2027-03-31'));
  const docs = {}; for (const [k, id] of Object.entries(S)) docs[k] = await t.get(db.doc('scans/' + id));
  const ej = (e.data() || {}).j || '[]', ELC = JSON.parse(ej);
  if (ELC.some((x) => x.fix21)) { console.log('already done'); return; }
  t.set(db.doc('diag/bk_fix21_elc'), { j: ej, at: new Date().toISOString() });
  const meta = {}; for (const [k, d] of Object.entries(docs)) { if (d.exists) { const x = { ...d.data() }; delete x.data; meta[k] = x; } }
  t.set(db.doc('diag/bk_fix21_scans'), { j: JSON.stringify(meta), at: new Date().toISOString() });
  const log = [];
  const fixR = (d, mtr, r, sc) => { const x = ELC.find((y) => y.d == d && y.mtr == mtr && +y.r > 0 && !(+y.a > 0));
    if (x) { if (+x.r != r) { x.i = (x.i || '') + ' · اتصححت من ' + x.r + ' (القارئ غلط — اتراجعت على الصورة)'; x.r = r; x.fix21 = 1; log.push('fix ' + mtr + d); } }
    else { ELC.push({ id: 'fix21' + mtr + d.replace(/-/g, ''), d, mtr, a: 0, r, i: 'من جروب «كروت الشحن *» · اتقرت من الصورة (مراجعة 21/12)', ts: d + ' 17:27:42', u: 'واتساب تلقائي', mt: 'cash', sc, fix21: 1 }); log.push('add ' + mtr + d); } };
  fixR('2026-12-19', 'l', 717.53, S.l19a); fixR('2026-12-20', 'l', 415.6, S.l20a); fixR('2026-12-20', 'o', 759.64, S.o20a); fixR('2026-12-20', 'm', 1252.08, S.m20a);
  t.set(db.doc('costs/elc'), { j: JSON.stringify(ELC) }, { merge: true });
  const elcScan = (k, mtr, r) => { const d = docs[k]; if (!d.exists) return; t.update(d.ref, { k: 'elc', t: 'قراءة عداد ' + MET[mtr] + ' — ' + r, r: 'كهرباء', why: '', wk: '' }); };
  elcScan('l19a', 'l', 717.53); elcScan('l19b', 'l', 717.53); elcScan('l20a', 'l', 415.6); elcScan('l20b', 'l', 415.6);
  elcScan('o20a', 'o', 759.64); elcScan('o20b', 'o', 759.64); elcScan('m20a', 'm', 1252.08); elcScan('m20b', 'm', 1252.08);
  if (docs.back41.exists && docs.back41.data().r == 'MC-0054') { t.update(docs.back41.ref, { r: 'LM-0041', t: 'بطاقة العريس — LM-0041' }); log.push('back41'); }
  const cand = bk.docs.map((d) => d.data()).filter((b) => b.st != 'ملغي' && (b.hall || 'm') == 'm');
  for (const k of ['w1', 'w2']) { const d = docs[k]; if (!d.exists || d.data().r != 'MC-0054') continue;
    if (cand.length == 1) t.update(d.ref, { r: cand[0].no, t: 'بطاقة صاحبة الحجز — ' + cand[0].no });
    else t.update(d.ref, { r: '', t: 'صورة بطاقة من الواتساب — محتاجة ربط', k: 'wain', wk: 'card', why: 'الكلام مع الصورة بيقول حجز مراسي 31/3/2027 ومفيش حجز واحد بالتاريخ ده — والبطاقة لسيدة مش العريس' }); }
  log.push('w→' + (cand.length == 1 ? cand[0].no : 'wain(' + cand.length + ')'));
  console.log('done', log.join(' '));
});
