// READ-ONLY: did Mahmoud's daily report go out? Reads costs/ntf (mrep flags), costs/cls (which days are closed, when, saved by owner or staff)
// and diag/* entries whose log mentions mrep / report. Writes nothing. Prints flags, dates and times only — no names, phones or amounts (public repo).
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const j = async (p) => { const d = await db.doc(p).get(); const r = d.exists ? (d.data() || {}).j : null; try { return typeof r === 'string' ? JSON.parse(r) : r; } catch { return null; } };
const N = (await j('costs/ntf')) || {};
const cls = (await j('costs/cls')) || [];
const L = Array.isArray(cls) ? cls : (cls.v || cls.l || []);
const out = {
  mrep: { on: !!(N.mrep && N.mrep.on), from: N.mrep && N.mrep.from, custom_number: !!(N.mrep && N.mrep.to) },
  sent_flags: Object.keys(N).filter((k) => k.startsWith('mrep|')).map((k) => ({ day: k.slice(5), at: N[k] && N[k].ts, fail: !!(N[k] && N[k].fail) })),
  official_switch_on: !!(N.waApi && N.waApi.on),
  closings_last: (Array.isArray(L) ? L : []).filter((x) => x && x.d >= '2026-12-10').map((x) => ({ day: x.d, saved_at: x.ts, has_counts: !!x.c, by_owner: /مالك|owner/i.test(String(x.u || '')) })),
  diag: [],
};
const ds = await db.collection('diag').get();
out.app_versions = [];
ds.forEach((d) => { if (d.id === 'appver' || d.id.startsWith('appv_')) { let x = d.data() || {}; try { if (x.j) x = JSON.parse(x.j); } catch {} out.app_versions.push({ doc: d.id === 'appver' ? 'latest' : 'device', v: x.v, at: x.at, dv: String(x.dv || '').slice(0, 6) }); } let o = null; try { o = JSON.parse((d.data() || {}).j || 'null'); } catch {} const lg = o && Array.isArray(o.log) ? o.log : []; const hit = lg.filter((x) => /mrep|report/.test(String(x && x[1]) + ' ' + String(x && x[2]))).map((x) => [x[0], x[1], String(x[2]).replace(/\d{9,}/g, '#')]); if (hit.length) out.diag.push({ doc: d.id, at: o.at, hits: hit.slice(-10) }); });
out.app_versions.sort((a, b) => String(b.at).localeCompare(String(a.at))); out.app_versions = out.app_versions.slice(0, 8);
console.log(JSON.stringify(out, null, 1));
