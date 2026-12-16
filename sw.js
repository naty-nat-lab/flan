// Flan offline cache. Bump VERSION when you upload a new index.html.
const VERSION = 'flan-v56';
const FILES = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './fonts/fredoka.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // screenshot reader loads from the internet
  // Cache under the address without its ?query (Shortcut links carry amounts and notes), and only good responses.
  const key = url.origin + url.pathname;
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(key, copy)); }
    return r;
  }).catch(() => caches.match(key).then((m) => m || caches.match('./index.html'))));
});
