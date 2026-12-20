// Read-only: how fast is the WhatsApp number check today? Prints counts and times only (public repo: no numbers, no names).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), since = new Date(Date.now() - 30 * 864e5).toISOString();
const q = (a, p) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return Math.round(s[Math.min(s.length - 1, Math.floor(p * s.length))]) };
const res = {};
const L = (await db.collection('wklog').where('ts', '>=', since).get()).docs.map(d => d.data());
res.wklog = { n: L.length, bySt: {}, bySrc: {} };
const ms = {}; L.forEach(x => { res.wklog.bySt[x.st] = (res.wklog.bySt[x.st] || 0) + 1; res.wklog.bySrc[x.src || '—'] = (res.wklog.bySrc[x.src || '—'] || 0) + 1; if (+x.ms) (ms[x.st] = ms[x.st] || []).push(+x.ms) });
res.wklog.msByStatus = Object.fromEntries(Object.entries(ms).map(([k, a]) => [k, { n: a.length, p50: q(a, .5), p90: q(a, .9), min: q(a, 0) }]));
const W = (await db.collection('wkq').get()).docs.map(d => d.data()).filter(x => String(x.ts || '') >= since);
const dt = W.map(x => Date.parse(x.lt || x.at || '') - Date.parse(x.ts || '')).filter(v => v > 0 && v < 36e5);
res.wkq = { n: W.length, answered: dt.length, bySt: {}, waitMs: { p50: q(dt, .5), p90: q(dt, .9), min: q(dt, 0) }, keys: [...new Set(W.flatMap(x => Object.keys(x)))] };
W.forEach(x => { res.wkq.bySt[x.st || 'pending'] = (res.wkq.bySt[x.st || 'pending'] || 0) + 1 });
const ntf = (await db.doc('costs/ntf').get()).data(); let N = {}; try { N = JSON.parse(ntf.j) } catch (_) {}
const wk = Object.keys(N).filter(k => k.startsWith('wak|')); res.cache = { numbers: wk.length, ok: wk.filter(k => N[k] && N[k].ok).length, bad: wk.filter(k => N[k] && N[k].ok === false).length, bySt: {} };
wk.forEach(k => { const s = (N[k] && N[k].st) || '—'; res.cache.bySt[s] = (res.cache.bySt[s] || 0) + 1 });
console.log(JSON.stringify(res, null, 1));
// group-photo pull health (fixed reason codes and times only)
const g = async id => { const d = await db.doc('diag/' + id).get(); return d.exists ? d.data() : null };
const ok = await g('wapull_ok'), last = await g('wapull_last'), al = await g('wapull_alert');
console.log(JSON.stringify({ photos: { lastOk: ok && { t: ok.t, via: ok.via, n: ok.n }, lastTry: last && { t: last.t, r: last.r, why: last.why }, lastAlert: al && al.t } }, null, 1));
// which office PCs are alive (names are the PC labels the app already shows: المالك / نسمة / غادة)
const hb = (await db.collection('hb').get()).docs.map(d => ({ id: d.id, ...d.data() }));
console.log(JSON.stringify({ pcs: hb.filter(x => x.id !== '_walease').map(x => ({ pc: x.pc || '?', app: x.app, at: x.at, v: x.v })), lease: (hb.find(x => x.id === '_walease') || {}).who || '' }, null, 1));
const wl = L.filter(x => x.pc || x.who).length; console.log('wklog with pc field:', wl);
