/**
 * Rorabina Service Worker Generator
 * Builds sw.js from precache-manifest.json with runtime cache control and offline cache clearing.
 */
(function initSwGenerator() {
  function buildServiceWorkerSource(options = {}) {
    const cachePrefix = options.cachePrefix || "rorabina-offline-v1";
    const appCacheName = options.appCacheName || "rorabina-web-utilities-app";
    const precacheEntries = Array.isArray(options.precacheUrls)
      ? JSON.stringify(options.precacheUrls)
      : "[]";

    return `/* Auto-generated Rorabina Service Worker */
const STATIC_CACHE = ${JSON.stringify(cachePrefix + "-static")};
const RUNTIME_CACHE = ${JSON.stringify(cachePrefix + "-runtime")};
const APP_CACHE = ${JSON.stringify(appCacheName)};
const PRECACHE_URLS = ${precacheEntries};

let offlineCacheCleared = false;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      if (!Array.isArray(PRECACHE_URLS) || PRECACHE_URLS.length === 0) {
        return Promise.resolve();
      }
      return Promise.allSettled(
        PRECACHE_URLS.map((url) =>
          fetch(url, { cache: "no-store" })
            .then((res) => (res && res.ok ? cache.put(url, res) : null))
            .catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => ![STATIC_CACHE, RUNTIME_CACHE, APP_CACHE].includes(k))
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  const data = event && event.data;
  if (!data || typeof data !== "object") return;

  if (data.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (data.type === "START_OFFLINE_DOWNLOAD") {
    offlineCacheCleared = false;
    return;
  }

  if (data.type === "CLEAR_OFFLINE_CACHE") {
    offlineCacheCleared = true;
    const clearPromise = caches.keys().then((keys) =>
      Promise.all(keys.map((key) => caches.delete(key)))
    );
    if (event.waitUntil) {
      event.waitUntil(clearPromise);
    }
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (!req || req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (offlineCacheCleared) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((networkRes) => {
        if (!networkRes || !networkRes.ok || networkRes.type === "opaque") {
          return networkRes;
        }
        const clone = networkRes.clone();
        const targetCache = url.pathname.startsWith("/app/") ? APP_CACHE : RUNTIME_CACHE;
        caches.open(targetCache).then((cache) => {
          if (!offlineCacheCleared) {
            cache.put(req, clone).catch(() => {});
          }
        }).catch(() => {});
        return networkRes;
      }).catch(() => caches.match("/index.html"));
    })
  );
});
`;
  }

  window.rorabinaSwGenerator = {
    buildServiceWorkerSource
  };
})();
