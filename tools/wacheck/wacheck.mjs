// READ-ONLY: every WhatsApp message (grooms + suppliers) that looks not sent yet, and why. Writes nothing.
// Public repo: details are printed only ENCRYPTED with pub.pem; plain output = counts only.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs'; import cr from 'node:crypto'; import zlib from 'node:zlib';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const J = async (k) => { const d = (await fs.collection('costs').doc(k).get()).data(); try { return JSON.parse(d && d.j || 'null'); } catch { return null; } };
const SUP = (await J('sup')) || [], NTF = (await J('ntf')) || {};
const B = (await fs.collection('bookings').get()).docs.map((d) => d.data());
const today = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10);
const dg = (s) => String(s || '').replace(/[٠-٩]/g, (c) => c.charCodeAt(0) - 1632).replace(/[^0-9]/g, '');
const wakNum = (d) => { d = dg(d); if (d.startsWith('00')) d = d.slice(2); if (d.length == 12 && d.startsWith('201')) d = '0' + d.slice(2); if (d.length == 11 && d.startsWith('01')) return d != '01000577739' ? d : ''; return d.length >= 8 && d.length <= 15 && /^[1-9]/.test(d) ? d : ''; };
const WAKS = (p) => NTF['wak|' + (wakNum(p) || dg(p))] || null;
const AW_GO = '2026-12-11T06:30:00.000Z', AM_SINCE = '2026-12-06T18:50:00.000Z', SUP_API_GO = '2026-12-12T22:00:00.000Z', NT_GO = '2026-12-13T16:30:00.000Z';
// ---- Worker
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken;
const W = async (p) => { try { const r = await fetch('https://marassi-whatsapp.clubmarassi.workers.dev' + p, { headers: { authorization: 'Bearer ' + tk } }); return await r.json(); } catch (e) { return { err: String(e) }; } };
const pick = (m) => ({ idem: m.idem, kind: m.kind, ref: m.ref, to: m.to_num, st: m.status, at: m.created_at, up: m.updated_at, err: m.err_code || '', et: String(m.err_text || '').slice(0, 200), tries: m.tries, att: m.attempts });
const WS = {};
for (const s of ['held', 'failed', 'queued', 'retry', 'pending', 'blocked', 'invalid', 'optout']) { const j = await W('/messages?limit=500&status=' + s); WS[s] = (j.messages || []).filter((m) => !['devalert', 'selftest'].includes(m.kind)).map(pick); if (j.err) WS[s + '_err'] = j.err; }
const sentOnly = ((await W('/messages?limit=500&status=sent')).messages || []).filter((m) => !['devalert', 'selftest'].includes(m.kind)).map(pick);
const ob = await W('/outbox');
const all = ((await W('/messages?limit=500')).messages || []);
const recentAll = all.filter((m) => String(m.created_at || '') >= '2026-12-28').map(pick);
// ---- grooms
const groom = [];
B.forEach((b) => {
  if (!b || String(b.date || '') < today) return;
  const live = b.st != 'ملغي';
  const isOld = !(b.cts && b.cts >= AW_GO), ws = b.wal || [], cTs = (NTF['awc|' + b.id] || {}).ts || '';
  const sentAft = (k, ts) => ws.some((w) => w && w.k == k && String(w.ts || '') >= ts);
  const GO = isOld ? AW_GO : AM_SINCE;
  const amd = (b.amd || []).filter((a) => a && !a.sx && String(a.ts || '') >= GO && !NTF['awm|' + b.id + '|' + a.n] && !sentAft('contract', a.ts) && !(cTs && cTs >= a.ts)).map((a) => ({ n: a.n, ts: a.ts }));
  const rc = (b.pays || []).filter((p) => +p.a > 0 && p.no && String(p.ts || '') >= GO && !(isOld && String(p.d || '9') < AW_GO.slice(0, 10)) && !NTF['awr|' + b.id + '|' + p.no] && !sentAft('receipt', p.ts)).map((p) => ({ no: p.no, a: p.a, ts: p.ts }));
  const cSent = !!(NTF['awc|' + b.id] || NTF['awq|' + b.id + '|old1'] || ws.some((w) => w && w.k == 'contract'));
  const ph = wakNum(b.gp); const w = ph ? WAKS(ph) : null;
  const wm = all.filter((m) => m.ref == b.no || String(m.idem || '').includes(b.id)).map(pick);
  const bad = wm.filter((m) => !['delivered', 'read'].includes(m.st));
  if (!live) { if (wm.some((m) => m.kind == 'cancel') || !cSent) return; }
  if (amd.length || rc.length || !cSent || bad.length) groom.push({ no: b.no, id: b.id, date: b.date, hall: b.hall || 'm', st: b.st, gn: b.gn, isOld, cts: b.cts, cSent, amd, rc, ph, phRaw: b.gp, wak: w, awuv: NTF['awuv|' + b.id] || null, awno: NTF['awno|' + b.id] || null, worker: wm });
});
// ---- suppliers
const L = new Function('B', 'ADS', 'BSV', 'CFG', 'SUP', readFileSync('monlogic.js', 'utf8') + ';return {monRows,monDiff,smTxt,supHash,itemSup};')(B, (await J('ads')) || [], (await J('bsv')) || [], (await J('cfg')) || {}, SUP);
const fu = (z) => String(z.d || '') >= today;
const isClient = (s) => { const ph = wakNum(s.p); if (ph.length < 8) return false; return B.some((b) => b && [b.gp, b.bp, b.wano].some((x) => wakNum(x || '') == ph)); };
const sups = SUP.map((s) => {
  const ph = wakNum(s.p), w = ph ? WAKS(ph) : null, pend = [];
  (s.l || []).forEach((e) => {
    if (!e || !e.ts || e.ts < '2026-12-01') return;
    const isPay = e.k == 'p' && !e.lnd && e.mt != 'loan' && +e.a > 0;
    const isGoodsIn = e.k == 'b' && s.kind == 'goods' && !e.ob && e.it && +e.a > 0;
    if (!isPay && !isGoodsIn) return;
    const key = (e.k == 'b' ? 'awb|' : 'awv|') + s.id + '|' + e.ts;
    if (NTF[key]) return;
    pend.push({ k: e.k, a: e.a, d: e.d, ts: e.ts, no: e.no, eligible: isPay ? e.ts >= SUP_API_GO : e.ts >= NT_GO, retries: NTF['supr|' + key] || 0 });
  });
  const cur = today.slice(0, 7), nx = (() => { const d = new Date(cur + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); return d.toISOString().slice(0, 7); })();
  const months = [];
  if (s.nmode == 'month' || s.mimg) {
    const yms = new Set([cur]); if (+today.slice(8, 10) >= 25) yms.add(nx);
    [...yms].flatMap((y) => s.mhalf ? [y + 'a', y + 'b'] : [y]).forEach((ym) => {
      let rows; try { rows = L.monRows(s, ym); } catch (e) { months.push({ ym, err: String(e) }); return; }
      const prev = NTF['mon|' + s.id + '|' + ym] || null;
      const df = prev && prev.rows ? L.monDiff({ rows: prev.rows.filter(fu) }, rows.filter(fu)).map(([k, z, o]) => ({ k, d: z.d, h: z.h, now: L.smTxt(z), was: o ? L.smTxt(o) : undefined })) : null;
      if (!rows.filter(fu).length && prev) return;
      if (!prev || (df && df.length)) months.push({ ym, sentAt: prev && prev.ts, api: prev && prev.api, neverSent: !prev, diff: df, rows: !prev ? rows.filter(fu).map((z) => z.d + ' ' + z.h + ': ' + L.smTxt(z)) : undefined });
    });
  }
  // bookings (coming) that use this supplier's items
  let use = 0; try { use = B.filter((b) => b && b.st != 'ملغي' && String(b.date || '') >= today).filter((b) => { try { return L.monRows(s, String(b.date).slice(0, 7)).some((z) => z.d == b.date); } catch { return false; } }).length; } catch { }
  return { id: s.id, n: s.n, kind: s.kind, nmode: s.nmode, mimg: s.mimg, mhalf: s.mhalf, ph, phRaw: s.p, client: isClient(s), wak: w, supuv: NTF['supuv|' + s.id] || null, pend, months, comingBookings: use, its: s.its };
}).filter((s) => s.pend.length || s.months.length || s.supuv || /عفيف/.test(s.n || '') || !s.ph || !s.wak);
const keyFlags = Object.fromEntries(Object.entries(NTF).filter(([k]) => /^(sendOff|waApi|api|mrep|smblk|apip|apif)/.test(k)).map(([k, v]) => [k, v]));
const afi = SUP.filter((x) => /عفيف/.test(x.n || '')).map((sp) => ({ n: sp.n, p: sp.p, rows: B.filter((b) => b && b.st != 'ملغي' && String(b.date || '') >= today).flatMap((b) => { try { return L.monRows(sp, String(b.date).slice(0, 7)).filter((z) => z.d == b.date).map((z) => ({ no: b.no, date: b.date, hall: b.hall, t: L.smTxt(z) })); } catch (e) { return [String(e)]; } }) }));
const xb = B.filter((b) => ['LM-0026', 'MC-0027', 'LM-0028', 'MC-0032', 'LM-0022', 'MC-0028', 'MC-0024', 'MC-0048'].includes(b.no)).map((b) => ({ no: b.no, date: b.date, hall: b.hall, gn: b.gn, gp: b.gp, bp: b.bp, wano: b.wano, wal: b.wal, amd: (b.amd || []).map((a) => ({ n: a.n, ts: a.ts, sx: a.sx, t: String(a.t || a.d || '').slice(0, 200) })), bw: WAKS(b.bp), pays: (b.pays || []).map((p) => ({ no: p.no, a: p.a, d: p.d, ts: p.ts })) }));
const health = await W('/health'), dev = await W('/dev/state');
const dgs = (await fs.collection('diag').get()).docs.map((d) => [d.id, JSON.stringify(d.data()).slice(0, 6000)]).filter(([k]) => /^(aw|appver|appv_|obxstuck_|err_)/.test(k));
const lastBy = {}; all.forEach((m) => { const k = m.kind + '/' + m.status; if (!lastBy[k] || lastBy[k].at < m.created_at) lastBy[k] = pick(m); });
const det = { health, dev, dgs, lastBy, nAll: all.length, afi, xb, today, keyFlags, groom, sups, WS, sentOnly, obToday: ob.today, obRows: (ob.rows || []).filter((r) => r.status != 'sent'), recentAll };
const ak = cr.randomBytes(32), iv = cr.randomBytes(12), c = cr.createCipheriv('aes-256-gcm', ak, iv); const ct2 = Buffer.concat([c.update(zlib.gzipSync(JSON.stringify(det))), c.final()]);
const enc = [cr.publicEncrypt({ key: readFileSync('pub.pem'), oaepHash: 'sha256' }, ak), iv, c.getAuthTag(), ct2].map((b) => b.toString('base64')).join('.');
console.log(JSON.stringify({ n_groom: groom.length, n_sup: sups.length, enc }));
// run 2027-01-01T23:16:07Z
// run 2027-01-01T23:34:03Z
// run 2027-01-02T11:00:32Z
