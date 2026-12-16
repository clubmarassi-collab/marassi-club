// READ-ONLY: what the system recorded as printed on a given Cairo day (log/ print entries, prn/ counters, last print diag lines).
// Public repo: output is encrypted (RSA-OAEP + AES-256-GCM) with pub.pem; only the holder of the private key can read it.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const day = process.env.DAY || new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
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
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
