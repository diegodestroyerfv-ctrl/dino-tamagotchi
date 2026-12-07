const CACHE_NAME = "dino-tamagotchi-v5";
const CORE_FILES = ["./", "./index.html", "./style.css?v=5", "./game.js?v=5", "./manifest.json"];
self.addEventListener("install", event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  const isAppFile = url.pathname.endsWith("/index.html") || url.pathname.endsWith("/game.js") || url.pathname.endsWith("/style.css") || url.pathname.endsWith("/manifest.json") || url.pathname.endsWith("/dino-tamagotchi/");
  if (!isAppFile) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(request, { cache: "no-store" });
      if (fresh && fresh.ok) await cache.put(request, fresh.clone());
      return fresh;
    } catch (error) {
      return (await cache.match(request)) || (await cache.match("./index.html"));
    }
  })());
});
