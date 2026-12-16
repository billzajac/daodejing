// tao.windupworkshop.com: the app's first address. Since 2026-12-16 the app lives at dao.windupworkshop.com, the
// pinyin name of the book. This Worker only sends readers there (301, same path and query; the browser keeps the
// #hash). Passkeys are bound to one RP ID and each origin has its own localStorage, so the app is served from
// one origin only.
//
// A reader who opened the app here has its service worker, which serves every page from its cache and never
// reaches a redirect. The browser checks /sw.js for an update without that cache, so /sw.js here is a last
// service worker: it clears the caches, unregisters itself, and sends each open tab to the new address. A
// journal in this origin's localStorage stays where it is (no Worker can read it).
export const TARGET = 'https://dao.windupworkshop.com';

export const RETIRE = `// The app moved to ${TARGET}. This service worker clears the old copy and sends each tab there.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) {
      const at = new URL(client.url);
      client.navigate(${JSON.stringify(TARGET)} + at.pathname + at.search + at.hash).catch(() => {});
    }
  })());
});
`;

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === '/sw.js')
      return new Response(RETIRE, {
        headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-store' },
      });
    return new Response(null, {
      status: 301,
      headers: { location: TARGET + url.pathname + url.search, 'cache-control': 'public, max-age=86400' },
    });
  },
};
