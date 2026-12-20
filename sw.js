/*
  UTM Shuttle Bus — minimal offline cache (no dependencies).
  install: precache the app shell, then take over immediately.
  fetch:   serve from cache first (instant repeat opens); entries older than
           MAX_AGE_MS are refreshed in the background and the next open gets them.
  After changing any precached file, bump CACHE (v1 -> v2) so old caches are dropped.
*/
const CACHE = "utm-shuttle-v15";
const MAX_AGE_MS = 30 * 60 * 1000;
const SHELL = [
  "./",
  "./index.html",
  "./assets/app.css",
  "./assets/map-campus-lite.webp",
  "./assets/map-campus.webp",
  "./assets/map-outer.webp",
  "./assets/poster-mwf.webp",
  "./assets/poster-tt.webp",
  "./assets/poster-wknd.webp",
  "./manifest.webmanifest",
  "./favicon.ico",
  "./favicon.png",
  "./apple-touch-icon.png",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const opts = { ignoreSearch: true, ignoreVary: true };
    const hit = (await cache.match(req, opts)) || (req.mode === "navigate" ? await cache.match("./index.html", opts) : undefined);

    if (hit) {
      const age = Date.now() - (Date.parse(hit.headers.get("date")) || 0);
      if (age > MAX_AGE_MS) {
        event.waitUntil(
          fetch(req.url, { cache: "no-cache" })
            .then((res) => (res.ok ? cache.put(req.url, res.clone()) : null))
            .catch(() => {})
        );
      }
      return hit;
    }

    try {
      const res = await fetch(req);
      if (res.ok) cache.put(req.url, res.clone());
      return res;
    } catch (_) {
      return Response.error();
    }
  })());
});
