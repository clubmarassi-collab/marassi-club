// READ-ONLY: wedding/payment reminders sent by the official WhatsApp number today (Cairo) + their delivery status.
// Public repo: prints booking codes, hall, date, statuses only. Phones only as "match yes/no" + last 3 digits. Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken; if (!tk) throw new Error('sign-in failed ' + sr.status);
const H = { authorization: 'Bearer ' + tk };
const M = (await (await fetch(W + '/messages?limit=500', { headers: H })).json()).messages || [];
let E = [], after = 0; for (let i = 0; i < 40; i++) { const j = await (await fetch(W + '/events?limit=500&after=' + after, { headers: H })).json(); const L = j.events || []; E = E.concat(L); if (L.length < 500) break; after = L[L.length - 1].seq; }
const cairo = (t) => t ? new Date(Date.parse(t) + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') : null;
const today = cairo(new Date().toISOString()).slice(0, 10);
const bs = await getFirestore().collection('bookings').get();
const B = bs.docs.map((d) => ({ id: d.id, ...d.data() }));
const dig = (x) => { let d = String(x || '').replace(/\D/g, ''); if (d.startsWith('20')) d = '0' + d.slice(2); return d; };
const byRef = (m) => B.find((b) => b.no === m.ref) || B.find((b) => m.idem.includes(String(b.id).replace(/[^\w.\-]/g, '')));
const out = { today, reminders_today: [], all_today_kinds: {}, lm0033: [], weddings_in_2_days: [] };
for (const m of M) {
  const c = cairo(m.created_at); if (c.slice(0, 10) === today) out.all_today_kinds[m.kind] = (out.all_today_kinds[m.kind] || 0) + 1;
  const b = byRef(m);
  const row = () => ({ idem_type: m.idem.split('|').slice(0, 2).join('|'), kind: m.kind, ref: m.ref, hall: b ? ((b.hall || 'm') == 'l' ? 'لامور' : 'مراسي') : '?', date: b ? b.date : '?', to_last3: String(m.to_num).slice(-3),
    to_is_groom: b ? dig(m.to_num) === dig(b.gp) : null, to_is_bride: b ? dig(m.to_num) === dig(b.bp) : null, status: m.status, err: m.err_code || null, attempts: m.attempts, created: c, updated: cairo(m.updated_at),
    events: E.filter((e) => e.idem === m.idem || (m.wamid && e.wamid === m.wamid)).map((e) => e.type + ':' + (e.status || '') + (e.err ? '(' + e.err + ')' : '') + '@' + cairo(e.ts)) });
  if (m.kind === 'remind' && c.slice(0, 10) === today) out.reminders_today.push(row());
  if (m.ref === 'LM-0033') out.lm0033.push(row());
}
const in2 = new Date(Date.parse(today + 'T12:00:00Z') + 2 * 864e5).toISOString().slice(0, 10);
for (const b of B.filter((x) => x.date === in2)) out.weddings_in_2_days.push({ no: b.no, hall: (b.hall || 'm') == 'l' ? 'لامور' : 'مراسي', st: b.st || '', has_groom_phone: !!dig(b.gp), reminder_rows: M.filter((m) => m.kind === 'remind' && byRef(m) === b).map((m) => m.status + '@' + cairo(m.created_at)) });
console.log(JSON.stringify(out));
