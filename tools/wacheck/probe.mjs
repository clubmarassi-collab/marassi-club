// Re-queue ONE already failed message (Meta answered 131042 = payment) to see whether sending is open again. The Worker never re-sends a message that reached Meta successfully.
import { initializeApp, applicationDefault } from 'firebase-admin/app'; import { getAuth } from 'firebase-admin/auth';
import { readFileSync } from 'node:fs';
const ids = JSON.parse(readFileSync('retry.json', 'utf8'));
initializeApp({ credential: applicationDefault() });
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) });
const tk = (await sr.json()).idToken, H = { authorization: 'Bearer ' + tk, 'content-type': 'application/json' }, W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const st = async (id) => ((await (await fetch(W + '/status?prefix=' + encodeURIComponent(id), { headers: H })).json()).messages || []).map((m) => m.status + (m.err_code ? ':' + m.err_code : ''));
const out = [];
for (const [i, id] of ids.entries()) {
  const before = await st(id);
  if (!before.length || before.some((s) => s !== 'failed:131042')) { out.push([i, 'skip', before]); continue; }
  const r = await (await fetch(W + '/outbox/retry', { method: 'POST', headers: H, body: JSON.stringify({ idem: id }) })).json();
  out.push([i, 'retry', r.ok, r.status]);
}
if (out.some((o) => o[1] == 'retry')) await new Promise((r) => setTimeout(r, 75e3));
for (const [i, id] of ids.entries()) out.push([i, 'after', await st(id)]);
console.log('::notice title=probe::' + JSON.stringify(out));
