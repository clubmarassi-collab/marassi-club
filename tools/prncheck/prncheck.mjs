// READ-ONLY: what the system recorded as printed on a given Cairo day (log/ print entries, prn/ counters, last print diag lines).
// Public repo: output is encrypted (RSA-OAEP + AES-256-GCM) with pub.pem; only the holder of the private key can read it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const day = process.env.DAY || '2026-12-16';
const from = new Date(day + 'T00:00:00+02:00').toISOString(), to = new Date(new Date(from).getTime() + 86400e3).toISOString();
const out = { day, from, to, log: [], prn: [], diag: {} };
const ls = await fs.collection('log').where('t', '>=', from).where('t', '<', to).get();
for (const d of ls.docs) {
  const x = d.data(); const n = x.n || {};
  const isPr = n.k === 'pr' || /اتطبع|PDF|طباعة|print/i.test(String(x.a || ''));
  out.log.push({ t: x.t, un: x.un, dv: x.dv, a: String(x.a || '').slice(0, 160), ref: x.ref, pr: isPr ? 1 : 0, nk: n.k || '', kind: n.pr ? n.pr.kind : undefined, what: n.pr ? n.pr.what : undefined, cp: n.pr ? n.pr.cp : undefined });
}
out.log.sort((a, b) => a.t < b.t ? -1 : 1);
const ps = await fs.collection('prn').get();
for (const d of ps.docs) { const x = d.data(); const h = (x.h || []).filter((y) => y.ts >= from && y.ts < to); if (h.length) out.prn.push({ id: d.id, n: x.n, pdf: x.pdf, h }); }
const dg = await fs.collection('diag').get();
for (const d of dg.docs) { try { const j = JSON.parse(d.data().j || '{}'); const lg = (j.log || []).filter((l) => /print/i.test(String(l[1]))); if (lg.length || d.id === 'wa') out.diag[d.id] = { at: j.at, ua: String(j.ua || '').slice(0, 80), print: lg }; } catch (_) {} }
try { const bs = await fs.collection('bookings').get(); out.bk = bs.docs.map((d) => d.data()).filter((b) => /LM-0038/.test(JSON.stringify(b).slice(0, 4000))).map((b) => ({ no: b.no, hall: b.hall, date: b.date })); } catch (e) { out.bk = String(e) }

// WhatsApp: for every send logged that day (+ until now), what the Worker says happened (queued/sent/delivered/read/failed/held)
{ const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
  const u = (await getAuth().listUsers(20)).users.find((x) => x.email && !x.disabled);
  const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) });
  const tk = (await sr.json()).idToken; const H = { headers: { authorization: 'Bearer ' + tk } };
  const wl = await fs.collection('log').where('t', '>=', from).get(); out.wa = [];
  for (const d of wl.docs) { const x = d.data(); const n = x.n || {}; if (!/اتبعت|واتساب|whatsapp/i.test(String(x.a || '')) && n.k !== 'wa') continue;
    const ids = new Set(); JSON.stringify(n, (k, v) => { if ((k === 'api' || k === 'idem') && typeof v === 'string') ids.add(v); return v; });
    const st = []; for (const id of ids) { try { const r = await (await fetch(W + '/status?prefix=' + encodeURIComponent(id.slice(0, 120)), H)).json(); (r.messages || []).forEach((m) => st.push([m.idem, m.status, m.err_code, String(m.err_text || '').slice(0, 80), m.updated_at])); } catch (e) { st.push([id, 'ERR ' + e]); } }
    out.wa.push({ t: x.t, un: x.un, a: String(x.a || '').slice(0, 140), ref: x.ref, nk: n.k, ids: [...ids], st, n: st.length ? '' : JSON.stringify(n).slice(0, 200) }); }
  out.wa.sort((a, b) => a.t < b.t ? -1 : 1);
  try { out.obx = await (await fetch(W + '/outbox', H)).json(); out.obx.numok = undefined; } catch (e) { out.obx = String(e); } }
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
