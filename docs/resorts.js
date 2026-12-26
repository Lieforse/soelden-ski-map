'use strict';
// One separate map per resort: run numbers repeat between resorts, and no lift connects them. This file picks the resort and loads its data.
// A new resort: a line here, a folder with data.js, resort.js and the relief (see scripts/resorts.mjs), and its files in sw.js. Texts in index.html are the same for all: {name} and the like are filled in by i18n.js.
const RESORTS = {
  soelden: {name: 'Sölden', words: 'solden hochsolden', box: {s: 46.905, w: 10.905, n: 46.997, e: 11.029}},
  gurgl: {name: 'Gurgl', words: 'obergurgl hochgurgl', box: {s: 46.838, w: 10.985, n: 46.920, e: 11.105}},
  stubai: {name: 'Stubai Glacier', words: 'stubaier gletscher stubaital neustift mutterberg eisgrat gamsgarten', box: {s: 46.945, w: 11.085, n: 47.020, e: 11.175}},
  pitztal: {name: 'Pitztal Glacier', words: 'pitztaler gletscher rifflsee mandarfen mittelberg st leonhard wildspitze', box: {s: 46.905, w: 10.830, n: 46.985, e: 10.905}},
  hochoetz: {name: 'Hochoetz', words: 'hochotz oetz otz ochsengarten acherkogel wetterkreuz balbach', box: {s: 47.190, w: 10.880, n: 47.240, e: 10.965}},
  kuehtai: {name: 'Kühtai', words: 'kuhtai kuehtai hochalter kaiserbahn dreiseen gaiskogel', box: {s: 47.195, w: 11.000, n: 47.240, e: 11.050}}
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
document.title = RESORTS[PLACE].name + ' ski map'; document.getElementById('map').setAttribute('aria-label', document.title);
for (const e of document.querySelectorAll('[data-only]')) if (e.dataset.only !== PLACE) e.remove();   // texts for one resort only
for (const f of ['data', 'resort']) document.write(`<script src="${PLACE}/${f}.js"><\/script>`);
