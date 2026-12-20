// Read-only probe (public repo): codes, counts and times only. No names of people, no message text, no client data, no amounts, no addresses.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), now = Date.now();
const dec = v => Array.isArray(v) ? v.map(x => (x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 1 && Array.isArray(x._na_)) ? dec(x._na_) : dec(x)) : (v && typeof v === 'object' && v.constructor === Object) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])) : v;
const cai = t => { const n = Date.parse(t); return isFinite(n) ? new Date(n + 2 * 3600e3).toISOString().slice(5, 16).replace('T', ' ') : '-' };
const out = (k, v) => console.log('### ' + k + '\n' + JSON.stringify(v));
const g = async p => { const d = await db.doc(p).get(); return d.exists ? d.data() : null };
const D = (await db.collection('diag').get()).docs;
// diag notes: id, when, size
out('diag', D.map(d => { const x = d.data(); let j = null; try { j = JSON.parse(x.j) } catch (_) {} return d.id.slice(0, 28) + ' ' + cai((j && j.at) || x.t || x.ts) + ' ' + Math.round(JSON.stringify(x).length / 1024) + 'kb' }).sort());
const ph = await g('diag/prnhealth'); out('prnhealth', ph && { t: cai(ph.t), out: String(ph.out || '').replace(/\d+\.\d+\.\d+\.\d+/g, 'IP') });
const ld = await g('diag/lead'); out('lead', ld && { own: ld.own, ts: cai(ld.ts) });
for (const d of D.filter(d => d.id.startsWith('boot_'))) { let j = {}; try { j = JSON.parse(d.data().j) } catch (_) {} out(d.id, { at: cai(j.at), dom: j.domReady, resp: j.resp, kb: j.kb, sw: j.sw, fsfix: j.fsfix, marks: j.marks, stages: j.stages, first: j.firstBookings }) }
const aw = await g('diag/aw'); try { const j = JSON.parse(aw.j); out('aw codes', (j.log || []).map(r => r[0] + ' ' + String(r[1]).replace(/[^a-z0-9_.-]/gi, ''))) } catch (_) { out('aw codes', null) }
out('hb', (await db.collection('hb').get()).docs.map(d => ({ id: d.id.slice(0, 20), app: d.data().app, v: d.data().v, at: cai(d.data().at) })));
const L = (await db.collection('log').where('t', '>=', new Date(now - 3 * 864e5).toISOString()).get()).docs.map(d => d.data());
out('log codes 3d', L.filter(l => l.k).map(l => cai(l.t) + ' ' + String(l.k).replace(/[^a-z0-9_.-]/gi, '').slice(0, 20)).sort());
// P&L inputs per month: counts only
const B = (await db.collection('bookings').get()).docs.map(d => dec(d.data())).filter(b => b.st !== 'ملغي');
const M = {}; const add = (ym, k) => { if (!ym) return; ym = String(ym).slice(0, 7); (M[ym] = M[ym] || { wed: 0, pays: 0 })[k]++ };
B.forEach(b => { add(b.date, 'wed'); (b.pays || []).forEach(p => add(p.d, 'pays')) });
out('months', Object.keys(M).sort().map(k => k + ' wed=' + M[k].wed + ' pays=' + M[k].pays));
out('costs docs', (await db.collection('costs').get()).docs.map(d => { let j = null; try { j = JSON.parse(d.data().j) } catch (_) {} return d.id + ':' + (Array.isArray(j) ? j.length : typeof j) }));
// sizes (KB) of what each device downloads on open
const kb = async (c, q) => { const s = await (q || db.collection(c)).get(); return c + ' n=' + s.size + ' ' + Math.round(s.docs.reduce((a, d) => a + JSON.stringify(d.data()).length, 0) / 1024) + 'kb' };
out('sizes', [await kb('bookings'), await kb('costs'), await kb('venueimg'), await kb('scans'), await kb('weather'), await kb('mkt'), await kb('presence'), await kb('log', db.collection('log').where('t', '>=', new Date(now - 7 * 864e5).toISOString())), await kb('hb'), await kb('wkq'), await kb('slots')]);
const big = (await db.collection('bookings').get()).docs.map(d => JSON.stringify(d.data()).length).sort((a, b) => b - a); out('largest bookings kb', big.slice(0, 8).map(x => Math.round(x / 1024)));
