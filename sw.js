/* MasrGuide v2 — service worker (PWA).
   Cache-first for the same-origin app shell (versioned cache), network-first
   for Firestore / Google APIs with a cache fallback, stale-while-revalidate
   for Wikimedia photo thumbs. Bump CACHE on every app-shell release. */
const CACHE = "masrguide-v2-4";
const SHELL = [
  "./", "./index.html",
  "./styles.css?v=2.2", "./app.js?v=2.2", "./i18n-v2.js?v=2.2",
  "./data-v2.js?v=2.2", "./firebase-config.js?v=2.2",
  "./manifest.json",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) =>
      Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function sameOrigin(url) {
  try { return new URL(url).origin === self.location.origin; } catch (e) { return false; }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = req.url;
  if (sameOrigin(url)) {
    // App shell: cache-first, refresh in background.
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
          return res;
        }).catch(() => null);
        return hit || net.then((res) => res || new Response("offline", { status: 503 }));
      })
    );
    return;
  }
  if (/wikimedia\.org/.test(url)) {
    // Photo thumbs: stale-while-revalidate.
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => {
          if (res && res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
          return res;
        }).catch(() => null);
        return hit || net.then((res) => res || new Response("", { status: 504 }));
      })
    );
    return;
  }
  // Everything else (Firestore, Firebase, Leaflet CDN, tiles): network-first.
  e.respondWith(
    fetch(req).then((res) => {
      if (res && res.ok && /^https/.test(url)) {
        caches.open(CACHE).then((c) => c.put(req, res.clone())).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
