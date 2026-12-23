// READ-ONLY: which Windows PCs open the hall system from the desktop app vs a browser (hb/* beats), plus app versions.
// Public repo: prints PC name shortened, app/browser, browser family, version and last beat. No staff names, no phones.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const fs = getFirestore();
const short = (s) => { s = String(s || ''); return s.length > 8 ? s.slice(0, 4) + '…' + s.slice(-4) : s; };
const fam = (ua) => /Electron\//.test(ua) ? (/Claude\//.test(ua) ? 'claude-app' : 'electron') : /Edg\//.test(ua) ? 'edge' : /Chrome\//.test(ua) ? 'chrome' : /Firefox\//.test(ua) ? 'firefox' : 'other';
const hb = await fs.collection('hb').get();
const rows = hb.docs.map((d) => { const x = d.data() || {}; return { id: short(d.id), pc: short(x.pc), app: x.app, fam: fam(String(x.ua || '')), v: x.v, at: x.at, who: x.who ? (x.who === 'المالك' ? 'owner' : 'staff') : '' }; }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
const av = await fs.doc('diag/appver').get();
const dg = await fs.collection('diag').get();
const appv = dg.docs.filter((d) => /^appv_/.test(d.id)).map((d) => { let j = {}; try { j = JSON.parse(d.data().j || '{}') } catch (_) {} return { id: short(d.id.slice(5)), v: j.v, at: j.at }; }).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 25);
console.log(JSON.stringify({ appver: av.exists ? av.data().v : null, hb: rows, appv }));
