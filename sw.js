// Service worker Wawan Flower
// Data Firebase TIDAK di-cache. Hanya halaman & ikon milik sendiri.
const CACHE = 'wawan-flower-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Abaikan semua yang bukan milik situs sendiri (Firebase, font, ikon CDN)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;

  // Utamakan internet (supaya selalu versi terbaru), cache hanya cadangan
  e.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
        return res;
      })
      .catch(() => caches.match(req).then((r) => r || caches.match('./')))
  );
});
