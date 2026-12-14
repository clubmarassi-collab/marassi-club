// READ-ONLY: did amendment(s) of contract C-00087 go out on WhatsApp? Prints codes, times, statuses only (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const cairo = (t) => t ? new Date(Date.parse(t) + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : null;
const db = getFirestore();
const bs = await db.collection('bookings').get();
const hits = bs.docs.map((d) => ({ id: d.id, ...d.data() })).filter((b) => b.cno === 'C-00087' || (b.date === '2027-01-03'));
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken;
const r = await fetch(W + '/messages?limit=500', { headers: { authorization: 'Bearer ' + tk } });
const M = (await r.json()).messages || [];
const out = hits.map((b) => ({
  no: b.no, cno: b.cno || null, hall: b.hall, date: b.date, st: b.st,
  amd: (b.amd || []).map((a) => ({ n: a.n, d: a.d, at: cairo(a.ts), gift_line: (a.chg || []).some((x) => +x[5] === 0 && +x[3] > 0), shape: { chgT: typeof a.chg, isArr: Array.isArray(a.chg), rows: (Array.isArray(a.chg) ? a.chg : Object.values(a.chg || {})).map((x) => ({ t: typeof x, arr: Array.isArray(x), keys: x && typeof x === 'object' ? Object.keys(x).join(',') : String(x).slice(0, 0), zero: x && typeof x === 'object' ? Object.entries(x).filter(([k, v]) => +v === 0).map(([k]) => k).join(',') : '' })), keys: Object.keys(a).join(',') } })),
  worker: M.filter((m) => m.ref === b.id || m.ref === b.no || String(m.idem || '').includes(b.id) || String(m.idem || '').includes(b.no || '§'))
    .map((m) => ({ kind: m.kind, status: m.status, at: cairo(m.created_at), idem: String(m.idem || '').replace(b.id, 'ID') })),
}));
console.log(JSON.stringify(out, null, 1));
// recheck 1797276437
