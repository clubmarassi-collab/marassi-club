/* Marassi Club: lets the system open even when the internet is weak or gone (phone and office PCs).
   The page itself: always from the internet first (so updates arrive as before); only if there is no answer
   (no internet, or nothing within 4s; the newer copy is still saved for next time). 2026-12-18: asks with no-cache, so an unchanged page answers
   «not modified» in a few bytes instead of downloading all 1.5 MB on every open the last copy that opened is used. Firebase/print libraries: kept after first use. */
const C = 'mc-shell-v1'; // 2026-12-20 v2 logic: whole new page within 4 s, else last copy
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
  const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' });
  const old = await c.match('/');
  if (!old) return net.then(res => { if (res && res.ok) c.put('/', res.clone()).catch(() => {}); return res });
  /* 2026-12-20: a new version used to be streamed to the screen as soon as its first bytes came (Ghada's PC: 10.6 s to show the page
     while 3 PCs downloaded it at once on the office internet). Now the new page is used only if ALL of it arrived within 4 s;
     otherwise the last copy opens at once and the new one is saved in the background for the next open. */
  const full = net.then(async res => {
    if (!res || !res.ok) return null;
    const b = await res.blob();
    const x = new Response(b, { status: 200, headers: { 'content-type': res.headers.get('content-type') || 'text/html; charset=utf-8' } });
    c.put('/', x.clone()).catch(() => {});
    return x;
  }, () => null);
  return new Promise(ok => {
    let done = false; const t = setTimeout(() => { if (!done) { done = true; ok(old) } }, 4000);
    full.then(x => { if (done) return; done = true; clearTimeout(t); ok(x || old) }, () => { if (done) return; done = true; clearTimeout(t); ok(old) });
  });
}
async function lib(r) {
  const c = await caches.open(C);
  const m = await c.match(r); if (m) return m;
  const res = await fetch(r);
  if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()).catch(() => {});
  return res;
}
