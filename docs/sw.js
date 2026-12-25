// Offline copy of the app. Run node scripts/stamp-sw.mjs after changing anything in docs/
const VERSION = 'app-103e50bcf5670e2c', KEEP = [VERSION];
// Written by scripts/stamp-sw.mjs. A new file needs a line here first, with any value.
const FILES = {
  "index.html": "5a919dcf401b3876",
  "style.css": "26ebae5f5b9a235c",
  "app.js": "8a1c208c6ddf81ad",
  "i18n.js": "ee1f8aa9aa99f89c",
  "data.js": "8a36af51d641356f",
  "router.js": "ab54697461741fe0",
  "guide.js": "047e44fd4ff27ada",
  "status.js": "6dbd59cc5dfa7a1d",
  "weather.js": "e8d2792e81708d9e",
  "times.js": "e2dd9edc361e0732",
  "tour.js": "29c6c3959dc1eb27",
  "terrain-0.jpg": "d8bb6f77ecafddf0",
  "terrain-1.jpg": "d3834f04328a9808",
  "terrain-2.jpg": "288ef4c81676dd8c",
  "terrain-3.jpg": "e6e6a8155000979e",
  "manifest.webmanifest": "098a2697255692f6",
  "icon-180.png": "6c63d96b83137841",
  "icon-192.png": "c53b538a40b16c09",
  "icon-512.png": "1eac0a3a030b06be"
};
// ---
// GitHub's servers can hand out old files for 10 minutes after an update. So each file must match its fingerprint.
// If one does not, nothing is saved, the working copy stays, and the browser tries again on a later visit.
async function keep(c, f) {
  const r = await fetch(f, {cache: 'reload'}); if (!r.ok) throw new Error(f);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer()));
  if ([...h.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('') !== FILES[f]) throw new Error('Not the new version yet: ' + f);
  return () => c.put(f, r);
}
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(async c => { for (const put of await Promise.all(Object.keys(FILES).map(f => keep(c, f)))) await put(); await self.skipWaiting(); })));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('app-') && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.origin === location.origin) {
    e.respondWith(caches.open(VERSION).then(c => r.mode === 'navigate' ? c.match('index.html') : c.match(r, {ignoreSearch: true})).then(hit => hit || fetch(r)));
  }
});
