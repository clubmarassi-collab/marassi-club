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
