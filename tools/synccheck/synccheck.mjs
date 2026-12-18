// READ-ONLY: how long saves take to reach the server (log entries: device time vs server create time) + PC heartbeats + diag. Never writes.
// PUBLIC repo: output is encrypted with pub.pem (only the thread holds the private key).
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const since = new Date(Date.now() - 3 * 864e5).toISOString();
const iso = (t) => (t && t.toDate ? t.toDate().toISOString() : null);
const out = { now: new Date().toISOString(), log: [], hb: [], diag: [], pays: [] };
const lq = await db.collection('log').where('t', '>=', since).get();
lq.docs.forEach((d) => { const v = d.data(); out.log.push({ id: d.id, t: v.t, ct: iso(d.createTime), ut: iso(d.updateTime), a: String(v.a || '').slice(0, 60), ref: v.ref, un: v.un, dv: v.dv }); });
out.log.sort((a, b) => String(a.t).localeCompare(String(b.t)));
(await db.collection('hb').get()).docs.forEach((d) => out.hb.push({ id: d.id, ut: iso(d.updateTime), ...d.data() }));
(await db.collection('diag').get()).docs.forEach((d) => { const v = d.data(); out.diag.push({ id: d.id, ut: iso(d.updateTime), v: JSON.stringify(v).slice(0, 1500) }); });
(await db.collection('bookings').get()).docs.forEach((d) => { const v = d.data(); (v.pays || []).forEach((p) => { if (String(p.ts || '') >= since) out.pays.push({ b: v.no, ts: p.ts, d: p.d, a: p.a, no: p.no, u: p.u, but: iso(d.updateTime) }); }); });
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(JSON.stringify(out)), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, key);
console.log('ENC:' + [ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.'));
// run 2026-12-18T19:34:29Z
// run 2026-12-18T19:39:34Z
