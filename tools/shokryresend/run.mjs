// Owner's yes 21/12 («انشر وابعت لشكري»): once every open office PC runs the fixed version (PR #117),
// clear the «sent» mark of Shukri's December order so the system sends the corrected full order from the official number,
// exactly like the owner's «📤 ابعت صورة الطلبية تاني» button. Then watch the official-number server until it is really delivered.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const db = getFirestore();
const KEY = 'mon|i179607408207481ls|2026-12', WRONG_H = '6e63b3a2.183', P = process.env.GOOGLE_CLOUD_PROJECT || process.env.P || 'marassi-club';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const page = await (await fetch(`https://${P}.web.app/index.html?v=${Date.now()}`, { headers: { 'cache-control': 'no-cache' } })).text();
const LIVE = +((page.match(/const APPV=(\d+);/) || [])[1] || 0);
console.log('live version', LIVE, 'has fix', page.includes('function supOdd('));
if (!LIVE || !page.includes('function supOdd(')) { console.log('STOP: fix not live'); process.exit(1); }
let ok = false;
for (let i = 0; i < 60; i++) {
  const s = await db.collection('hb').get(); const act = [];
  s.forEach((d) => { const x = d.data(); if (d.id.startsWith('_') || !x.at || Date.now() - Date.parse(x.at) > 10 * 60e3) return; act.push([x.pc || x.who || d.id, +x.v || 0]); });
  const old = act.filter(([, v]) => v < LIVE);
  console.log(new Date().toISOString(), 'open PCs', act.length, 'on old version:', old.map(([n]) => n).join(', ') || 'none');
  if (act.length && !old.length) { ok = true; break; }
  await sleep(30e3);
}
if (!ok) { console.log('STOP: an open PC is still on the old version'); process.exit(1); }
const ref = db.doc('costs/ntf');
const res = await db.runTransaction(async (t) => {
  const d = await t.get(ref); const o = JSON.parse((d.data() || {}).j || '{}'); const v = o[KEY];
  if (!v) return 'already cleared';
  if (v.h !== WRONG_H) return 'changed since (h=' + v.h + ') — left alone';
  delete o[KEY]; t.set(ref, { j: JSON.stringify(o) }); return 'cleared';
});
console.log('mark:', res);
if (res !== 'cleared') process.exit(1);
const t0 = new Date().toISOString();
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const tk = async () => (await (await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) })).json()).idToken;
let tok = await tk();
for (let i = 0; i < 50; i++) {
  await sleep(30e3);
  if (i % 20 == 19) tok = await tk();
  const r = await (await fetch(W + '/status?prefix=' + encodeURIComponent(KEY + '|'), { headers: { authorization: 'Bearer ' + tok } })).json();
  const nw = (r.messages || []).filter((m) => String(m.updated_at || '') >= t0 && /-n\d+\|/.test(m.idem));
  const d = await ref.get(); const v = (JSON.parse((d.data() || {}).j || '{}') || {})[KEY];
  console.log(new Date().toISOString(), 'new:', JSON.stringify(nw.map((m) => [m.idem, m.status, m.err_code, m.err_text])), 'mark:', v ? (v.api || '-') + ' ' + v.ts : 'none');
  if (nw.length && nw.every((m) => /^(delivered|read)$/.test(m.status))) { console.log('DELIVERED'); process.exit(0); }
  if (nw.some((m) => /^(failed|cancelled|held)$/.test(m.status))) { console.log('PROBLEM'); process.exit(1); }
}
console.log('not delivered yet after 25 min'); process.exit(1);
