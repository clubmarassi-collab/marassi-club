// Move past home expenses (pharmacy, oxygen, medicine…) into the new category «البيت» (owner 20/12: «اه هتلاقي مصاريف», then full go-ahead).
// Changes ONLY the category of matching entries in costs/exg, in a transaction; the old category is kept on the entry as cat0 (undo).
// Amounts, dates, safes, receipt numbers untouched; nothing deleted. Prints counts only (public repo).
// Usage: node homecat.mjs <backup-out.json> <list|write>
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), ref = db.doc('costs/exg'), mode = process.argv[3] || 'list';
const N = s => String(s || '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const HOME = /صيدل|اكسجين|اوكسجين|دوا|ادويه|علاج|روشت|تحاليل|اشعه/;
export const isHome = o => o && o.cat !== 'البيت' && HOME.test(N((o.i || '') + ' ' + (o.cat || '')));
const res = { mode };
await db.runTransaction(async (tx) => {
  const d = await tx.get(ref), raw = (d.data() || {}).j;
  if (typeof raw !== 'string') throw new Error('costs/exg has no j');
  writeFileSync(process.argv[2], JSON.stringify({ path: 'costs/exg', data: d.data(), at: new Date().toISOString() }));
  const L = JSON.parse(raw), hit = L.filter(isHome);
  res.total = L.length; res.match = hit.length; res.byOldCat = {};
  hit.forEach(o => { res.byOldCat[o.cat || '—'] = (res.byOldCat[o.cat || '—'] || 0) + 1 });
  if (mode !== 'write' || !hit.length) return;
  hit.forEach(o => { o.cat0 = o.cat; o.cat = 'البيت' });
  tx.set(ref, { j: JSON.stringify(L) }, { merge: true });
  res.moved = hit.length;
});
if (mode === 'write' && res.moved) await db.collection('log').doc('homecat_' + Date.now()).set({ t: new Date().toISOString(), a: '🏠 نقل ' + res.moved + ' مصروف قديم (صيدلية/أكسجين/علاج) لبند «البيت» — المبالغ والتواريخ زي ما هي', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
console.log(JSON.stringify(res));
