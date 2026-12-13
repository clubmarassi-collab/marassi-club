// Thread tool (attach groom ID-card images + link InstaPay/wallet transfer images to their payments).
// Step 1 (no payload.bin): make a one-time RSA key, keep the private half in Firestore diag/imgkey_ghxwrq, print the public half.
// Step 2 (payload.bin present): decrypt, back up touched scans to the private bucket, ADD card images, add k/bid/pno link
// fields to existing transfer images only when the payment matches exactly. Nothing is deleted; no money fields touched.
// Public repo: prints codes and flags only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const KREF = db.doc('diag/imgkey_ghxwrq');
if (!existsSync('payload.bin')) {
  const k = await KREF.get();
  if (k.exists) { console.log('PUB=' + Buffer.from(k.data().pub).toString('base64')); process.exit(0); }
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 3072, publicKeyEncoding: { type: 'spki', format: 'pem' }, privateKeyEncoding: { type: 'pkcs8', format: 'pem' } });
  await KREF.set({ pub: publicKey, priv: privateKey, t: new Date().toISOString() });
  console.log('PUB=' + Buffer.from(publicKey).toString('base64'));
  process.exit(0);
}
const kd = (await KREF.get()).data();
const P = JSON.parse(readFileSync('payload.bin', 'utf8'));
const key = crypto.privateDecrypt({ key: kd.priv, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, Buffer.from(P.ek, 'base64'));
const dc = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(P.iv, 'base64'));
dc.setAuthTag(Buffer.from(P.tag, 'base64'));
const J = JSON.parse(Buffer.concat([dc.update(Buffer.from(P.d, 'base64')), dc.final()]).toString('utf8'));
const [bs, ss] = await Promise.all([db.collection('bookings').get(), db.collection('scans').get()]);
const BN = new Map(bs.docs.map((d) => [d.data().no, { id: d.id, ...d.data() }]));
const SC = new Map(ss.docs.map((d) => [d.id, d.data()]));
const backup = {};
for (const l of J.links) if (SC.has(l.sid)) backup[l.sid] = SC.get(l.sid);
writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), scans: backup }));
const res = { cards: {}, links: {} };
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
const HN = { m: 'مراسي', l: 'لامور' };
for (const c of J.cards) {
  const b = BN.get(c.no);
  if (!b) { res.cards[c.no] = 'no booking'; continue; }
  const have = [...SC.values()].some((x) => /بطاق/.test(String(x.t || '')) && String(x.r || '').split(/[\s,،;]+/).includes(c.no));
  if (have) { res.cards[c.no] = 'already has card'; continue; }
  const t = 'بطاقة العريس — ' + c.no + ' — ' + (HN[b.hall || 'm']) + ' ' + String(b.date || '').split('-').reverse().join('/') + (b.gn ? ' — ' + b.gn : '');
  let g = null, n = 0;
  for (const [i, img] of c.imgs.entries()) {
    const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    if (!g) g = id;
    const data = 'data:image/jpeg;base64,' + img;
    if (data.length > 450000) throw new Error(c.no + ' image too big');
    await db.doc('scans/' + id).create({ data, t, r: c.no, g, p: i + 1, d: today, ts: new Date().toISOString(), u: 'المالك' });
    n++;
    await new Promise((r) => setTimeout(r, 5));
  }
  res.cards[c.no] = 'added ' + n;
}
for (const t of (J.trfs || [])) {
  const b = BN.get(t.no), p = b && (b.pays || []).find((x) => String(x.no || x.ts || '') === t.pno);
  if (!b || !p || +p.a !== +t.a || (p.mt || 'cash') === 'cash') { res.links[t.no + ' ' + t.pno] = 'values differ, not added'; continue; }
  if ([...SC.values()].some((x) => x.k === 'trf' && x.bid === b.id && x.pno === t.pno)) { res.links[t.no + ' ' + t.pno] = 'already has image'; continue; }
  const id = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), data = 'data:image/jpeg;base64,' + t.img;
  if (data.length > 450000) throw new Error(t.no + ' image too big');
  await db.doc('scans/' + id).create({ data, t: 'صورة تحويل ' + t.pno + ' — ' + p.a + ' ج', r: t.no, g: id, p: 1, d: today, ts: new Date().toISOString(), u: 'المالك', k: 'trf', bid: b.id, pno: t.pno });
  res.links[t.no + ' ' + t.pno] = 'image added';
}
for (const l of J.links) {
  const s = SC.get(l.sid), b = BN.get(l.no);
  if (!s || !b) { res.links[l.no + ' ' + l.pno] = 'missing'; continue; }
  if (s.k) { res.links[l.no + ' ' + l.pno] = 'already ' + s.k; continue; }
  const p = (b.pays || []).find((x) => String(x.no || x.ts || '') === l.pno);
  if (!p || +p.a !== +l.a || s.r !== l.no || (p.mt || 'cash') === 'cash') { res.links[l.no + ' ' + l.pno] = 'values differ, not linked'; continue; }
  await db.doc('scans/' + l.sid).set({ k: 'trf', bid: b.id, pno: l.pno }, { merge: true });
  res.links[l.no + ' ' + l.pno] = 'linked';
}
await db.collection('log').doc('imgattach_' + Date.now()).set({ t: new Date().toISOString(), a: '📎 صور بطايق العرسان وصور التحويلات اتحطت على الحجوزات (' + Object.values(res.cards).filter((x) => /^added/.test(x)).length + ' بطاقة، ' + Object.values(res.links).filter((x) => x === 'linked' || x === 'image added').length + ' تحويل) — من غير أي تغيير في المبالغ', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
await KREF.delete();
console.log(JSON.stringify(res, null, 1));
