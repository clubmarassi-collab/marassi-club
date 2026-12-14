// ONE-TIME (owner OK 2026-12-14 21:55Z on the project card): mark the numbers of the 4 suppliers that get order pictures (mimg) as "has WhatsApp",
// same as the app's «أكّده» button. Proof: each already got a monthly order picture from the office PC with the open-chat check passing.
// Backs up costs/ntf to Storage first. Prints no names/phones.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
initializeApp({ credential: applicationDefault(), storageBucket: 'marassi-app.firebasestorage.app' });
const fs = getFirestore();
const dg = (s) => String(s || '').replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[^0-9]/g, '');
const wakNum = (d) => { d = dg(d); if (d.startsWith('00')) d = d.slice(2); if (d.length == 12 && d.startsWith('201')) d = '0' + d.slice(2); if (d.length == 11 && d.startsWith('01')) return d != '01000577739' ? d : ''; return d.length >= 8 && d.length <= 15 && /^[1-9]/.test(d) ? d : ''; };
const sup = JSON.parse((await fs.collection('costs').doc('sup').get()).data().j);
const sp = sup.filter((s) => s.mimg && s.kind != 'goods');
if (sp.length != 4) { console.log('STOP: mimg suppliers = ' + sp.length); process.exit(1); }
const ref = fs.collection('costs').doc('ntf');
const now = new Date().toISOString();
const out = await fs.runTransaction(async (tx) => {
  const snap = await tx.get(ref); const raw = snap.data().j; const N = JSON.parse(raw);
  const nums = [];
  for (const s of sp) {
    const d = wakNum(s.p); if (!/^01\d{9}$/.test(d)) return 'STOP: a number is not a mobile';
    if (!Object.keys(N).some((k) => k.startsWith('mon|' + s.id + '|') && N[k] && N[k].ts)) return 'STOP: a supplier never got an order';
    if (N['wak|' + d] && N['wak|' + d].ok === false) return 'STOP: a number was checked as NO WhatsApp';
    nums.push(d);
  }
  await getStorage().bucket().file('backups/ntf-before-supconfirm4-' + now.replace(/[:.]/g, '-') + '.json').save(raw, { contentType: 'application/json' });
  let n = 0;
  for (const d of nums) { if (N['wak|' + d] && N['wak|' + d].ok) continue; N['wak|' + d] = { ok: true, st: 'MANUAL', by: 'المالك', ts: now }; n++;
    Object.keys(N).forEach((z) => { if (z.startsWith('supuv|') && N[z] && wakNum(N[z].ph) == d) delete N[z]; }); }
  tx.set(ref, { j: JSON.stringify(N) }, { merge: true });
  return 'OK confirmed ' + n + ' of ' + nums.length + ', backup saved';
});
console.log(out);
// rerun
