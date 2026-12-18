// One-off (owner asked by voice 19/12 00:55 Cairo): record a 5,050 EGP payment to supplier شكري, paid by InstaPay (mt=insta),
// dated 19/12 (paid 00:55 Cairo, after the 18/12 closing that counted InstaPay 112,500). InstaPay → does NOT touch office safe or accountant cash. Only ADDS one ledger entry + next V-number.
// Safe to re-run: skips if the entry (src marker) or a same-amount payment on 18–19/12 already exists.
// Backup of costs/sup + costs/seq written to argv[2] first. Public repo: result is encrypted with pub.pem.
import { writeFileSync, readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const SID = 'i179607408207481ls', AMT = 5050, D = '2026-12-19', SRC = 'owner-insta-1912';
const MODE = process.env.MODE || 'peek';
const rS = db.doc('costs/sup'), rQ = db.doc('costs/seq');
const out = { at: new Date().toISOString(), mode: MODE };
const allCosts = await db.collection('costs').get();
const used = new Set();
for (const d of allCosts.docs) { const j = (d.data() || {}).j; if (typeof j === 'string') for (const m of j.matchAll(/V-\d{5}/g)) used.add(m[0]); }
out.maxUsedV = [...used].sort().slice(-3);
await db.runTransaction(async (tx) => {
  const [dS, dQ] = await Promise.all([tx.get(rS), tx.get(rQ)]);
  const jS = (dS.data() || {}).j, jQ = (dQ.data() || {}).j;
  if (typeof jS !== 'string' || typeof jQ !== 'string') throw new Error('costs/sup or costs/seq missing');
  writeFileSync(process.argv[2], JSON.stringify({ at: new Date().toISOString(), sup: dS.data(), seq: dQ.data() }));
  const SUP = JSON.parse(jS), SEQ = JSON.parse(jQ);
  const s = SUP.find((z) => String(z.id) === SID);
  if (!s || !/شكري/.test(s.n || '')) throw new Error('supplier not found');
  out.seqBefore = SEQ.o;
  out.supBefore = { n: s.n, p: s.p, cn: s.cn, kind: s.kind, mode: s.mode, lTail: (s.l || []).slice(-12) };
  const dup = (s.l || []).filter((e) => e.src === SRC || (e.k === 'p' && +e.a === AMT && (e.d === '2026-12-18' || e.d === '2026-12-19')));
  if (dup.length) { out.skip = 'exists'; out.dup = dup; return; }
  if (MODE !== 'add') { out.skip = 'peek'; return; }
  let n = (+SEQ.o || 0) + 1, no = 'V-' + String(n).padStart(5, '0');
  while (used.has(no)) { n++; no = 'V-' + String(n).padStart(5, '0'); }
  const e = { d: D, k: 'p', i: '', a: AMT, no, ts: new Date().toISOString(), u: 'المالك', mt: 'insta', src: SRC };
  s.l = s.l || []; s.l.push(e); SEQ.o = n;
  tx.set(rS, { j: JSON.stringify(SUP) }, { merge: true });
  tx.set(rQ, { j: JSON.stringify(SEQ) }, { merge: true });
  out.added = e;
});
if (out.added) await db.collection('log').doc('shk5050_' + Date.now()).set({ t: new Date().toISOString(), a: 'دفعة لـ شكري ' + AMT.toLocaleString('en-US') + ' ج — إنستاباي (' + out.added.no + ')', ref: '', u: 'المالك', un: 'السيستم (بطلب المالك)', dv: 'server' });
const S2 = JSON.parse((await rS.get()).data().j), s2 = S2.find((z) => String(z.id) === SID);
out.after = { lTail: (s2.l || []).slice(-3), seq: JSON.parse((await rQ.get()).data().j).o };
const ntf = (await db.doc('costs/ntf').get()).data(); let N = {}; try { N = JSON.parse(ntf.j); } catch (_) {}
out.ntf = Object.fromEntries(Object.entries(N).filter(([k]) => k.includes(SID)).slice(-6));
const cls = (await db.doc('costs/cls').get()).data(); try { out.clsTail = JSON.parse(cls.j).slice(-3); } catch (_) {}
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
console.log(JSON.stringify({ ok: true, added: !!out.added, skip: out.skip || '' }));
