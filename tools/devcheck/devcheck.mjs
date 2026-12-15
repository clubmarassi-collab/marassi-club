// READ-ONLY: which office devices the WhatsApp Worker knows (registration, last beat, version) + the app's diag/appver marker.
// Public repo: prints device kind + id tail + whether the name is the owner's iPhone, never staff names or phones.
import { initializeApp, applicationDefault } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ credential: applicationDefault() });
const API_KEY = 'AIzaSyDrLgodZdSEDSpzzuKdRlnzWOA8bBqoeqM', W = 'https://marassi-whatsapp.clubmarassi.workers.dev';
const u = await getAuth().getUserByEmail('clubmarassi@gmail.com');
const sr = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=' + API_KEY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token: await getAuth().createCustomToken(u.uid), returnSecureToken: true }) });
const tk = (await sr.json()).idToken; if (!tk) throw new Error('sign-in failed ' + sr.status);
const H = { headers: { authorization: 'Bearer ' + tk } };
const s = await (await fetch(W + '/dev/state', H)).json();
const h = await (await fetch(W + '/health', H)).json();
const lab = (n) => /آيفون|iphone/i.test(String(n || '')) ? 'iphone' : /كمبيوتر/.test(String(n || '')) ? 'pc' : 'other';
const out = {
  worker: h.v, devices: (s.devices || []).map((d) => { let i = {}; try { i = JSON.parse(d.info || '{}') } catch (_) {} return { k: lab(d.name), id: String(d.id).slice(-4), st: d.st, last: d.last_at, owner: d.owner, retired: d.retired ? 1 : 0, v: i.v, by: i.by, na: i.na ? 1 : 0 } }),
  requests: (s.requests || []).length,
  log: (s.log || []).filter((x) => x.dev !== 'outbox').slice(0, 15).map((x) => x.what + ' ' + lab(x.name) + ' ' + x.at),
};
// probe /dev/register without creating anything (bad pub → 400 'bad pub' means the route + tables work)
{ const r = await fetch(W + '/dev/register', { method: 'POST', headers: { authorization: 'Bearer ' + tk, 'content-type': 'application/json', origin: 'https://marassi-app.web.app' }, body: JSON.stringify({ id: 'phprobe00000000', name: 'probe', kind: 'phone', key: 'a'.repeat(64), pub: { kty: 'EC' } }) });
  out.probeRegister = r.status + ' ' + (await r.text()).slice(0, 120) + ' acao=' + r.headers.get('access-control-allow-origin');
  const o = await fetch(W + '/dev/register', { method: 'OPTIONS', headers: { origin: 'https://marassi-app.web.app', 'access-control-request-method': 'POST', 'access-control-request-headers': 'authorization,content-type' } });
  out.probePreflight = o.status + ' ' + o.headers.get('access-control-allow-headers'); }
const fs = getFirestore();
const av = await fs.doc('diag/appver').get(); out.appver = av.exists ? { v: av.data().v, at: av.data().at } : null;
const dg = await fs.collection('diag').get();
const clip = (v) => String(typeof v === 'object' ? JSON.stringify(v) : v).replace(/\+?0?1\d{9}|\+?20\d{10}/g, '#num').slice(0, 260);
out.diag = Object.fromEntries(dg.docs.filter((d) => /^(appv_|err_|obxstuck_)/.test(d.id)).map((d) => [d.id.replace(/_+/g, '_'), Object.fromEntries(Object.entries(d.data() || {}).slice(0, 12).map(([k, v]) => [k, clip(v)]))]));
try { const a = JSON.parse((await fs.doc('diag/aw').get()).data().j); out.aw = { at: a.at, ua: String(a.ua || '').slice(0, 60), log: (a.log || []).slice(-25).map((x) => x.map((y) => String(y).replace(/\+?0?1\d{9}|\+?20\d{10}/g, '#num').slice(0, 90)).join(' ')) }; } catch (e) { out.aw = String(e) }
delete out.diag; console.log(JSON.stringify(out));
