// Offline copy of the app. Run node scripts/stamp-sw.mjs after changing anything in docs/
const VERSION = 'app-295e3186ccf59043', KEEP = [VERSION];
// Written by scripts/stamp-sw.mjs. A new file needs a line here first, with any value.
const FILES = {
  "index.html": "62d0b90430cdd020",
  "style.css": "1913b5f750fe00e3",
  "app.js": "0fe0e348ba3cc9b2",
  "i18n.js": "61581d52ec030d7c",
  "resorts.js": "c4d8eb58eda3b060",
  "router.js": "ab54697461741fe0",
  "guide.js": "dc63a8c881780eff",
  "status.js": "5aafbe32d3b87991",
  "weather.js": "705c3ff178410e62",
  "times.js": "5d033f39db65c30c",
  "tour.js": "4e46a7da986424fa",
  "soelden/data.js": "e7aa6fd566ebc0af",
  "soelden/resort.js": "530d5f6b12c5a602",
  "soelden/terrain-0.jpg": "d8bb6f77ecafddf0",
  "soelden/terrain-1.jpg": "d3834f04328a9808",
  "soelden/terrain-2.jpg": "288ef4c81676dd8c",
  "soelden/terrain-3.jpg": "e6e6a8155000979e",
  "gurgl/data.js": "5940c5d0c8e840df",
  "gurgl/resort.js": "b0d0a5d1fd71ebd4",
  "gurgl/terrain-0.jpg": "9724a524229f2d7c",
  "gurgl/terrain-1.jpg": "58db1b2410bea3f7",
  "gurgl/terrain-2.jpg": "9bef410e8d0680d1",
  "gurgl/terrain-3.jpg": "8a41650078fec37b",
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
