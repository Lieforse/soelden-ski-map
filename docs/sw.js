// Offline copy of the app. Run node scripts/stamp-sw.mjs after changing anything in docs/
const VERSION = 'app-1f70c834b015b909', KEEP = [VERSION];
// Written by scripts/stamp-sw.mjs. A new file needs a line here first, with any value.
const FILES = {
  "index.html": "ee3579c70f3c132a",
  "style.css": "28a4b392d2f722a6",
  "app.js": "eb6ff1339c8244f1",
  "i18n.js": "6ff010a2e760b60b",
  "resorts.js": "6436cc00a23c604c",
  "router.js": "2caa2a2e6a5310b2",
  "guide.js": "dc63a8c881780eff",
  "status.js": "6fb50269510b9c31",
  "weather.js": "705c3ff178410e62",
  "times.js": "31d9d3df28a8a29c",
  "tour.js": "4e46a7da986424fa",
  "soelden/data.js": "ede2c2230e2c84e9",
  "soelden/resort.js": "065497e2275389a1",
  "soelden/terrain-0.jpg": "d8bb6f77ecafddf0",
  "soelden/terrain-1.jpg": "d3834f04328a9808",
  "soelden/terrain-2.jpg": "288ef4c81676dd8c",
  "soelden/terrain-3.jpg": "e6e6a8155000979e",
  "gurgl/data.js": "24c66ae70bffb5a4",
  "gurgl/resort.js": "986ebea59a2aa86e",
  "gurgl/terrain-0.jpg": "9724a524229f2d7c",
  "gurgl/terrain-1.jpg": "d21e051b8a007b6e",
  "gurgl/terrain-2.jpg": "9bef410e8d0680d1",
  "gurgl/terrain-3.jpg": "88225e20cf68833e",
  "stubai/data.js": "b9c648613a6ffb37",
  "stubai/resort.js": "2a37df73df808b66",
  "stubai/terrain-0.jpg": "3ca5274f20ab0410",
  "stubai/terrain-1.jpg": "dbc8f1da7c68b9ea",
  "stubai/terrain-2.jpg": "45b2fee752953029",
  "stubai/terrain-3.jpg": "fe7dc55a1c848fe9",
  "pitztal/data.js": "188645b6364765b7",
  "pitztal/resort.js": "a0d969d9d40cf177",
  "pitztal/terrain-0.jpg": "db97b517a56fd2c6",
  "pitztal/terrain-1.jpg": "960b9e057732725d",
  "pitztal/terrain-2.jpg": "f6c92735cd3e9166",
  "pitztal/terrain-3.jpg": "fed0566b29a33667",
  "hochoetz/data.js": "c61331e1b21eabee",
  "hochoetz/resort.js": "c5867450db39e643",
  "hochoetz/terrain-0.jpg": "fff897511ed761c5",
  "hochoetz/terrain-1.jpg": "5d77000532741174",
  "hochoetz/terrain-2.jpg": "b54324dc405fd74f",
  "hochoetz/terrain-3.jpg": "8f342837efea99d2",
  "kuehtai/data.js": "92f7227540b16ae7",
  "kuehtai/resort.js": "7d2f9d98949f5d49",
  "kuehtai/terrain-0.jpg": "12d894afd20aa6bd",
  "kuehtai/terrain-1.jpg": "b81f06f76a69daa0",
  "kuehtai/terrain-2.jpg": "9525477cb8feb618",
  "kuehtai/terrain-3.jpg": "38f17a513790a28b",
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
