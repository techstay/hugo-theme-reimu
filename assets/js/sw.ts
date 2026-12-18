const worker = self as unknown as ServiceWorkerGlobalScope;
const assets: string[] = {{ . | jsonify | safeJS }};
const prefix = "reimu:" + worker.registration.scope + ":";
const cacheName = prefix + "{{ sha256 (. | jsonify) }}";
const absolute = new Set(assets.map(path => new URL(path, worker.location.href).href));

worker.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

worker.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key))
  )));
});

// Only generated, same-site assets are cache-first. HTML and API requests
// retain normal network semantics, including redirects and authentication.
worker.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET" || !absolute.has(request.url)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(request)) || fetch(request)
  ));
});

worker.addEventListener("message", event => {
  if (event.data === "skipWaiting") event.waitUntil(worker.skipWaiting());
});
