// Owner asked 19/12 20:36 Cairo: wireless mic as a price-list extra under Lamour DJ حماده (client price 0, cost 200) so booking staff pick it while booking
// and it counts for him on the wedding date (no calculation change). For 1/1: void the manual 200 entry (src owner-mic-0101 → costs/supvoid, nothing deleted)
// and add the item to LM-0025 (Lamour 1/1/2027) as a gift + amendment n+1 exactly as the app's own edit would. 19/12 entry stays.
// MODE=peek read only; MODE=do backs up ads+sup+supvoid+booking to argv[2] first. Output encrypted.
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const SID = 'i179607819180912ro', BID = 'b1796302225205', MODE = process.env.MODE || 'peek';
const ITEM = { id: 'c_mic', n: 'مايك وايرلس', p: 0, c: 200, sh: 0, opts: [], g: 'صوت وإضاءة', sp: '', spm: '', spl: SID };
const rA = db.doc('costs/ads'), rS = db.doc('costs/sup'), rV = db.doc('costs/supvoid'), rB = db.doc('bookings/' + BID);
const out = { at: new Date().toISOString(), mode: MODE };
const pj = (j) => JSON.parse(typeof j === 'string' && j[0] === 'j' ? j.slice(1) : j);
await db.runTransaction(async (tx) => {
  const [dA, dS, dV, dB] = await Promise.all([tx.get(rA), tx.get(rS), tx.get(rV), tx.get(rB)]);
  const b = dB.data();
  if (!b || b.no !== 'LM-0025' || b.date !== '2027-01-01' || b.hall !== 'l') throw new Error('booking not as expected');
  const rawA = (dA.data() || {}).j; if (typeof rawA !== 'string') throw new Error('ads missing');
  out.adsPrefix = rawA[0] === 'j';
  const ADS = pj(rawA), SUP = JSON.parse(dS.data().j);
  let VOID = []; try { VOID = JSON.parse((dV.data() || {}).j || '[]'); } catch (_) {}
  const s = SUP.find((z) => String(z.id) === SID); if (!s || !/حماده/.test(s.n)) throw new Error('supplier not found');
  const i01 = (s.l || []).findIndex((e) => e.src === 'owner-mic-0101');
  out.before = { hasItem: ADS.some((x) => x.id === 'c_mic' || /مايك/.test(x.n || '')), i01, e01: i01 >= 0 ? s.l[i01] : null, adds: b.adds, amd: b.amd || null };
  if (MODE !== 'do') return;
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), ads: dA.data(), sup: dS.data(), supvoid: dV.data() || null, booking: { id: BID, doc: b } }));
  if (!out.before.hasItem) { ADS.push(ITEM); tx.set(rA, { j: (out.adsPrefix ? 'j' : '') + JSON.stringify(ADS) }, { merge: true }); out.itemAdded = 1; }
  if (i01 >= 0) { const [rm] = s.l.splice(i01, 1); VOID.push({ sid: SID, sn: s.n, e: rm, vt: new Date().toISOString(), why: 'المالك: مايك 1/1 يتحسب يوم الفرح — اتسجل بدله بند «مايك وايرلس» على حجز LM-0025' }); tx.set(rV, { j: JSON.stringify(VOID) }, { merge: true }); tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true }); out.voided = rm; }
  if (!(b.adds && b.adds.c_mic)) {
    if (b.amd && b.amd.length) throw new Error('booking already has amendments; recheck totals');
    const A = { n: 1, d: '2026-12-19', ts: new Date().toISOString(), by: 'المالك', oldT: 6000, newT: 6000, add: [{ _na_: ['مايك وايرلس', 1, 0, 0] }], rem: [], chg: [], meta: [] };
    tx.update(rB, { 'adds.c_mic': { p: 0, q: 1, g: 1 }, amd: [A] }); out.amd = A;
  }
});
if (MODE === 'do') {
  const t = new Date().toISOString(), un = 'السيستم (بطلب المالك)';
  await db.collection('log').doc('mic_' + Date.now()).set({ t, a: 'بند جديد في الأسعار «مايك وايرلس» (للعميل 0 — على دي جي لامور حماده 200)، واتضاف هدية لحجز LM-0025 (لامور 1/1/2027) بدل المستحق اليدوي', ref: 'LM-0025', u: 'المالك', un, dv: 'server' });
}
const b2 = (await rB.get()).data(), A2 = pj((await rA.get()).data().j), S2 = JSON.parse((await rS.get()).data().j);
out.after = { item: A2.find((x) => x.id === 'c_mic'), adsLen: A2.length, adds: b2.adds, amd: b2.amd, hamTail: S2.find((z) => z.id === SID).l.slice(-2) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, mode: MODE, item: !!out.itemAdded, voided: !!out.voided, amd: !!out.amd }));
