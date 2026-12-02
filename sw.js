// Offline-first: cache the whole (small) game on install, serve cache-first.
const CACHE = 'tandoor-tycoon-v2';
const FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'icons/icon.svg',
  'js/main.js', 'js/ui/app.js', 'js/ui/homeView.js', 'js/ui/sortView.js', 'js/ui/serveView.js', 'js/ui/dhabaView.js',
  'js/ui/panels.js', 'js/ui/share.js', 'js/ui/minigames.js', 'js/ui/audio.js', 'js/ui/dom.js', 'js/ui/i18n.js',
  'js/core/rng.js', 'js/core/time.js', 'js/core/sortEngine.js', 'js/core/serveEngine.js', 'js/core/meta.js',
  'js/core/collection.js', 'js/core/daily.js', 'js/core/liveops.js', 'js/core/monetization.js', 'js/core/state.js', 'js/core/season.js', 'js/core/pets.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok && new URL(e.request.url).origin === location.origin) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    })),
  );
});
