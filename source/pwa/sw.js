/* Each build stages a complete shell before replacing the previous worker. */
const SCOPE = new URL(self.registration.scope);
const PREFIX = 'minigolf-world-pwa:' + SCOPE.href + ':';
const CACHE = PREFIX + '__MINIGOLF_BUILD__';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './icons/icon-180.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-512-maskable.png',
  './icons/favicon-32.png',
].map(path => new URL(path, SCOPE).href);
const SHELL_PATHS = new Set(SHELL.map(url => new URL(url).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(SHELL.map(url => new Request(url, {cache:'reload'})))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    if(names.includes('minigolf-world-v2') && await caches.match(SCOPE.href,{cacheName:'minigolf-world-v2'}))
      await caches.delete('minigolf-world-v2');
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if(request.method !== 'GET')return;
  const url = new URL(request.url);
  const appShell = url.origin === SCOPE.origin && SHELL_PATHS.has(url.pathname);
  const font = /^(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if(!appShell && !font)return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request,{ignoreSearch:appShell});
    if(hit)return hit;
    try{
      const response = await fetch(request);
      if(font && (response.ok || response.type === 'opaque'))await cache.put(request,response.clone());
      return response;
    }catch(error){
      if(request.mode === 'navigate' && appShell)return await cache.match(new URL('./index.html',SCOPE).href) || Response.error();
      return Response.error();
    }
  })());
});
