// Shows the stored copy right away, then refreshes it in the background.
// After you change a file, the new version appears the second time the page opens.
const CACHE = "nana-and-papa";
const FILES = ["./", "styles.css", "questions.js", "app.js", "goudy.woff2", "alegreya-sans.woff2",
  "manifest.webmanifest", "icon-180.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(e.request, { ignoreSearch: true });
    const fresh = fetch(e.request.url, { cache: "no-cache" }).then((r) => {
      if (r.ok && !r.redirected) cache.put(e.request, r.clone());
      return r;
    });
    if (!hit) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return hit;
  })());
});
