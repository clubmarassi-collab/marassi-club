// One-off (owner asked 19/12 17:37 Cairo): supplier شكري —
//  1) remove Ghada's V-00211 (5,000, wallet, 19/12): VOID = move the same entry to costs/supvoid (app ignores that doc). Nothing hard-deleted.
//  2) owner's V-00210 (5,050, 19/12): payment method InstaPay → wallet (mt insta → wallet). Same ts → no new WhatsApp (ntf key awv|sid|ts unchanged).
// MODE=peek → read only. MODE=fix → backup costs/sup (+supvoid) to argv[2] first, then change. Output encrypted (public repo).
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const SID = 'i179607408207481ls';
const MODE = process.env.MODE || 'peek';
const rS = db.doc('costs/sup'), rV = db.doc('costs/supvoid');
const out = { at: new Date().toISOString(), mode: MODE };
const sumP = (s) => (s.l || []).filter((e) => e.k == 'p' && !e.ln).reduce((t, e) => t + (+e.a || 0), 0);
await db.runTransaction(async (tx) => {
  const [dS, dV] = await Promise.all([tx.get(rS), tx.get(rV)]);
  const jS = (dS.data() || {}).j;
  if (typeof jS !== 'string') throw new Error('costs/sup missing');
  const SUP = JSON.parse(jS);
  let VOID = []; try { VOID = JSON.parse((dV.data() || {}).j || '[]'); } catch (_) {}
  const s = SUP.find((z) => String(z.id) === SID);
  if (!s || !/شكري/.test(s.n || '')) throw new Error('supplier not found');
  out.before = { n: s.n, lLen: (s.l || []).length, paid: sumP(s), tail: (s.l || []).slice(-6) };
  const i11 = (s.l || []).findIndex((e) => e.no === 'V-00211' && e.k === 'p' && +e.a === 5000);
  const e10 = (s.l || []).find((e) => e.no === 'V-00210' && e.k === 'p' && +e.a === 5050);
  out.found = { v211: i11 >= 0 ? s.l[i11] : null, v210: e10 || null, voidHas211: VOID.some((v) => v.e && v.e.no === 'V-00211') };
  if (MODE !== 'fix') return;
  if ((i11 < 0 && !out.found.voidHas211) || !e10) throw new Error('entries not as expected');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), sup: dS.data(), supvoid: dV.data() || null }));
  if (i11 >= 0) {
    const [rm] = s.l.splice(i11, 1);
    VOID.push({ sid: SID, sn: s.n, e: rm, vt: new Date().toISOString(), why: 'المالك طلب شيل دفعة غادة (19/12) — اتسجلت بالغلط' });
    out.voided = rm;
    tx.set(rV, { j: JSON.stringify(VOID) }, { merge: true });
  }
  if (e10.mt !== 'wallet') { out.v210OldMt = e10.mt; e10.mt = 'wallet'; out.mtChanged = 1; }
  tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true });
});
if (MODE === 'fix' && (out.voided || out.mtChanged)) {
  const t = new Date().toISOString(), un = 'السيستم (بطلب المالك)';
  await db.collection('log').doc('shkfix_' + Date.now()).set({ t, a: '🔁 تصحيح شكري: إلغاء إيصال V-00211 (5,000 ج محفظة – 19/12) بطلب المالك، وتغيير طريقة دفع V-00210 (5,050 ج) من إنستاباي لمحفظة', ref: 'V-00211', u: '', un, dv: 'server' });
  await db.collection('audit').doc('shkfix_' + Date.now()).set({ t, c: 'costs', d: 'sup', ref: 'sup', un, role: 'owner', dv: 'server', ch: [
    ...(out.voided ? [{ p: '[id:' + SID + '].l[no:V-00211]', o: JSON.stringify(out.voided), n: null }] : []),
    ...(out.mtChanged ? [{ p: '[id:' + SID + '].l[no:V-00210].mt', o: out.v210OldMt || '', n: 'wallet' }] : []) ] });
}
const S2 = JSON.parse((await rS.get()).data().j), s2 = S2.find((z) => String(z.id) === SID);
out.after = { lLen: (s2.l || []).length, paid: sumP(s2), tail: (s2.l || []).slice(-4), allNo211: !S2.flatMap((z) => z.l || []).some((e) => e.no === 'V-00211') };
try { const nt = JSON.parse((await db.doc('costs/ntf').get()).data().j); out.ntf = Object.fromEntries(Object.entries(nt).filter(([k]) => k.includes(SID)).slice(-6)); } catch (_) {}
try { out.clsTail = JSON.parse((await db.doc('costs/cls').get()).data().j).slice(-2); } catch (_) {}
try { const ex = JSON.parse((await db.doc('costs/exg').get()).data().j); out.exg19 = ex.filter((e) => (e.d || '') >= '2026-12-19').map((e) => ({ no: e.no, a: e.a, mt: e.mt, cat: e.cat })); } catch (_) {}
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, mode: MODE, voided: !!out.voided, mt: !!out.mtChanged, gone: out.after.allNo211 }));
