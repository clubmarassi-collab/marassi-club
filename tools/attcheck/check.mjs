// READ-ONLY: attendance records (costs/att) for Dec 20-22 + who changed them + which office PCs were up. Writes nothing. Output encrypted (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import crypto from 'node:crypto'; import zlib from 'node:zlib'; import { readFileSync } from 'node:fs';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const J = async (p) => { const d = await db.doc(p).get(); if (!d.exists) return null; try { return JSON.parse(d.data().j || 'null'); } catch (e) { return { err: String(e) }; } };
const out = {};
const emp = (await J('costs/emp')) || [];
out.emp = emp.map((e) => ({ id: e.id, n: e.n, t: e.t, hid: !!e.hid }));
const att = (await J('costs/att')) || [];
out.attCount = att.length;
out.att = att.filter((r) => r && r.d >= '2026-12-14').sort((a, b) => (a.d + a.e).localeCompare(b.d + b.e));
const au = await db.collection('audit').where('t', '>=', '2026-12-19T22:00:00Z').get();
out.audit = au.docs.map((x) => x.data()).filter((x) => x.d === 'att').sort((a, b) => a.t.localeCompare(b.t)).map((x) => ({ t: x.t, un: x.un, role: x.role, dv: x.dv, ch: x.ch }));
const dg = await db.collection('diag').get();
out.diag = dg.docs.filter((d) => /^(h_|pcnm_|appv_)/.test(d.id)).map((d) => { let j = d.data(); try { if (j.j) j = JSON.parse(j.j); } catch (_) {} return { id: d.id, at: j.at || j.t, dev: j.dev, nm: j.nm, pc: j.pc, v: j.v, d: j.d }; });
const lg = await db.collection('log').where('t', '>=', '2026-12-18T00:00:00Z').get();
const dvs = {}; for (const x of lg.docs.map((d) => d.data())) { const k = String(x.dv || ''); const o = dvs[k] || (dvs[k] = { n: 0, first: x.t, last: x.t, un: {} }); o.n++; if (x.t < o.first) o.first = x.t; if (x.t > o.last) o.last = x.t; o.un[x.un || ''] = 1; }
out.logDv = Object.entries(dvs).map(([k, o]) => ({ dv: k, n: o.n, first: o.first, last: o.last, un: Object.keys(o.un) }));
out.diagUa = dg.docs.filter((d) => /^(appv_|bv_|h_)/.test(d.id)).map((d) => { let j = d.data(); try { if (j.j) j = JSON.parse(j.j); } catch (_) {} return { id: d.id, ua: String(j.ua || '').slice(0, 160), mode: j.mode, at: j.at || j.t }; });
const hb = await db.collection('hb').get(); out.hb = hb.docs.map((d) => { const x = d.data(); return { id: d.id, at: x.at, app: x.app, v: x.v, ua: String(x.ua || '').slice(0, 160), pc: x.pc, nm: x.nm }; });
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log('BEGIN-PROBE'); console.log([ek, iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')); console.log('END-PROBE');
console.log('att rows', out.att.length, 'audit', out.audit.length, 'diag', out.diag.length);
