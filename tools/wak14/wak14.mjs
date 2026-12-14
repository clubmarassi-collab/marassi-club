// One-off (owner 2026-12-14 23:30 Cairo: «اكد الرقم»): confirm the sweets supplier's number has WhatsApp, exactly what
// the app's «✓ الرقم صح وعليه واتساب — أكّده» button (case 'wakok') saves: NTF wak|<num> {ok,st:'MANUAL'}, clears that
// number's supuv|/awuv| notices, wkq/<num> st OK, plus a log line. Number is read from the supplier card (not in code).
// Prints flags only (public repo).
import { writeFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const TS = new Date().toISOString(), BY = 'المالك';
const dg = (s) => String(s || '').replace(/[^\d]/g, '');
const norm = (d) => { d = dg(d); if (d.startsWith('00')) d = d.slice(2); if (d.length == 12 && d.startsWith('201')) d = '0' + d.slice(2); return d; };
const sup = JSON.parse((await db.doc('costs/sup').get()).data().j);
const m = sup.filter((s) => s && /الملط/.test(String(s.n || '')));
const res = { sups: m.length };
if (m.length !== 1) throw new Error('expected 1 supplier ' + JSON.stringify(res));
const num = norm(String(m[0].p || '').split(/[\/,،\s]+/)[0] || m[0].p);
res.numOk = /^01\d{9}$/.test(num);
if (!res.numOk) throw new Error('bad number ' + JSON.stringify(res));
const R = db.doc('costs/ntf');
await db.runTransaction(async (tx) => {
  const s = await tx.get(R);
  writeFileSync(process.argv[2], JSON.stringify({ at: TS, ntf: s.data() }));
  const N = JSON.parse(s.data().j);
  res.before = N['wak|' + num] ? (N['wak|' + num].ok ? 'ok' : 'notok') : 'none';
  N['wak|' + num] = { ok: true, st: 'MANUAL', by: BY, ts: TS };
  let c = 0;
  for (const z of Object.keys(N)) if ((z.startsWith('awuv|') || z.startsWith('supuv|')) && N[z] && norm(N[z].ph) === num) { delete N[z]; c++; }
  res.cleared = c;
  tx.set(R, { j: JSON.stringify(N) }, { merge: true });
});
const q = db.doc('wkq/' + num); const qs = await q.get();
await q.set({ ...(qs.exists ? qs.data() : { ts: TS }), st: 'OK', at: TS, man: BY });
await db.collection('log').doc('wak14_' + Date.now()).set({ t: TS, a: '✓ تأكيد يدوي إن رقم مورد الحلويات عليه واتساب (بطلب المالك)', ref: '', u: '', un: 'السيستم (بطلب المالك)', dv: 'server' });
res.now = JSON.parse((await R.get()).data().j)['wak|' + num]?.ok === true;
console.log(JSON.stringify(res));
