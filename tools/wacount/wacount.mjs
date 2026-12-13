// READ-ONLY: counts what the official WhatsApp number (Cloud API Worker) has sent, by client vs supplier, with status.
// Signs in as the hall account (custom token → ID token) only to call the Worker's GET /messages. Writes nothing anywhere.
// Prints counts + booking/receipt codes only (public repo): never names, phones or amounts.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const LIVE = '2026-12-12T23:07:00Z'; // owner's go: 2026-12-13 01:07 Cairo
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken; if (!tk) throw new Error('sign-in failed ' + sr.status);
const r = await fetch(W + '/messages?limit=500', { headers: { authorization: 'Bearer ' + tk } });
const j = await r.json(); if (!j.ok) throw new Error('worker ' + r.status + ' ' + j.error);
const M = j.messages;
const bs = await getFirestore().collection('bookings').get();
const byNo = new Map();
for (const d of bs.docs) { const b = d.data(); const s = (b.no || d.id) + ' — ' + (String(b.no || '').startsWith('LM') ? 'لامور' : 'مراسي') + ' ' + (b.date || '?'); byNo.set(b.no, s); byNo.set(b.id || d.id, s); (b.pays || []).forEach((p) => p && p.no && byNo.set(p.no, s)); }
const cairo = (t) => new Date(Date.parse(t) + 2 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const grp = (m) => m.idem.replace(/\|p\d+$/, '');
const G = new Map();
for (const m of M) { const k = grp(m); if (!G.has(k)) G.set(k, []); G.get(k).push(m); }
const RANK = { failed: -2, cancelled: -1, queued: 0, sent: 1, delivered: 2, read: 3 };
const out = { total_rows: M.length, oldest: M.length ? cairo(M.map((m) => m.created_at).sort()[0]) : null, groups: {} };
const notOk = [];
for (const [k, L] of G) {
  const kind = L[0].kind, side = /^sup_/.test(kind) ? 'supplier' : /^(test)$/.test(kind) ? 'test' : kind === 'report' ? 'report' : 'client';
  const created = L.map((m) => m.created_at).sort()[0], phase = created >= LIVE ? 'live' : 'before_live';
  // a document's status = its worst page
  const st = L.map((m) => m.status).sort((a, b) => RANK[a] - RANK[b])[0];
  const key = phase + '/' + side + '/' + kind;
  out.groups[key] ||= {}; out.groups[key][st] = (out.groups[key][st] || 0) + 1;
  out.groups[key].pages = (out.groups[key].pages || 0) + L.length;
  if (!/^(sent|delivered|read)$/.test(st)) notOk.push({ phase, side, kind, st, at: cairo(created), ref: side === 'supplier' ? '(supplier)' : (byNo.get(L[0].ref) || byNo.get(k.split('|')[1]) || L[0].ref), err: L.map((m) => m.err_code).filter(Boolean).join(',') });
}
const days = {};
for (const [, L] of G) { const c = L.map((m) => m.created_at).sort()[0]; if (c < LIVE) continue; const side = /^sup_/.test(L[0].kind) ? 'supplier' : 'client'; const d = cairo(c).slice(0, 10); days[d] ||= {}; days[d][side] = (days[d][side] || 0) + 1; }
const clientRefs = [...G].filter(([, L]) => !/^sup_|^test$|^report$/.test(L[0].kind) && L[0].created_at >= LIVE).map(([k, L]) => L[0].kind + ' ' + (byNo.get(L[0].ref) || byNo.get(k.split('|')[1]) || L[0].ref) + ' @' + cairo(L[0].created_at));
const sup = [...G].filter(([, L]) => /^sup_/.test(L[0].kind)).map(([k, L]) => L[0].kind + ' ' + L.map((m) => m.status).join('/') + ' @' + cairo(L[0].created_at) + (/\|r\d+$/.test(k) ? ' retry' + k.match(/\|r(\d+)$/)[1] : '') + ' key#' + k.split('|').slice(0, 3).join('|').replace(/[^|]+$/, (x) => x.slice(-4)));
console.log(JSON.stringify({ sup, per_day_live: days, not_ok: notOk, client_live_list: clientRefs.sort() }, null, 1));
