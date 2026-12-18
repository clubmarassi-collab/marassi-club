/* Marassi Club: lets the system open even when the internet is weak or gone (phone and office PCs).
   The page itself: always from the internet first (so updates arrive as before); only if there is no answer
   (no internet, or nothing within 4s; the newer copy is still saved for next time). 2026-12-18: asks with no-cache, so an unchanged page answers
   «not modified» in a few bytes instead of downloading all 1.5 MB on every open the last copy that opened is used. Firebase/print libraries: kept after first use. */
const C = 'mc-shell-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  let u; try { u = new URL(r.url) } catch (_) { return }
  if (r.mode === 'navigate' && u.origin === self.location.origin && (u.pathname === '/' || u.pathname === '/index.html')) { e.respondWith(page(r)); return }
  if (/^https:\/\/(www\.gstatic\.com\/firebasejs\/\d|cdnjs\.cloudflare\.com\/ajax\/libs\/)/.test(r.url)) { e.respondWith(lib(r)); return }
});
async function page(r) {
  const c = await caches.open(C);
  const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res && res.ok) c.put('/', res.clone()).catch(() => {}); return res });
  const old = await c.match('/');
  if (!old) return net;
  return new Promise(ok => {
    let done = false; const t = setTimeout(() => { if (!done) { done = true; ok(old) } }, 4000);
    net.then(res => { if (done) return; done = true; clearTimeout(t); ok(res && res.ok ? res : old) }, () => { if (done) return; done = true; clearTimeout(t); ok(old) });
  });
}
async function lib(r) {
  const c = await caches.open(C);
  const m = await c.match(r); if (m) return m;
  const res = await fetch(r);
  if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {});
  return res;
}
