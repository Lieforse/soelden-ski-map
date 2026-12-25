// Raise VERSION whenever you change the app files.
const VERSION = 'app-v13', KEEP = [VERSION];
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'data.js', 'router.js', 'guide.js', 'status.js', 'weather.js', 'times.js', 'tour.js', 'terrain-0.jpg', 'terrain-1.jpg', 'terrain-2.jpg', 'terrain-3.jpg', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// GitHub's servers keep old files for up to 10 minutes. Asking with the version in the address gets the new ones, so old and new are never mixed.
const keep = async (c, u) => { const r = await fetch(`${u}?${VERSION}`, {cache: 'reload'}); if (!r.ok) throw new Error(u); await c.put(u, r); };
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => Promise.all(SHELL.map(u => keep(c, u)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('app-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(c => r.mode === 'navigate' ? c.match('index.html') : c.match(r, {ignoreSearch: true})).then(hit => hit || fetch(r)));
  }
});
