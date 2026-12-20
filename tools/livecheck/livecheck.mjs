// Read-only live health check of the hall system. Prints counts, dates and fixed codes only (public repo: no names, numbers or amounts per client).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore(), now = Date.now(), T = new Date(now + 2 * 3600e3).toISOString().slice(0, 10);
const dec = v => Array.isArray(v) ? v.map(x => (x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length === 1 && Array.isArray(x._na_)) ? dec(x._na_) : dec(x)) : (v && typeof v === 'object' && v.constructor === Object) ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, dec(x)])) : v;
const ago = t => t ? Math.round((now - Date.parse(t)) / 60e3) + ' min ago' : 'never';
const R = {};
const B = (await db.collection('bookings').get()).docs.map(d => ({ id: d.id, ...dec(d.data()) }));
const act = B.filter(b => b.st !== 'ملغي');
const slot = {}; act.forEach(b => { if (!b.date) return; const k = (b.hall || 'm') + '_' + b.date + '_' + (b.per == 'd' ? 'd' : 'e'); (slot[k] = slot[k] || []).push(b) });
const dbl = Object.values(slot).filter(L => L.length > 1);
R.bookings = { total: B.length, active: act.length, upcoming: act.filter(b => b.date >= T).length, doubleBookedSlots: dbl.length, doubleBookedUpcoming: dbl.filter(L => L[0].date >= T).length,
  noDate: act.filter(b => !b.date).length, waitingOwner: act.filter(b => (b.discReq || b.freeReq) && !b.discOk && b.date >= T).length,
  paysNoReceiptNo: act.reduce((a, b) => a + (b.pays || []).filter(p => +p.a > 0 && !p.no).length, 0), overpaid: act.filter(b => (b.pays || []).reduce((a, p) => a + (+p.a || 0), 0) > (+b.t || +b.total || Infinity)).length,
  upcomingNoPhone: act.filter(b => b.date >= T && !String(b.gp || '').replace(/\D/g, '')).length };
const sl = (await db.collection('slots').get()).docs.map(d => d.data());
R.slots = { docs: sl.length };
const g = async p => { const d = await db.doc(p).get(); return d.exists ? d.data() : null };
const ok = await g('diag/wapull_ok'), al = await g('diag/wapull_alert');
R.groupPhotos = { lastOk: ago(ok && ok.t), via: ok && ok.via, lastAlert: ago(al && al.t) };
const hb = (await db.collection('hb').get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.id !== '_walease' && x.pc);
R.pcs = hb.map(x => ({ pc: x.pc, app: x.app, seen: ago(x.at), v: x.v }));
const ntf = await g('costs/ntf'); let N = {}; try { N = JSON.parse(ntf.j) } catch (_) {}
const keys = Object.keys(N); R.whatsapp = { sendOff: !!N.sendOff, failedMarks: keys.filter(k => N[k] && N[k].ok === false && !k.startsWith('wak|')).length, numbersBad: keys.filter(k => k.startsWith('wak|') && N[k] && N[k].ok === false).length };
const wl = (await db.collection('wklog').where('ts', '>=', new Date(now - 864e5).toISOString()).get()).docs.map(d => d.data());
R.numberChecks24h = wl.reduce((o, x) => (o[x.st] = (o[x.st] || 0) + 1, o), {});
const prn = (await db.collection('prn').get()).docs.map(d => d.data()); R.printer = { docs: prn.length, last: ago(prn.map(x => x.t || x.at || '').sort().slice(-1)[0]) };
const logs = (await db.collection('log').where('t', '>=', new Date(now - 864e5).toISOString()).get()).docs.map(d => d.data());
R.log24h = { n: logs.length, errors: logs.filter(l => /❌|⛔|فشل|ما اتحفظ|خطأ/.test(String(l.a || ''))).length };
const aud = (await db.collection('audit').where('t', '>=', new Date(now - 864e5).toISOString()).get()).docs.map(d => d.data());
R.edits24h = { n: aud.length, byStaff: aud.filter(a => a.role !== 'owner').length };
const cfg = await g('costs/cfg'); let C = {}; try { C = JSON.parse(cfg.j) } catch (_) {}
R.cfg = { seasons: (C.seas || []).map(s => s.f + '..' + s.t + ' cap ' + s.dm), discMax: C.discMax, competitorsEntered: (C.mkh || []).length };
console.log(JSON.stringify(R, null, 1));
// first-open timing notes written by each device (BOOTT1)
const bt = (await db.collection('diag').get()).docs.filter(d => d.id.startsWith('boot_')).map(d => { let j = {}; try { j = JSON.parse(d.data().j) } catch (_) {} return { pc: j.pc || '?', app: j.app, at: ago(j.at), stages: j.stages, firstBookings: j.firstBookings, fromCache: j.firstFromCache, domReady: j.domReady } });
console.log(JSON.stringify({ boot: bt }, null, 1));
