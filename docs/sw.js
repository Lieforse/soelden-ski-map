// Offline copy of the app. Run node scripts/stamp-sw.mjs after changing anything in docs/
const VERSION = 'app-4d88a83f386a666f', KEEP = [VERSION];
// Written by scripts/stamp-sw.mjs. A new file needs a line here first, with any value.
const FILES = {
  "index.html": "ee3579c70f3c132a",
  "style.css": "ac665f32c0ea88d1",
  "app.js": "eb6ff1339c8244f1",
  "i18n.js": "6ff010a2e760b60b",
  "resorts.js": "2b7fbd3c3195fd94",
  "router.js": "1f9dfd48847e3868",
  "guide.js": "dc63a8c881780eff",
  "status.js": "5aafbe32d3b87991",
  "weather.js": "705c3ff178410e62",
  "times.js": "31d9d3df28a8a29c",
  "tour.js": "4e46a7da986424fa",
  "soelden/data.js": "df183232e6bdbbd9",
  "soelden/resort.js": "065497e2275389a1",
  "soelden/terrain-0.jpg": "d8bb6f77ecafddf0",
  "soelden/terrain-1.jpg": "d3834f04328a9808",
  "soelden/terrain-2.jpg": "288ef4c81676dd8c",
  "soelden/terrain-3.jpg": "e6e6a8155000979e",
  "gurgl/data.js": "48140b77fedc6dfd",
  "gurgl/resort.js": "986ebea59a2aa86e",
  "gurgl/terrain-0.jpg": "9724a524229f2d7c",
  "gurgl/terrain-1.jpg": "d21e051b8a007b6e",
  "gurgl/terrain-2.jpg": "9bef410e8d0680d1",
  "gurgl/terrain-3.jpg": "88225e20cf68833e",
  "stubai/data.js": "a0ac049b2742745f",
  "stubai/resort.js": "2a37df73df808b66",
  "stubai/terrain-0.jpg": "3ca5274f20ab0410",
  "stubai/terrain-1.jpg": "dbc8f1da7c68b9ea",
  "stubai/terrain-2.jpg": "45b2fee752953029",
  "stubai/terrain-3.jpg": "fe7dc55a1c848fe9",
  "manifest.webmanifest": "098a2697255692f6",
  "icon-180.png": "6c63d96b83137841",
  "icon-192.png": "c53b538a40b16c09",
  "icon-512.png": "1eac0a3a030b06be"
};
// ---
// GitHub's servers can hand out old files for 10 minutes after an update. So each file must match its fingerprint.
// If one does not, nothing is saved, the working copy stays, and the browser tries again on a later visit.
// A file that has not changed is taken from the copy already on the phone, so an update does not load every map again.
const print = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())).slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
async function keep(c, f) {
  let r = await caches.match(f);
  if (!r || await print(r) !== FILES[f]) {
    r = await fetch(f, {cache: 'reload'}); if (!r.ok) throw new Error(f);
    if (await print(r) !== FILES[f]) throw new Error('Not the new version yet: ' + f);
  }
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
