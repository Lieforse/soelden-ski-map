// Outlines of the two glaciers' ice and of the built-up parts of the villages, from OpenStreetMap -> data-src/areas.txt.   node scripts/fetch-areas.mjs
import {writeFileSync} from 'node:fs';
const MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const QUERY = '[out:json][timeout:40];(way["landuse"="residential"](46.93,10.97,46.996,11.028);nwr["natural"="glacier"]["name"~"^(Rettenbachferner|Tiefenbachferner|Seiter Ferner)$"](46.905,10.895,46.95,10.96););out geom;';
let osm; for (const u of MIRRORS) try { const r = await fetch(u, {method: 'POST', body: new URLSearchParams({data: QUERY}), headers: {'User-Agent': 'ski-map-data-refresh'}}); osm = await r.json(); if (osm.elements.length) break; } catch (e) { console.warn(u, e.message); }
if (!osm?.elements?.length) throw new Error('No Overpass server answered');
const off = (p, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return l ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l : Math.hypot(p[0] - a[0], p[1] - a[1]); };
const thin = p => { let k = 0, m = 0; for (let i = 1; i < p.length - 1; i++) { const d = off(p[i], p[0], p.at(-1)); if (d > m) { m = d; k = i; } } return m > 3 ? [...thin(p.slice(0, k + 1)).slice(0, -1), ...thin(p.slice(k))] : [p[0], p.at(-1)]; };   // 3 units: about 6 m
const same = (a, b) => a.lat === b.lat && a.lon === b.lon;
function rings(ways) {                                    // join the pieces of an outline end to end
  const left = ways.map(w => [...w]), out = [];
  while (left.length) {
    const r = left.shift();
    while (!same(r[0], r.at(-1))) {
      const i = left.findIndex(w => same(w[0], r.at(-1)) || same(w.at(-1), r.at(-1))); if (i < 0) throw new Error('Open outline');
      const w = left.splice(i, 1)[0]; r.push(...(same(w[0], r.at(-1)) ? w : w.reverse()).slice(1));
    }
    out.push(r);
  }
  return out;
}
const rows = osm.elements.map(e => {
  const rs = e.type === 'way' ? [e.geometry] : rings(e.members.filter(m => m.type === 'way').map(m => m.geometry));
  return [e.tags.natural ? 'ice' : 'village', e.tags.name || '', rs.map(r => thin(r.map(p => [Math.round((p.lon - 10.875) * 5e4), Math.round((p.lat - 46.905) * 5e4)])).map(p => p.join()).join(' ')).join(';')].join('|');
}).sort();
writeFileSync(new URL('../data-src/areas.txt', import.meta.url), rows.join('\n') + '\n'); console.log(rows.length, 'outlines, map data from', osm.osm3s?.timestamp_osm_base);
