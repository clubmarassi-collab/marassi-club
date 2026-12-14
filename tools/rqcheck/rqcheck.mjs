// READ-ONLY: lists bookings that have staff edit requests (rq = free text, erq = per item) and their state.
// Prints booking code, hall, date, kind, state and request time only — no names, phones, text or amounts (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const since = '2026-12-10';
for (const b of B) {
  for (const q of b.rq || []) if (q && String(q.ts || '') >= since) console.log('rq ', b.no, b.hall, b.date, 'ts', q.ts, 'ok', q.ok || '-', 'by', q.u ? 'staff' : '?', 'len', String(q.t || '').length);
  for (const q of b.erq || []) if (q && String(q.ts || '') >= since) console.log('erq', b.no, b.hall, b.date, 'ts', q.ts, 'st', q.st, 'k', String(q.k || '').startsWith('ad:') ? 'ad' : q.k, 'direct', !!q.direct);
}
const L = (await db.collection('log').where('t', '>=', '2026-12-14T00:00:00Z').get()).docs.map((d) => d.data()).filter((l) => l && l.n && (l.n.k === 'rq' || l.n.k === 'erq'));
for (const l of L) console.log('log', l.t, l.n.k, 'rid', !!l.n.rid, 'urg', !!l.n.urg, 'dir', !!l.n.dir, 'no', l.no || '');
for (const b of B) if ((b.rq || []).some((q) => q && String(q.ts || '') >= since)) console.log('amd', b.no, (b.amd || []).map((a) => a.ts + '/' + (a.by ? 'by' : '-')).join(' ') || 'none');
const A = (await db.collection('log').where('t', '>=', '2026-12-14T15:50:00Z').get()).docs.map((d) => d.data()).filter((l) => l && /MC-0015/.test(String(l.a || '') + String(l.no || '')));
for (const l of A) console.log('mc15log', l.t, String(l.a || '').replace(/[0-9٠-٩][0-9٠-٩,.]*/g, '#').slice(0, 25));
