/*
  UTM Shuttle Bus — minimal offline cache (no dependencies).
  install: precache the app shell, then take over immediately.
  fetch:   serve from cache first (instant repeat opens); entries older than
           MAX_AGE_MS are refreshed in the background and the next open gets them.
  After changing any precached file, bump CACHE (v1 -> v2) so old caches are dropped.
*/
const CACHE = "utm-shuttle-v19";
const MAX_AGE_MS = 30 * 60 * 1000;
const rangeBuffers = {};
const SHELL = [
  "./",
  "./index.html",
  "./assets/app.css",
  "./assets/basemap/campus.pmtiles",
  "./assets/basemap/fonts/Noto Sans Regular/0-255.pbf",
  "./assets/basemap/fonts/Noto Sans Regular/256-511.pbf",
  "./assets/basemap/fonts/Noto Sans Regular/768-1023.pbf",
  "./assets/basemap/fonts/Noto Sans Regular/8192-8447.pbf",
  "./assets/basemap/fonts/Noto Sans Medium/0-255.pbf",
  "./assets/basemap/fonts/Noto Sans Medium/256-511.pbf",
  "./assets/basemap/fonts/Noto Sans Medium/768-1023.pbf",
  "./assets/basemap/fonts/Noto Sans Medium/8192-8447.pbf",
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

  // PMTiles reads the basemap archive by byte ranges: answer from the cached full file.
  const range = req.headers.get("range");
  if (range) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req.url, { ignoreSearch: true, ignoreVary: true });
      if (!hit) {
        try { return await fetch(req); } catch (_) { return Response.error(); }
      }
      const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
      const buf = await (rangeBuffers[req.url] || (rangeBuffers[req.url] = hit.arrayBuffer()));
      const size = buf.byteLength;
      const start = m[1] ? parseInt(m[1], 10) : Math.max(0, size - parseInt(m[2] || "0", 10));
      const end = m[2] ? Math.min(parseInt(m[2], 10), size - 1) : size - 1;
      if (!(start <= end)) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
      return new Response(buf.slice(start, end + 1), {
        status: 206,
        headers: {
          "Content-Type": "application/octet-stream",
          "Accept-Ranges": "bytes",
          "Content-Range": `bytes ${start}-${end}/${size}`,
          "Content-Length": String(end - start + 1)
        }
      });
    })());
    return;
  }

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
