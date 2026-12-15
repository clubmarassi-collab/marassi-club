// READ-ONLY: lists the WhatsApp template names + Meta status via the Worker's GET /templates (hall sign-in). Writes nothing.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
initializeApp({ credential: applicationDefault() });
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const ct = await getAuth().createCustomToken(u.uid);
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: ct, returnSecureToken: true }) });
const tk = (await sr.json()).idToken; if (!tk) throw new Error('sign-in failed ' + sr.status);
const r = await fetch(W + '/templates', { headers: { authorization: 'Bearer ' + tk } });
const j = await r.json(); if (!j.ok) throw new Error('worker ' + r.status + ' ' + (j.code || '') + ' ' + String(j.error || '').slice(0, 200));
console.log(JSON.stringify(j.templates.map((t) => [t.name, t.language, t.category, t.status]).sort()));
// check 2026-12-15T10:00:34Z
// check 2026-12-15T16:00:38Z
// check 2026-12-15T21:57:47Z
