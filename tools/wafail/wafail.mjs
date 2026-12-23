// READ-ONLY: failed official-number messages since FROM: which booking/supplier, which kind, which number field it went to, error, tries.
// Public repo: prints booking code, kind, field label (gp/bp/wano/supplier), last 2 digits only, codes and times. No names, no full phones.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const FROM = process.env.FROM || '2026-12-23T17:00:00Z';
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) });
const tk = (await sr.json()).idToken; const H = { headers: { authorization: 'Bearer ' + tk } };
const m = (await (await fetch(W + '/messages?limit=500', H)).json()).messages || [];
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
let SUP = []; try { SUP = JSON.parse((await db.doc('costs/sup').get()).data().j) || [] } catch (_) {}
const dg = (s) => String(s || '').replace(/\D/g, '').replace(/^0020|^20/, '0').replace(/^1/, '01');
const out = [];
for (const x of m) {
  const t = x.created_at || x.updated_at || ''; if (String(t) < FROM.slice(0, 19).replace('T', ' ') && String(t) < FROM) continue;
  if (!/fail|held|error/i.test(String(x.status))) continue;
  const to = dg(x.to_num || x.to || ''), idem = String(x.idem || '');
  const b = B.find((b) => idem.includes(b.id)) || B.find((b) => [b.gp, b.bp, b.wano].some((p) => p && dg(p) === to));
  const fields = b ? ['gp', 'bp', 'wano'].filter((k) => b[k] && dg(b[k]) === to) : [];
  const sp = SUP.find((s) => s && s.p && dg(s.p) === to);
  out.push({ t, st: x.status, code: x.err_code || x.code || '', err: String(x.err || x.error || '').slice(0, 60), tries: x.tries ?? x.attempts ?? '', kind: idem.split('|')[0], page: (idem.match(/\|p\d+/) || [''])[0],
    to2: to.slice(-2), booking: b ? (b.no || '') + ' ' + (b.hall || '') + ' ' + (b.date || '') : '', field: fields.join('/'), hasWano: b ? !!b.wano : '', wanoDiff: b && b.wano ? dg(b.wano) !== dg(b.gp) : '', supplier: sp ? 'yes' : '' });
}
console.log(JSON.stringify({ n: m.length, cols: m[0] ? Object.keys(m[0]) : [], failed: out.slice(0, 40) }));
