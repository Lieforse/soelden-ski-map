// Hotels, guest houses and apartments from OpenStreetMap -> data-src/<resort>/stays.txt.   node scripts/fetch-stays.mjs soelden
import {readFileSync, writeFileSync} from 'node:fs';
import {resort, src, grid} from './resorts.mjs';
const MIRRORS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const QUERY = `[out:json][timeout:40];nwr["tourism"~"^(hotel|guest_house|apartment|chalet|hostel|motel|camp_site)$"]["name"](${resort.stays});out center tags;`;
let osm; for (const u of MIRRORS) try { const r = await fetch(u, {method: 'POST', body: new URLSearchParams({data: QUERY}), headers: {'User-Agent': 'ski-map-data-refresh'}}); osm = await r.json(); if (osm.elements.length) break; } catch (e) { console.warn(u, e.message); }
if (!osm?.elements?.length) throw new Error('No Overpass server answered');
const clean = s => (s || '').replace(/[|\n]/g, ' ').trim();
const places = readFileSync(src('places.txt'), 'utf8').trim().split('\n').map(l => l.split('|')).filter(p => p[0] !== 'P').map(p => [p[1], ...p[2].split(',').map(Number)]);
const rows = osm.elements.map(e => {
  const t = e.tags, c = e.center || e, [x, y] = grid(c.lon, c.lat), name = clean(t.name);
  if (places.some(p => p[0] === name && Math.hypot(p[1] - x, p[2] - y) < 60)) return null;            // already on the map as a hut or restaurant
  const other = [...new Set([t.alt_name, t.old_name, t['addr:housename']].map(clean).filter(o => o && o !== name))].join(', ');
  return [name, `${x},${y}`, t.tourism, clean([t['addr:street'] || t['addr:place'], t['addr:housenumber']].filter(Boolean).join(' ')), other].join('|');
}).filter(Boolean).sort((a, b) => a.localeCompare(b, 'de'));
writeFileSync(src('stays.txt'), rows.join('\n') + '\n'); console.log(rows.length, 'places to stay, map data from', osm.osm3s?.timestamp_osm_base);
