const CACHE_NAME = "ya-offline-reading-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(["/", "/sabbath-school", "/library", "/images/logo.png"]).catch(() => {})
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never intercept local API endpoints or admin routes
  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/admin")) {
      return;
    }

    // EGW Book JSONs, PDFs, static Next assets & gallery images: Cache-first + background refresh
    if (
      url.pathname.startsWith("/data/egw/") ||
      url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/images/")
    ) {
      event.respondWith(
        caches.open(CACHE_NAME).then(async (cache) => {
          const cached = await cache.match(request);
          const networkPromise = fetch(request)
            .then((res) => {
              if (res && res.ok) {
                cache.put(request, res.clone());
              }
              return res;
            })
            .catch(() => cached);
          return cached || networkPromise;
        })
      );
      return;
    }

    // App pages: Network-first with offline cache fallback
    if (request.mode === "navigate") {
      event.respondWith(
        fetch(request)
          .then((res) => {
            if (res && res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          })
          .catch(async () => {
            const cached = await caches.match(request);
            return cached || (await caches.match("/")) || Response.error();
          })
      );
      return;
    }
  }

  // Sabbath School Adventech API responses: Network-first with offline cache fallback
  if (url.hostname === "sabbath-school.adventech.io") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || Response.error();
        })
    );
  }
});
