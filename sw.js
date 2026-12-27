const CACHE_NAME = "soulspace-pwa-v29";
const ASSETS = [
  "./",
  "./index.html",
  "./grain.png?v=332",
  "./grain_soft.png?v=334",
  "./manifest.webmanifest?v=330",
  "./icon-192.png?v=330",
  "./icon-512.png?v=330",
  "./apple-touch-icon.png?v=330",
  "./favicon-32.png?v=330",
  "./lang/ru.json",
  "./lang/uk.json",
  "./lang/en.json",
  "./lang/ko.json",
  "./lang/fr.json",
  "./lang/playbook_uk.json",
  "./lang/playbook_en.json",
  "./lang/playbook_ko.json",
  "./lang/playbook_fr.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const req = event.request;
  const isNavOrData =
    req.mode === "navigate" ||
    req.url.endsWith("/index.html") ||
    req.url.endsWith("/") ||
    req.url.includes("/lang/") ||
    req.url.includes("icon") ||
    req.url.includes("favicon") ||
    req.url.includes("manifest");

  if (isNavOrData) {
    event.respondWith(
      fetch(req, { cache: "no-store" })
        .then((res) => {
          const copy = res.clone();
          if (res.ok && req.url.startsWith(self.location.origin)) {
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        const copy = res.clone();
        if (res.ok && req.url.startsWith(self.location.origin)) {
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
