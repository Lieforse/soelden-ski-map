'use strict';
// One separate map per resort: run numbers repeat between resorts, and no lift connects them. This file picks the resort and loads its data.
// A new resort: a line here, a folder with data.js, resort.js and the relief (see scripts/resorts.mjs), its texts in index.html (data-only), and its files in sw.js.
const RESORTS = {
  soelden: {name: 'Sölden', title: 'Sölden ski map', map: 'Ski map of Sölden and Hochsölden', words: 'solden hochsolden', box: {s: 46.905, w: 10.875, n: 46.997, e: 11.029}},
  gurgl: {name: 'Gurgl', title: 'Gurgl ski map', map: 'Ski map of Obergurgl and Hochgurgl', words: 'obergurgl hochgurgl', box: {s: 46.838, w: 10.985, n: 46.920, e: 11.105}}
};
const inResort = (k, lat, lon) => { const b = RESORTS[k].box; return lat > b.s && lat < b.n && lon > b.w && lon < b.e; };
const keepPlace = k => { try { localStorage.setItem('soelden.place', JSON.stringify(k)); } catch { /* private mode */ } };
// The resort in the link (a shared position, or #gurgl), else the one opened last, else Sölden
const linked = now => { const h = location.hash, at = h.match(/^#at=([\d.]+),([\d.]+),/); return at ? [now, ...Object.keys(RESORTS)].find(k => inResort(k, +at[1], +at[2])) : RESORTS[h.slice(1)] && h.slice(1); };
const PLACE = (() => {
  let last; try { last = JSON.parse(localStorage.getItem('soelden.place')); } catch { /* private mode */ }
  if (!RESORTS[last]) last = 'soelden';
  const k = linked(last); if (k && k !== last) keepPlace(k);
  return k || last;
})();
document.title = RESORTS[PLACE].title; document.getElementById('map').setAttribute('aria-label', RESORTS[PLACE].map);
for (const e of document.querySelectorAll('[data-only]')) if (e.dataset.only !== PLACE) e.remove();   // texts for the other resorts
for (const f of ['data', 'resort']) document.write(`<script src="${PLACE}/${f}.js"><\/script>`);
