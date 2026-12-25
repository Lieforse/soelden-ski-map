// Download fresh map data and measure it. Writes data-src/new/, never overwrites the data in use.
//   node scripts/fetch-data.mjs      then compare data-src/new with data-src before copying anything over
// Port of code that was run in a browser on 25 Dec 2026. This Node version has only been run on made-up data.
import {mkdirSync, writeFileSync} from 'node:fs';
const BOX = '(46.905,10.875,47.0,11.03)', KX = 76000, KY = 111200;
const MIRRORS = ['https://overpass.openstreetmap.fr/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const FOOD = '"amenity"~"^(restaurant|cafe|bar|pub|fast_food|toilets)$"';
const QUERY = `[out:json][timeout:60];(way["piste:type"="downhill"]${BOX};way["aerialway"~"^(gondola|cable_car|mixed_lift|chair_lift|drag_lift|t-bar|j-bar|platter|rope_tow|magic_carpet)$"]${BOX};way["railway"="funicular"]${BOX};);out geom;(node[${FOOD}]${BOX};way[${FOOD}]${BOX};node["tourism"="alpine_hut"]${BOX};way["tourism"="alpine_hut"]${BOX};);out center;node["natural"="peak"]["name"]${BOX};out;`;
// Official ski routes: not groomed, whatever colour OSM gives them
const ROUTES = new Set(['60', '61', '62', '63', '64', '65', '70', '71', '72', '73', '80', '81', 'Gaislachalm']);
const COLOUR = {novice: 'b', easy: 'b', intermediate: 'r', advanced: 'k', expert: 'k', freeride: 's', extreme: 's'};
const TOUR = 411503401;                       // the 10 km Ötztal freeride tour, not part of the resort

const G = {w: 10.900, e: 11.034, s: 46.908, n: 46.990, W: 2040, H: 1824};
export function readTiff(ab) {                // uncompressed 32-bit float GeoTIFF, tiled or in strips
  const v = new DataView(ab), dir = v.getUint32(4, true), n = v.getUint16(dir, true), size = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 11: 4, 12: 8}, t = {};
  for (let i = 0; i < n; i++) {
    const o = dir + 2 + i * 12, tag = v.getUint16(o, true), ty = v.getUint16(o + 2, true), c = v.getUint32(o + 4, true), sz = size[ty] || 1, p = c * sz > 4 ? v.getUint32(o + 8, true) : o + 8;
    t[tag] = Array.from({length: Math.min(c, 20000)}, (_, k) => ty === 3 ? v.getUint16(p + k * sz, true) : ty === 4 ? v.getUint32(p + k * sz, true) : ty === 12 ? v.getFloat64(p + k * sz, true) : v.getUint8(p + k * sz));
  }
  if (t[259][0] !== 1 || t[258][0] !== 32) throw new Error('Unexpected GeoTIFF format');
  const W = t[256][0], H = t[257][0], Z = new Float32Array(W * H);
  if (t[322]) { const tw = t[322][0], tl = t[323][0], across = Math.ceil(W / tw); t[324].forEach((o, i) => { for (let y = 0; y < tl; y++) for (let x = 0; x < tw; x++) { const X = (i % across) * tw + x, Y = Math.floor(i / across) * tl + y; if (X < W && Y < H) Z[Y * W + X] = v.getFloat32(o + (y * tw + x) * 4, true); } }); }
  else { const r = t[278][0]; t[273].forEach((o, i) => { for (let y = 0; y < r && i * r + y < H; y++) for (let x = 0; x < W; x++) Z[(i * r + y) * W + x] = v.getFloat32(o + (y * W + x) * 4, true); }); }
  return Z;
}
const sampler = Z => (la, lo) => {
  const x = (lo - G.w) / (G.e - G.w) * G.W - .5, y = (G.n - la) / (G.n - G.s) * G.H - .5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, z = (p, q) => Z[q * G.W + p];
  return (z(i, j) * (1 - a) + z(i + 1, j) * a) * (1 - b) + (z(i, j + 1) * (1 - a) + z(i + 1, j + 1) * a) * b;
};
const grid = p => [Math.round((p.lon - 10.875) * 5e4), Math.round((p.lat - 46.905) * 5e4)];
const NUM = /^\d+[a-z]?(\s*\/\s*\d+[a-z]?)*$/i;
const label = t => { for (const v of [t.name, t.ref, t['piste:ref'], t['piste:name']]) if (v && NUM.test(v)) return v.replace(/\s/g, ''); return (t.name || t['piste:name'] || t.ref || '').replace('Skiroute ', ''); };

export function processOsm(json, zat) {
  const E = json.elements, isLift = t => !!t.aerialway || t.railway === 'funicular';
  // West of 10.905 E is the Pitztal glacier: other resort, clashing run numbers
  const ways = E.filter(e => e.geometry && e.tags.area !== 'yes' && e.id !== TOUR && e.geometry[0].lon > 10.905 && e.geometry[0].lon < 11.03);
  const use = {}; for (const e of ways) for (const n of new Set(e.nodes)) use[n] = (use[n] || 0) + 1;
  const rows = [], groups = {}, warn = []; let funicular = false;
  for (const e of ways) {
    const t = e.tags, g = e.geometry;
    if (isLift(t)) {
      if (t.railway) { if (funicular) continue; funicular = true; }       // two parallel tracks
      rows.push(['L', t.ref || '', t.name || '', t.aerialway || 'funicular', t['aerialway:occupancy'] || '', Math.round((parseFloat(t['aerialway:duration']) || 0) * 10) / 10 || '', t.oneway === 'no' || t.railway ? '~' : '', [g[0], g[g.length - 1]].map(p => [...grid(p), Math.round(zat(p.lat, p.lon))].join(',')).join(' ')].join('|'));
      continue;
    }
    const l = label(t), k = ROUTES.has(l) ? 's' : COLOUR[t['piste:difficulty']] || 'u', tunnel = !!t.tunnel || /tunnel/i.test((t.name || '') + (t['piste:name'] || ''));
    const P = [];                             // a point about every 10 m; junctions are never dropped
    g.forEach((p, i) => {
      if (i) { const q = g[i - 1], n = Math.max(1, Math.round(Math.hypot((p.lon - q.lon) * KX, (p.lat - q.lat) * KY) / 10)); for (let j = 1; j < n; j++) P.push({lon: q.lon + (p.lon - q.lon) * j / n, lat: q.lat + (p.lat - q.lat) * j / n}); }
      P.push({lon: p.lon, lat: p.lat, keep: i === 0 || i === g.length - 1 || use[e.nodes[i]] > 1});
    });
    let c = 0; P.forEach((p, i) => { if (i) c += Math.hypot((p.lon - P[i - 1].lon) * KX, (p.lat - P[i - 1].lat) * KY); p.c = c; p.z = zat(p.lat, p.lon); });
    if (tunnel) { const a = P[0].z, b = P[P.length - 1].z; for (const p of P) p.z = a + (b - a) * p.c / c; }
    const sm = P.map((p, i) => { let s = 0, n = 0; for (let j = i; j >= 0 && p.c - P[j].c <= 15; j--) { s += P[j].z; n++; } for (let j = i + 1; j < P.length && P[j].c - p.c <= 15; j++) { s += P[j].z; n++; } return s / n; });
    P.forEach((p, i) => { if (!p.keep) p.z = sm[i]; });
    const drop = P[0].z - P[P.length - 1].z;
    if (drop < -4) warn.push(`way ${e.id} (${l || 'no number'}) climbs ${Math.round(-drop)} m in its drawn direction`);
    const G1 = groups[k + l] ||= {k, l, len: 0, h: [0, 0, 0, 0, 0], m: 0, hi: 0, lo: 9999}; G1.len += c;
    const zz = x => { let i = 1; while (i < P.length - 1 && P[i].c < x) i++; const a = P[i - 1], b = P[i]; return sm[i - 1] + (sm[i] - sm[i - 1]) * ((x - a.c) / ((b.c - a.c) || 1)); };
    for (let x = 0; x < c; x += 10) { const a = Math.max(0, x - 15), b = Math.min(c, x + 15); if (b - a < 8) continue; const s = (zz(a) - zz(b)) / (b - a) * 100; G1.h[s < 10 ? 0 : s < 20 ? 1 : s < 30 ? 2 : s < 45 ? 3 : 4] += 10; }
    for (let x = 0; x + 100 <= c; x += 10) G1.m = Math.max(G1.m, Math.abs(zz(x) - zz(x + 100)));
    for (const p of P) { G1.hi = Math.max(G1.hi, p.z); G1.lo = Math.min(G1.lo, p.z); }
    const thin = (i, j, out) => {             // 3.5 m sideways, 5 m in height
      let m = 0, q = -1; const a = P[i], b = P[j], ax = a.lon * KX, ay = a.lat * KY, dx = b.lon * KX - ax, dy = b.lat * KY - ay;
      for (let n = i + 1; n < j; n++) { const x = P[n].lon * KX - ax, y = P[n].lat * KY - ay, f = Math.max(0, Math.min(1, (x * dx + y * dy) / (dx * dx + dy * dy || 1))), d = Math.max(Math.hypot(x - f * dx, y - f * dy), Math.abs(P[n].z - (a.z + (b.z - a.z) * f)) * .7); if (d > m) { m = d; q = n; } }
      if (m > 3.5) { thin(i, q, out); thin(q, j, out); } else out.push(j);
    };
    const keep = [0]; let last = 0; P.forEach((p, i) => { if (i && p.keep) { thin(last, i, keep); last = i; } });
    let prev = [0, 0, 0];
    rows.push([k, l, t.oneway === 'no' || t['piste:oneway'] === 'no' ? '~' : '', keep.map(i => { const v = [...grid(P[i]), Math.round(P[i].z)], r = v.map((n, j) => n - prev[j]).join(','); prev = v; return r; }).join(' ')].join('|'));
  }
  const places = E.filter(e => !e.geometry && !isLift(e.tags || {})).map(e => {
    const t = e.tags, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null) return null;
    const p = grid({lat: la, lon: lo}); if (p[0] < (t.natural ? 1300 : 1500)) return null;
    return t.natural ? `P|${t.name} ${t.ele ? Math.round(parseFloat(t.ele)) : ''}|${p}` : t.amenity === 'toilets' ? `W|${t.name || ''}|${p}` : t.name ? `${t.tourism === 'alpine_hut' ? 'H' : 'F'}|${t.name}|${p}` : null;
  }).filter(Boolean);
  const stats = Object.values(groups).filter(g => g.l && g.k !== 'u').map(g => [g.k, g.l, Math.round(g.len), Math.round(g.hi), Math.round(g.lo), Math.round(g.m), g.h.join(',')].join('|'));
  return {rows, places, stats, warn};
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let osm; for (const m of MIRRORS) try { const r = await fetch(m + '?data=' + encodeURIComponent(QUERY), {headers: {'user-agent': 'soelden-ski-map data refresh'}}); osm = await r.json(); if (osm.elements?.length) break; } catch (e) { console.warn(m, e.message); }
  if (!osm?.elements?.length) throw new Error('No Overpass server answered');
  const r = await fetch(`https://gis.tirol.gv.at/arcgis/services/Service_Public/terrain/MapServer/WCSServer?SERVICE=WCS&VERSION=1.0.0&REQUEST=GetCoverage&COVERAGE=1&CRS=EPSG:4326&BBOX=${G.w},${G.s},${G.e},${G.n}&WIDTH=${G.W}&HEIGHT=${G.H}&FORMAT=GeoTIFF&INTERPOLATION=bilinear`);
  const out = processOsm(osm, sampler(readTiff(await r.arrayBuffer()))), dir = new URL('../data-src/new/', import.meta.url);
  mkdirSync(dir, {recursive: true}); for (const k of ['rows', 'places', 'stats']) writeFileSync(new URL(k + '.txt', dir), out[k].join('\n') + '\n');
  console.log(`${out.rows.length} runs and lifts, ${out.places.length} places. In use now: 235 and 131.`); out.warn.forEach(w => console.warn('check:', w));
}
