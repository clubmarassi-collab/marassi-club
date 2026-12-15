// READ-ONLY: suppliers, photo/session price items, session prices, and which bookings use the session.
// Public repo: output is encrypted to pub.pem; only ciphertext is printed.
import { readFileSync } from 'node:fs';
import { publicEncrypt, randomBytes, createCipheriv, constants } from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const J = async (k) => { const d = await db.doc('costs/' + k).get(); const r = (d.data() || {}).j; try { return JSON.parse(r) } catch (_) { return null } };
const [sup, ads, cfg, bs] = await Promise.all([J('sup'), J('ads'), J('cfg'), db.collection('bookings').get()]);
const out = {
  sup: (sup || []).map((s) => ({ id: s.id, n: s.n, d: s.d, p: s.p ? 'yes' : '', kind: s.kind, lk: s.lk, its: s.its, mf: s.mf, nmode: s.nmode, keys: Object.keys(s) })),
  ads: (ads || []).map((x) => ({ id: x.id, n: x.n, p: x.p, c: x.c, g: x.g, sp: x.sp, spm: x.spm, spl: x.spl })),
  cfg: cfg ? { ses1: cfg.ses1, ses1C: cfg.ses1C, ses2: cfg.ses2, ses2C: cfg.ses2C, sesN: cfg.sesN } : null,
  ses: bs.docs.map((d) => d.data()).filter((b) => b.ses == '1' || b.ses == '2').map((b) => ({ no: b.no, date: b.date, st: b.st, ses: b.ses })),
  nB: bs.size,
};
const key = randomBytes(32), iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key, iv);
const enc = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const wk = publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' }, key);
const blob = Buffer.concat([wk, iv, c.getAuthTag(), enc]).toString('base64');
console.log('ENC-BEGIN');
for (let i = 0; i < blob.length; i += 2000) console.log(blob.slice(i, i + 2000));
console.log('ENC-END');
