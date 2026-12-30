// The build supplies urls and version. Only public, static files enter this cache.
const prefix = "frankie-cards-";
const cacheName = prefix + version;
const paths = new Set(urls);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(cacheName).then((cache) =>
    cache.addAll(urls.map((url) => new Request(url, { cache: "reload" })))
  ));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      request.headers.has("Authorization")) return;
  if (request.mode === "navigate" && /^\/packs\/[a-z0-9-]+\/?$/.test(url.pathname)) {
    event.respondWith(fetch(request).catch(() => caches.match("/", { cacheName })));
    return;
  }
  if (!paths.has(url.pathname)) return;

  const cached = () => caches.match(url.pathname, { cacheName });
  if (request.mode === "navigate") {
    // Never persist navigation query strings, including sign-in callbacks.
    if (url.pathname === "/") event.respondWith(fetch(request).catch(cached));
  } else if (url.pathname !== "/") {
    event.respondWith(cached().then((response) => response || fetch(request)));
  }
});
