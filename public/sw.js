/* Voltix service worker: fast repeat visits and an offline fallback.
 * - Build assets (/_next/static): cache first (file names change on every deploy).
 * - Product photos, icons, optimised images: stale-while-revalidate.
 * - Store pages: network first, falling back to the last copy, then /offline.html.
 * - Admin, POS, checkout, API and Server Actions are never cached (they must be live).
 */
const VERSION = "v2";
const STATIC = `voltix-static-${VERSION}`;
const IMAGES = `voltix-images-${VERSION}`;
const PAGES = `voltix-pages-${VERSION}`;
const PRECACHE = ["/offline.html", "/icons/store-192.png", "/icons/pos-192.png"];
const NEVER_CACHE = /^\/(admin|pos|checkout|api)(\/|$)/;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.endsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (const key of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(key);
}

async function cacheFirst(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) (await caches.open(STATIC)).put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(IMAGES);
  // Look in every cache: the offline page's icon is precached in STATIC.
  const hit = await caches.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone()).then(() => trim(IMAGES, 300));
      return res;
    })
    .catch(() => hit);
  return hit || network;
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(request);
    if (res.ok && res.type === "basic") cache.put(request, res.clone()).then(() => trim(PAGES, 60));
    return res;
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) || (await caches.match("/offline.html"));
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  // React Server Component / prefetch requests are handled by Next.js itself.
  if (request.headers.get("RSC") || request.headers.get("Next-Router-Prefetch") || url.searchParams.has("_rsc")) return;

  if (request.mode === "navigate") {
    if (NEVER_CACHE.test(url.pathname)) {
      event.respondWith(fetch(request).catch(() => caches.match("/offline.html")));
    } else {
      event.respondWith(networkFirstPage(request));
    }
    return;
  }
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }
  if (url.pathname.startsWith("/_next/image") || url.pathname.startsWith("/products/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(staleWhileRevalidate(request));
  }
});
