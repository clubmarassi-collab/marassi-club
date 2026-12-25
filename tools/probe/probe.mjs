// READ-ONLY probe, Dec 25 2026: prints only error codes, counts, sizes, times and short device hashes. No names, no amounts, no ids, no writes. Devices are numbered 1, 2, 3 in order of first appearance.
import admin from 'firebase-admin';
admin.initializeApp({ projectId: 'marassi-app' });
const db = admin.firestore();
const SINCE = Date.parse('2026-12-25T17:00:00Z');
const DEV = new Map(); const dev = s => { s = String(s); if (!DEV.has(s)) DEV.set(s, DEV.size + 1); return 'device' + DEV.get(s) };
const CODES = /resource-exhausted|quota|deadline-exceeded|unavailable|timeout|permission-denied|unauthenticated|aborted|failed-precondition|terminated|internal|cancelled|offline|network|429|503/gi;
const ms = t => t && t.toMillis ? t.toMillis() : 0;
const hm = x => new Date(x + 2 * 3600e3).toISOString().slice(11, 19);
const out = [];
const P = (...a) => out.push(a.join(' '));
// 5: read time of costs/seq, three tries
for (let i = 0; i < 3; i++) { const t0 = Date.now(); try { const g = await db.doc('costs/seq').get(); P('seq-read', i, (Date.now() - t0) + 'ms', 'ok', 'upd', hm(ms(g.updateTime))) } catch (e) { P('seq-read', i, (Date.now() - t0) + 'ms', 'ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') } }
// 2: costs sizes and last write
try { const cs = await db.collection('costs').get(); const rows = cs.docs.map(d => ({ id: d.id, n: JSON.stringify(d.data()).length, u: ms(d.updateTime) })).sort((a, b) => b.u - a.u);
  P('costs-docs', rows.length); rows.filter(r => r.u >= SINCE || ['seq', 'cls', 'cus', 'ntf'].includes(r.id)).slice(0, 40).forEach(r => P('cost', /^[a-z]{2,8}$/.test(r.id) ? r.id : 'other', r.n + 'B', hm(r.u)));
  // 4: closing rows h for the 24th written after 21:47 Cairo
  const cl = cs.docs.find(d => d.id == 'cls'); if (cl) { let L = []; try { L = JSON.parse(cl.data().j || '[]') } catch (_) {} const x = L.find(o => o && o.d == '2026-12-24'); const H = (x && x.h) || []; P('cls24-h-total', H.length, 'after2147', H.filter(r => r && Date.parse(r.t || r.at || r.ts || 0) >= Date.parse('2026-12-25T19:47:00Z')).length); }
} catch (e) { P('costs-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
// 1: diag since 19:00 Cairo
try { const ds = await db.collection('diag').get(); const R = ds.docs.filter(d => ms(d.updateTime) >= SINCE).sort((a, b) => ms(a.updateTime) - ms(b.updateTime));
  P('diag-recent', R.length, 'of', ds.size);
  R.forEach(d => { const id = d.id, m = id.match(/^([a-zA-Z]+)[_.]?(.*)$/) || [0, id, '']; const codes = new Set(); const v = JSON.stringify(d.data()); (v.match(CODES) || []).forEach(c => codes.add(c.toLowerCase())); const dd = d.data() || {}; P('diag', hm(ms(d.updateTime)), m[1].slice(0, 12), m[2] ? dev(m[2]) : '-', 'c=' + (/^[a-z]{2,10}$/.test(dd.c) ? dd.c : '-'), 'tr=' + (+dd.tr || 0), 'n=' + (+dd.n || 0), [...codes].join(',') || '-') });
} catch (e) { P('diag-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
// 3: log lines per 5 min since 19:00 Cairo, and last line per device
try { const ls = await db.collection('log').where('t', '>=', new Date(SINCE).toISOString()).get(); const B = {}, D = {};
  ls.docs.forEach(d => { const t = Date.parse(d.data().t); const k = hm(Math.floor(t / 300e3) * 300e3).slice(0, 5); B[k] = (B[k] || 0) + 1; const dv = dev(d.data().dv || '?'); D[dv] = Math.max(D[dv] || 0, ms(d.updateTime)) });
  P('log-lines', ls.size); Object.keys(B).sort().forEach(k => P('log5', k, B[k])); Object.entries(D).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => P('log-last', k, hm(v)));
} catch (e) { P('log-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
console.log(out.join('\n'));
