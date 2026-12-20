const CACHE = 'biol2401-index-__VERSION__';
const PREFIX = 'biol2401-index-';
const ASSETS = __ASSETS__;
function saved(response) {
  const headers=new Headers(response.headers);headers.set('X-Catalog-Stale','true');
  return new Response(response.body,{status:response.status,headers});
}
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS))));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for (const key of await caches.keys()) if(key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  const liveCatalog=url.pathname.endsWith('/api/catalog');
  const fullIndex=/\/full-index(?:\.html)?$/.test(url.pathname);
  event.respondWith((async()=>{
    try {
      const response=await fetch(event.request);
      if(liveCatalog || fullIndex) {
        const cached=await caches.match(event.request);
        if((!response.ok || response.headers.get('X-Catalog-Source')==='snapshot') && cached)return saved(cached);
        if(response.ok) {
          const cache=await caches.open(CACHE);
          await cache.put(event.request,response.clone());
          if(fullIndex)await cache.put('./full-index.html',response.clone());
        }
      }
      return response;
    }
    catch {
      const cached = await caches.match(event.request);
      if (cached) return liveCatalog?saved(cached):cached;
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
