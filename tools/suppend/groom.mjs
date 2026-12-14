// READ-ONLY groom message audit: upcoming live bookings whose contract / receipts / amendments look not sent. Writes nothing; output encrypted.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs'; import cr from 'node:crypto'; import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const J = async (k) => { const d = (await fs.collection('costs').doc(k).get()).data(); try { return JSON.parse(d && d.j || 'null'); } catch { return null; } };
const NTF = (await J('ntf')) || {};
const B = (await fs.collection('bookings').get()).docs.map((d) => d.data());
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
const AW_GO = '2026-12-11T06:30:00.000Z', AM_SINCE = '2026-12-06T18:50:00.000Z';
const dg = (x) => String(x || '').replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/\D/g, '');
const P = (b) => b.pays || [];
const res = [];
B.forEach((b) => {
  if (!b || b.st == 'ملغي' || String(b.date || '') < today) return;
  const isOld = !(b.cts && b.cts >= AW_GO), ws = b.wal || [], cTs = (NTF['awc|' + b.id] || {}).ts || '';
  const sentAft = (k, ts) => ws.some((w) => w && w.k == k && String(w.ts || '') >= ts);
  const GO = isOld ? AW_GO : AM_SINCE;
  const amd = (b.amd || []).filter((a) => a && !a.sx && String(a.ts || '') >= GO && !NTF['awm|' + b.id + '|' + a.n] && !sentAft('contract', a.ts) && !(cTs && cTs >= a.ts)).map((a) => ({ n: a.n, ts: a.ts }));
  const rc = P(b).filter((p) => +p.a > 0 && p.no && String(p.ts || '') >= GO && !(isOld && String(p.d || '9') < AW_GO.slice(0, 10)) && !NTF['awr|' + b.id + '|' + p.no] && !sentAft('receipt', p.ts)).map((p) => ({ no: p.no, ts: p.ts }));
  const cSent = !!(NTF['awc|' + b.id] || NTF['awq|' + b.id + '|old1'] || ws.some((w) => w && w.k == 'contract'));
  const ph = dg(b.gp); const w = NTF['wak|' + ph];
  const todayAmd = (b.amd || []).filter((a) => a && String(a.ts || '') >= '2026-12-14').map((a) => ({ n: a.n, ts: a.ts, sx: a.sx, sent: !!NTF['awm|' + b.id + '|' + a.n] || sentAft('contract', a.ts) || (cTs && cTs >= a.ts) }));
  const rqOpen = (b.rq || []).filter((q) => q && !q.ok).length;
  if (amd.length || rc.length || !cSent || todayAmd.length) res.push({ no: b.no, date: b.date, hall: b.hall || 'm', isOld, cSent, amd, rc, todayAmd, ph: ph ? ph.length : 0, wak: w ? w.ok : null, rqOpen, slotPend: !!b.slotPend, awuv: !!NTF['awuv|' + b.id] });
});
// Worker: failed / queued client messages since Dec 13
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken;
let WM = []; try { const r = await fetch('https://marassi-whatsapp.clubmarassi.workers.dev/messages?limit=500', { headers: { authorization: 'Bearer ' + tk } }); const j = await r.json(); WM = (j.messages || []).filter((m) => (m.kind == 'remind' || ['LM-0014', 'LM-0033', 'LM-0013', 'MC-0013'].includes(m.ref))).map((m) => ({ idem: m.idem, kind: m.kind, ref: m.ref, st: m.status, at: m.created_at, err: m.err_code || m.err_text || '' })); } catch (e) { WM = [{ err: String(e) }]; }
const awuv = Object.keys(NTF).filter((k) => k.startsWith('awuv|')).map((k) => ({ k, ...NTF[k] }));
const ntk = Object.fromEntries(Object.entries(NTF).filter(([k]) => /^(aww|awc|awq)\|/.test(k) && B.some((b) => ['LM-0014', 'LM-0033', 'LM-0013', 'MC-0013'].includes(b.no) && k.includes(b.id))).map(([k, v]) => [k + ' ' + (B.find((b) => k.includes(b.id)) || {}).no, v]));
const det = { today, res, WM, awuv, ntk };
const ak = cr.randomBytes(32), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', ak, iv); const ct2 = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(det))), c.final()]);
const enc = [cr.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, ak), iv, c.getAuthTag(), ct2].map((b) => b.toString('base64')).join('.');
console.log(JSON.stringify({ n: res.length, enc }));
