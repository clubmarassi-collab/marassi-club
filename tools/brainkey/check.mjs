// READ-ONLY: did the brain save a Gemini key? Prints only yes/no, model names and times — never the key.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const d = await db.doc('costs/brk').get();
let info = { saved: d.exists };
if (d.exists) { try { const j = JSON.parse(d.data().j || '{}'); info = { saved: true, hasKey: !!j.k, keyLooksLikeGoogle: /^AIza/.test(j.k || ''), m: j.m, ml: j.ml, tts: j.tts, at: j.at }; } catch (e) { info.parse = String(e); } }
console.log('BRK', JSON.stringify(info));
const dg = await db.doc('diag/brainkey').get(); console.log('DIAG', dg.exists ? JSON.stringify(dg.data()).slice(0, 600) : 'none');
const L = (await db.collection('log').where('t', '>=', new Date(Date.now() - 3 * 3600e3).toISOString()).get()).docs.map((x) => x.data()).filter((x) => /🧠/.test(String(x.a || '')));
console.log('LOG', JSON.stringify(L.map((x) => [x.t, String(x.a).slice(0, 80), x.un || ''])));
const dv = await db.doc('diag/brainvoice').get(); console.log('VOICE', dv.exists ? JSON.stringify(dv.data()).slice(0, 700) : 'none');
const dd = await db.collection('diag').get(); for (const d of dd.docs) { if (/^bv_/.test(d.id)) { const x = d.data(); console.log('BV', d.id.slice(0, 9), JSON.stringify({ mode: x.mode, v: x.v, ua: String(x.ua || '').slice(0, 90), L: (x.L || []).map((e) => e.t.slice(11, 19) + ' ' + e.step + ' ' + e.x) })); continue; } if (!/^appv_|^h_/.test(d.id)) continue; let j = d.data(); try { if (j.j) j = JSON.parse(j.j) } catch (_) {} const ua = String(j.ua || ''); if (/^h_/.test(d.id) || /iPhone|iPad/.test(ua)) console.log('APPV', d.id.slice(0, 9), JSON.stringify({ v: j.v || j.appv || j.ver, at: j.at || j.t, dev: j.dev, sa: j.sa, ua: ua.slice(0, 120), keys: Object.keys(j).slice(0, 12) })); }
const hb = await db.collection('hb').get(); for (const d of hb.docs) { const x = d.data(); const ua = String(x.ua || ''); console.log('HB', d.id.slice(0, 9), JSON.stringify({ v: x.v, at: x.at, app: x.app, ua: ua.slice(0, 100), keys: Object.keys(x).slice(0, 12) })); }
