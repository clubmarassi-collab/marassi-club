// READ-ONLY probe #2, Dec 25 2026 (owner approved): only times, counts and error codes. No names, no amounts, no ids, no writes.
// Office devices are numbered 1, 2, 3 by their order in the log lines (same device = same number in this run).
import admin from 'firebase-admin';
admin.initializeApp({ projectId: 'marassi-app' });
const db = admin.firestore();
const SINCE = Date.parse('2026-12-25T19:30:00Z'), D2 = Date.parse('2026-12-25T20:05:00Z');
const CODES = /resource-exhausted|quota|deadline-exceeded|unavailable|timeout|permission-denied|unauthenticated|aborted|failed-precondition|terminated|cancelled|offline|network/gi;
const ms = t => t && t.toMillis ? t.toMillis() : 0;
const hm = x => new Date(x + 2 * 3600e3).toISOString().slice(11, 19);
const DEV = new Map(); const dev = s => { s = String(s); if (!DEV.has(s)) DEV.set(s, DEV.size + 1); return 'device' + DEV.get(s) };
const out = [], P = (...a) => out.push(a.join(' '));
P('now', hm(Date.now()));
try { const g = await db.doc('costs/seq').get(); P('seq-last-write', hm(ms(g.updateTime)), ms(g.updateTime) > Date.parse('2026-12-25T19:56:30Z') ? 'NEW-after-21:56' : 'none-after-21:56') } catch (e) { P('seq-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
try { const ls = await db.collection('log').where('t', '>=', new Date(SINCE).toISOString()).get(); const L = ls.docs.map(d => ({ t: Date.parse(d.data().t), u: ms(d.updateTime), dv: d.data().dv || '?' })).sort((a, b) => a.t - b.t);
  const last = {}, n = {}; L.forEach(x => { const k = dev(x.dv); last[k] = Math.max(last[k] || 0, x.u); n[k] = (n[k] || 0) + 1 });
  P('log-lines-since-21:30', L.length); Object.keys(last).forEach(k => P('log', k, 'lines', n[k], 'last-reached-server', hm(last[k])));
  L.forEach(x => P('line', hm(x.t), dev(x.dv), 'server-lag', Math.round((x.u - x.t) / 1000) + 's'));
} catch (e) { P('log-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
try { const ds = await db.collection('diag').get(); ds.docs.filter(d => ms(d.updateTime) >= D2 && /^(obxstuck|obxheal|boot|err|busy|watch|bk)/.test(d.id)).sort((a, b) => ms(a.updateTime) - ms(b.updateTime)).forEach(d => { const c = new Set((JSON.stringify(d.data()).match(CODES) || []).map(x => x.toLowerCase())); P('diag', hm(ms(d.updateTime)), d.id.match(/^[a-z]+/i)[0], [...c].join(',') || '-') }) } catch (e) { P('diag-ERR', String(e.code || e.message).match(CODES)?.join(',') || 'other') }
console.log(out.join('\n'));
