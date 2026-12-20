const CACHE_NAME = 'usg-blocks-manual-v5'; // Bump this number if you ever want to force-clear caches
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting(); // Activate new Service Worker immediately
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim(); // Take control of open tabs immediately
});

self.addEventListener('fetch', event => {
  // Never cache Google Apps Script API calls
  if (event.request.url.includes('script.google.com')) {
    return;
  }

  // Network-First: Always fetch the latest index.html from GitHub when online;
  // save the fresh copy to cache, and only use cache when offline.
  event.respondWith(
    fetch(event.request)
      .then(networkResponse => {
        const responseClone = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseClone);
        });
        return networkResponse;
      })
      .catch(() => caches.match(event.request).then(cached => cached || caches.match('./index.html')))
  );
});
