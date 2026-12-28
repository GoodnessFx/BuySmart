const CACHE = 'buysmart-shell-v1';
const APP_SHELL = ['/', '/manifest.json', '/brand/icon-192.png', '/brand/icon-512.png', '/brand/icon-maskable-512.png'];
self.addEventListener('install', (event) => { event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (event) => { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', (event) => { if (event.request.method !== 'GET' || event.request.url.includes('/api/') || event.request.url.includes('script.google.com')) return; event.respondWith(fetch(event.request).then((response) => { const copy = response.clone(); caches.open(CACHE).then((cache) => cache.put(event.request, copy)); return response; }).catch(() => caches.match(event.request).then((response) => response || caches.match('/')))); });
