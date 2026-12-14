// READ-ONLY. Prints codes/dates/states only (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const B = (await db.collection('bookings').get()).docs.map((d) => ({ ...d.data(), id: d.id }));
const since = '2026-12-14T12:00:00Z';
for (const b of B) {
  for (const q of b.rq || []) if (q && (!q.ok || String(q.ts) >= since)) console.log('rq ', b.no, b.date, 'ts', q.ts, 'ok', q.ok || '-', 'no', !!q.no);
  for (const q of b.erq || []) if (q && String(q.ts || '') >= since) console.log('erq', b.no, b.date, 'ts', q.ts, 'st', q.st, 'k', String(q.k || '').startsWith('ad:') ? 'ad' : q.k, 'direct', !!q.direct);
  if (b.st != 'ملغي' && (b.discReq || b.freeReq)) console.log('disc/free', b.no, b.date, !!b.discReq, !!b.freeReq);
}
const L = (await db.collection('log').where('t', '>=', since).get()).docs.map((d) => d.data()).filter((l) => l && l.n && l.n.k);
const kinds = {}; L.forEach((l) => { kinds[l.n.k] = (kinds[l.n.k] || 0) + 1; });
console.log('log kinds since 12Z', JSON.stringify(kinds));
for (const l of L) if (['rq', 'erq'].includes(l.n.k) || l.n.urg) console.log('log', l.t, l.n.k, 'ti=req', l.n.ti === 'طلب تعديل', 'rid', !!l.n.rid, 'urg', !!l.n.urg, 'tiStart', String(l.n.ti || '').slice(0, 2), 'no', /[A-Z]{2}-\d+/.exec(String(l.a || ''))?.[0] || '');
const av = await db.doc('diag/appver').get(); console.log('appver', JSON.stringify(av.data() || {}).slice(0, 200));
const ph = await db.collection('diag').get(); ph.docs.filter((d) => d.id.startsWith('ph_')).forEach((d) => { const x = d.data() || {}; let j = {}; try { j = JSON.parse(x.j || '{}'); } catch {} console.log('ph', d.id, j.t || j.ts || '', 'v', j.v || j.appv || j.ver || '', 'own', j.own ?? j.owner ?? '', 'ua', String(j.ua || j.dv || '').slice(0, 30)); });
