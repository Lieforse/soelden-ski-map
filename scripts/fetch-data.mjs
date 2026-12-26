// Download fresh map data and measure it. Writes data-src/new/, never overwrites the data in use.
//   node scripts/fetch-data.mjs soelden      then compare data-src/soelden/new with data-src/soelden before copying anything over
// Port of code that was run in a browser on 25 Dec 2026. On 26 Dec 2026 it gave the same 235 rows for Sölden.
import {mkdirSync, writeFileSync} from 'node:fs';
import {id, resort, src, grid as cell} from './resorts.mjs';
const BOX = `(${resort.box})`, KX = 76000, KY = 111200;
const MIRRORS = ['https://overpass.openstreetmap.fr/api/interpreter', 'https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const FOOD = '"amenity"~"^(restaurant|cafe|bar|pub|fast_food|toilets)$"';
const QUERY = `[out:json][timeout:60];(way["piste:type"="downhill"]${BOX};way["aerialway"~"^(gondola|cable_car|mixed_lift|chair_lift|drag_lift|t-bar|j-bar|platter|rope_tow|magic_carpet)$"]${BOX};way["railway"="funicular"]${BOX};);out geom;(node[${FOOD}]${BOX};way[${FOOD}]${BOX};node["tourism"="alpine_hut"]${BOX};way["tourism"="alpine_hut"]${BOX};);out center;node["natural"="peak"]["name"]${BOX};out;`;
const ROUTES = new Set(resort.routes);
const COLOUR = {novice: 'b', easy: 'b', intermediate: 'r', advanced: 'k', expert: 'k', freeride: 's', extreme: 's'};
const G = resort.heights;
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
const grid = p => cell(p.lon, p.lat);
const NUM = /^\d+[a-z]?(\s*\/\s*\d+[a-z]?)*$/i;
const label = (t, id) => { const own = resort.label?.(t, id); if (own != null) return own; for (const v of [t.name, t.ref, t['piste:ref'], t['piste:name']]) if (v && NUM.test(v)) return v.replace(/\s/g, ''); const m = (t.name || t['piste:name'] || '').match(/^(?:Skiroute )?(\d+[a-z]?) /); if (m) return m[1]; return (t.name || t['piste:name'] || t.ref || '').replace('Skiroute ', ''); };

// Where a numbered run goes on along a short piece of another run, the map has that piece under the other number only. Then the run
// broke in two when the other one closed (run 24 on 22b in Gurgl). So such a piece, up to 120 m (our own limit), is added to the run too.
function sharedPieces(ways, name) {
  const from = {}, out = []; for (const e of ways) e.nodes.slice(0, -1).forEach((n, i) => (from[n] ||= []).push({e, i}));
  // Two runs that start together: the first metres have the number of one of them only
  for (const e of ways) if (name(e) && !ways.some(o => o !== e && (o.nodes.at(-1) === e.nodes[0] || name(o) === name(e) && o.nodes.includes(e.nodes[0])))) for (const {e: o, i} of from[e.nodes[0]]) {
    const g = o.geometry.slice(0, i + 1), d = g.reduce((s, p, j) => j ? s + Math.hypot((p.lon - g[j - 1].lon) * KX, (p.lat - g[j - 1].lat) * KY) : 0, 0);
    if (i && name(o) && d <= 60) { out.push({...e, shared: true, nodes: o.nodes.slice(0, i + 1), geometry: g}); console.log(label(e.tags, e.id), 'starts with', Math.round(d), 'm of another run'); break; }
  }
  for (const e of ways) if (name(e)) {
    const same = n => from[n]?.some(s => name(s.e) === name(e)), end = e.nodes.at(-1); if (same(end) || out.some(o => o.nodes[0] === end && name(o) === name(e))) continue;
    const todo = [{d: 0, nodes: [end], geometry: [e.geometry.at(-1)]}], done = new Set();
    while (todo.length) {
      const p = todo.sort((a, b) => a.d - b.d).shift(), n = p.nodes.at(-1); if (done.has(n)) continue; done.add(n);
      if (p.d && same(n)) { out.push({...e, shared: true, nodes: p.nodes, geometry: p.geometry}); console.log(label(e.tags, e.id), 'shares', Math.round(p.d), 'm with another run'); break; }
      for (const {e: o, i} of from[n] || []) { const a = o.geometry[i], b = o.geometry[i + 1], d = p.d + Math.hypot((b.lon - a.lon) * KX, (b.lat - a.lat) * KY); if (d <= 120) todo.push({d, nodes: [...p.nodes, o.nodes[i + 1]], geometry: [...p.geometry, b]}); }
    }
  }
  return out;
}

export function processOsm(json, zat) {
  const E = json.elements, isLift = t => !!t.aerialway || t.railway === 'funicular';
  const ways = E.filter(e => e.geometry && e.tags.area !== 'yes' && !resort.skip.includes(e.id) && e.geometry[0].lon > resort.lon[0] && e.geometry[0].lon < resort.lon[1]);
  const use = {}; for (const e of ways) for (const n of new Set(e.nodes)) use[n] = (use[n] || 0) + 1;
  const kindOf = (t, l) => ROUTES.has(l) || resort.route?.(t) ? 's' : resort.colours?.[l] || COLOUR[t['piste:difficulty']] || 'u', rows = [], groups = {}, warn = []; let funicular = false;
  ways.push(...sharedPieces(ways.filter(e => !isLift(e.tags)), e => { const l = label(e.tags, e.id); return l && kindOf(e.tags, l) + l; }));      // last: lifts are known by their row number, also on phones
  for (const e of ways) {
    const t = e.tags, g = e.geometry;
    if (isLift(t)) {
      if (t.railway) { if (funicular) continue; funicular = true; }       // two parallel tracks
      const name = resort.lifts[e.id] || t.name || '';
      rows.push(['L', t.ref || '', name, t.aerialway || 'funicular', t['aerialway:occupancy'] || '', resort.minutes[name] || Math.round((parseFloat(t['aerialway:duration']) || 0) * 10) / 10 || '', t.oneway === 'no' || t.railway || resort.down?.includes(name) ? '~' : '', [g[0], g[resort.until?.[e.id] ? e.nodes.indexOf(resort.until[e.id]) : g.length - 1]].map(p => [...grid(p), Math.round(zat(p.lat, p.lon))].join(',')).join(' ')].join('|'));
      continue;
    }
    const l = label(t, e.id), k = kindOf(t, l), tunnel = !!t.tunnel || /tunnel/i.test((t.name || '') + (t['piste:name'] || ''));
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
    rows.push([k, l, t.oneway === 'no' || t['piste:oneway'] === 'no' ? '~' : e.shared ? '+' : '', keep.map(i => { const v = [...grid(P[i]), Math.round(P[i].z)], r = v.map((n, j) => n - prev[j]).join(','); prev = v; return r; }).join(' ')].join('|'));
  }
  const places = E.filter(e => !e.geometry && !isLift(e.tags || {})).map(e => {
    const t = e.tags, la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon; if (la == null) return null;
    const p = grid({lat: la, lon: lo}); if (id === 'soelden' && p[0] < (t.natural ? 1300 : 1500)) return null;
    return t.natural ? `P|${t.name} ${t.ele ? Math.round(parseFloat(t.ele)) : ''}|${p}` : t.amenity === 'toilets' ? `W|${t.name || ''}|${p}` : t.name ? `${t.tourism === 'alpine_hut' ? 'H' : 'F'}|${t.name}|${p}` : null;
  }).filter(Boolean);
  const stats = Object.values(groups).filter(g => g.l && g.k !== 'u').map(g => [g.k, g.l, Math.round(g.len), Math.round(g.hi), Math.round(g.lo), Math.round(g.m), g.h.join(',')].join('|'));
  return {rows, places, stats, warn};
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  let osm; for (const m of MIRRORS) try { const r = await fetch(m + '?data=' + encodeURIComponent(QUERY), {headers: {'user-agent': 'ski-map-data-refresh'}}); osm = await r.json(); if (osm.elements?.length) break; } catch (e) { console.warn(m, e.message); }
  if (!osm?.elements?.length) throw new Error('No Overpass server answered');
  const r = await fetch(`https://gis.tirol.gv.at/arcgis/services/Service_Public/terrain/MapServer/WCSServer?SERVICE=WCS&VERSION=1.0.0&REQUEST=GetCoverage&COVERAGE=1&CRS=EPSG:4326&BBOX=${G.w},${G.s},${G.e},${G.n}&WIDTH=${G.W}&HEIGHT=${G.H}&FORMAT=GeoTIFF&INTERPOLATION=bilinear`);
  const out = processOsm(osm, sampler(readTiff(await r.arrayBuffer()))), dir = src('new/');
  mkdirSync(dir, {recursive: true}); for (const k of ['rows', 'places', 'stats']) writeFileSync(new URL(k + '.txt', dir), out[k].join('\n') + '\n');
  console.log(`${out.rows.length} runs and lifts, ${out.places.length} places`); out.warn.forEach(w => console.warn('check:', w));
}
