// One-off READ-ONLY check (2026-12-13): why the 12/12 closing (counted cash) now differs from the system.
// Reads Firestore and the private nightly backups; never writes anything.
// PUBLIC repo: prints flags and record codes only — no names, phones or amounts.
// Usage: node cashchk.mjs <backup1.json> [backup2.json ...]
import { readFileSync } from 'node:fs';
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
const U = '2026-12-12', COUNTED = 56335;
const J = (v) => { try { return v && v.j != null ? JSON.parse(v.j) : null; } catch { return null; } };
function norm(docs) { // docs: {path: data}
  const g = (k) => J(docs['costs/' + k]) || [];
  const B = Object.entries(docs).filter(([p]) => /^bookings\/[^/]+$/.test(p)).map(([p, v]) => ({ ...v, id: p.split('/')[1] }));
  return { B, OTH: g('oth'), SUP: g('sup'), EMP: g('emp'), EXG: g('exg'), ELC: g('elc'), FIX: g('fix'), CUS: g('cus'), HOME: g('home'), TRF: g('trf'), LOC: g('loc'), CLS: g('cls'), CFG: J(docs['costs/cfg']) || {} };
}
const cash = (e) => (e.mt || 'cash') === 'cash';
const ok = (d) => d && d <= U;
function items(D) { // every cash movement dated <= U, signed
  const r = [];
  D.OTH.forEach((o) => { if (+o.a > 0 && ok(o.d) && cash(o)) r.push({ k: 'oth', s: 1, a: +o.a, d: o.d, ts: o.ts, no: o.no || '', ref: o.ref || '', u: o.u || '', key: 'oth:' + (o.id || o.ts) }); });
  D.B.forEach((b) => (b.pays || []).forEach((p, i) => { if (ok(p.d) && cash(p)) r.push({ k: 'pay', s: 1, a: +p.a || 0, d: p.d, ts: p.ts, no: p.no || '', ref: b.no || '', u: p.u || '', key: 'pay:' + b.id + ':' + (p.no || p.ts || i) }); }));
  D.LOC.forEach((b) => { if (b.st === 'ملغي') return; (b.pays || []).forEach((p, i) => { if (ok(p.d) && cash(p)) r.push({ k: 'loc', s: 1, a: +p.a || 0, d: p.d, ts: p.ts, no: p.no || '', ref: b.no || '', u: p.u || '', key: 'loc:' + b.id + ':' + (p.no || p.ts || i) }); }); });
  D.SUP.forEach((x) => (x.l || []).forEach((e, i) => { if (e.k === 'p' && e.mt !== 'loan' && ok(e.d) && cash(e)) r.push({ k: 'sup', s: -1, a: +e.a || 0, d: e.d, ts: e.ts, no: e.no || '', ref: '', u: e.u || '', key: 'sup:' + x.id + ':' + (e.no || e.ts || i) }); }));
  D.EMP.forEach((x) => (x.l || []).forEach((e, i) => { if (ok(e.d) && e.mt !== 'loan' && cash(e)) r.push({ k: 'emp', s: -1, a: +e.a || 0, d: e.d, ts: e.ts, no: e.no || '', ref: '', u: e.u || '', key: 'emp:' + x.id + ':' + (e.no || e.ts || i) }); }));
  D.EXG.forEach((e, i) => { if (ok(e.d) && cash(e)) r.push({ k: 'exg', s: -1, a: +e.a || 0, d: e.d, ts: e.ts, no: e.no || '', ref: e.ref || '', u: e.u || '', fs: e.fs ? 1 : 0, key: 'exg:' + (e.id || e.no || e.ts || i) }); });
  D.ELC.forEach((e, i) => { if (ok(e.d) && +e.a > 0 && cash(e)) r.push({ k: 'elc', s: -1, a: +e.a, d: e.d, ts: e.ts, no: e.no || '', ref: '', u: e.u || '', key: 'elc:' + (e.id || e.ts || i) }); });
  D.FIX.forEach((x) => (x.l || []).forEach((e, i) => { if (ok(e.d) && cash(e)) r.push({ k: 'fix', s: -1, a: +e.a || 0, d: e.d, ts: e.ts, no: e.no || '', ref: '', u: e.u || '', key: 'fix:' + x.id + ':' + (e.no || e.ts || i) }); }));
  D.B.forEach((b) => { const c = b.cx || {}; if (b.st === 'ملغي' && +c.back && ok(c.d) && (c.mt || 'cash') === 'cash') r.push({ k: 'cx', s: -1, a: +c.back, d: c.d, ts: c.ts, no: c.no || '', ref: b.no || '', u: c.u || '', key: 'cx:' + b.id }); });
  D.HOME.forEach((x, i) => { if (ok(x.d) && (x.mt || 'cash') === 'cash') r.push({ k: 'home', s: x.k === 'out' ? 1 : -1, a: +x.a || 0, d: x.d, ts: x.ts, no: x.no || '', ref: '', u: x.u || '', key: 'home:' + (x.id || x.ts || i) }); });
  D.TRF.forEach((x, i) => { if (ok(x.d) && (x.to === 'cash' || x.from === 'cash')) r.push({ k: 'trf', s: x.to === 'cash' ? 1 : -1, a: +x.a || 0, d: x.d, ts: x.ts, no: x.no || '', ref: '', u: x.u || '', key: 'trf:' + (x.id || x.ts || i) }); });
  return r;
}
function total(D) { const o = D.CFG.open || {}; return (+o.cash || 0) + (+o.cus || 0) + items(D).reduce((t, x) => t + x.s * x.a, 0); }
function cus(D, u) {
  const o = D.CFG.open || {}, okk = (d) => !u || (d && d <= u);
  let v = (+o.cus || 0);
  const I = items({ ...D, HOME: [], TRF: [] }); // same ins/outs as the app (cusBal has no home/trf)
  // items() is capped at U; for "now" recompute uncapped below
  return v;
}
const role = (u) => (u === 'المالك' ? 'owner' : u ? 'staff' : '-');
const live = async () => {
  initializeApp({ credential: applicationDefault() });
  const db = getFirestore(), docs = {};
  for (const c of ['costs', 'bookings']) (await db.collection(c).get()).docs.forEach((d) => (docs[c + '/' + d.id] = d.data()));
  return docs;
};
const L = norm(await live());
const out = { live_total_12: total(L), eq_counted: Math.abs(total(L) - COUNTED) < 0.5, diff_vs_counted_is_14000: Math.abs(total(L) - COUNTED - 14000) < 0.5 };
const cl = L.CLS.find((x) => x.d === U); out.closing12_ts = cl ? cl.ts : null; out.closing12_cash_eq_counted = cl ? +cl.c?.cash === COUNTED : null;
out.closings_dates = L.CLS.map((x) => x.d).sort();
const li = items(L), lk = new Map(li.map((x) => [x.key, x]));
for (const f of process.argv.slice(2)) {
  let bk; try { bk = JSON.parse(readFileSync(f, 'utf8')); } catch { continue; }
  const docs = {}; for (const [p, v] of Object.entries(bk.docs || bk)) docs[p] = v;
  const O = norm(docs), oi = items(O), ok2 = new Map(oi.map((x) => [x.key, x]));
  const row = { file: f.replace(/^.*marassi-firestore-/, ''), total_12_eq_counted_minus10: Math.abs(total(O) - (COUNTED - 10)) < 0.5, total_12_eq_counted: Math.abs(total(O) - COUNTED) < 0.5, total_12_eq_live: Math.abs(total(O) - total(L)) < 0.5, changes: [] };
  let net = 0;
  for (const [k, x] of lk) { const y = ok2.get(k); if (!y) { row.changes.push({ what: 'added', k: x.k, no: x.no, ref: x.ref, d: x.d, ts: x.ts, by: role(x.u), in: x.s > 0, amt_is_14000: x.a === 14000 }); net += x.s * x.a; } else if (y.a !== x.a || y.d !== x.d || y.s !== x.s) { row.changes.push({ what: 'changed', k: x.k, no: x.no, ref: x.ref, d_old: y.d, d_new: x.d, amt_changed: y.a !== x.a, delta_is_14000: Math.abs(x.s * x.a - y.s * y.a) === 14000 }); net += x.s * x.a - y.s * y.a; } }
  for (const [k, y] of ok2) if (!lk.has(k)) { row.changes.push({ what: 'removed', k: y.k, no: y.no, ref: y.ref, d: y.d, ts: y.ts, by: role(y.u), was_in: y.s > 0, amt_is_14000: y.a === 14000 }); net -= y.s * y.a; }
  row.net_change_is_plus_14000 = Math.abs(net - 14000) < 0.5;
  row.cfg_open_changed = JSON.stringify(O.CFG.open || {}) !== JSON.stringify(L.CFG.open || {});
  out['vs_' + row.file] = row;
}
// accountant: handovers confirmed with a shortfall
out.cus_recent = L.CUS.filter((x) => x.d >= '2026-12-10').map((x) => ({ d: x.d, k: x.k, pend: !!x.pend, by: role(x.u), short: x.sa != null, short_is_14000: x.sa != null && Math.abs(+x.sa - +x.a) === 14000, cts: x.cts || null }));
out.cfg_open_cus_nonzero = !!(+((L.CFG.open || {}).cus));
console.log(JSON.stringify(out, null, 1));
