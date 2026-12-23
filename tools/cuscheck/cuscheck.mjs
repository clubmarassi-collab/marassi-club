// READ-ONLY, encrypted (v3): MC-0018 WhatsApp-check story — which numbers were checked and how, when the booking was made. Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const L = {}; (await db.collection('costs').get()).docs.forEach((d) => { try { const x = d.data() || {}; if (x.j != null) L[d.id] = JSON.parse(x.j) } catch {} });
const NTF = L.ntf || {};
const dg = (s) => String(s || '').replace(/\D/g, '');
const num = (d) => { d = dg(d); if (d.startsWith('00')) d = d.slice(2); if (d.length == 12 && d.startsWith('201')) d = '0' + d.slice(2); return d };
const q = await db.collection('bookings').where('no', '==', 'MC-0018').get();
const b = { id: q.docs[0].id, ...q.docs[0].data() };
const nums = {}; for (const k of ['gp', 'bp', 'wano']) { const n = num(b[k]); if (!n) continue; const w = (await db.collection('wkq').doc(n).get()).data() || null; nums[k] = { last4: n.slice(-4), len: n.length, ntf: NTF['wak|' + n] || null, wkq: w } }
const wal = (b.wal || []).map((w) => w && { k: w.k, ts: w.ts, ph4: dg(w.ph).slice(-4), by: w.by });
const out = { at: new Date().toISOString(), id: b.id, cts: b.cts || null, ts: b.ts || null, cu: b.cu ? 1 : 0, created: b.created || b.ca || null, amd: (b.amd || []).map((a) => a && { n: a.n, ts: a.ts, sx: a.sx || null }), wachk: b.wachk || null, nums, wal, ntfKeys: Object.keys(NTF).filter((k) => k.includes(b.id)).map((k) => [k, NTF[k]]), audit: (await db.collection('audit').where('d', '==', b.id).get().catch(() => ({ docs: [] }))).docs.map((d) => { const x = d.data(); return { ts: x.ts || x.at, un: x.un ? 1 : 0, role: x.role, ch: Object.keys(x).slice(0, 12) } }).slice(0, 30) };
const key = crypto.randomBytes(32), iv = crypto.randomBytes(12);
const c = crypto.createCipheriv('aes-256-gcm', key, iv); const ct = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(out))), c.final()]);
const ek = crypto.publicEncrypt({ key: readFileSync(new URL('./pub.pem', import.meta.url)), oaepHash: 'sha256' }, key);
console.log([ek, iv, c.getAuthTag(), ct].map((x) => x.toString('base64')).join('.'));
