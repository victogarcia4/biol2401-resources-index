const CACHE = 'biol2401-index-__VERSION__';
const PREFIX = 'biol2401-index-';
const ASSETS = __ASSETS__;
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async()=>{
    try { return await fetch(event.request); }
    catch {
      const cached = await caches.match(event.request);
      if (cached) return cached;
      // Some hosts expose HTML at extensionless URLs as well.
      if (event.request.mode === 'navigate' && url.pathname.endsWith('/full-index')) {
        const fullIndex = await caches.match('./full-index.html');
        if (fullIndex) return fullIndex;
      }
      if (event.request.mode === 'navigate') return (await caches.match('./index.html')) || Response.error();
      return Response.error();
    }
  })());
});
