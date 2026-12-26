'use strict';
// ---------- Config ----------
const HOSTED = document.documentElement.dataset.host === 'artifact';   // no GPS or offline storage there
const BBOX = RESORTS[PLACE].box, OTHERS = Object.keys(RESORTS).filter(k => k !== PLACE);
const START_POINTS = RESORT.from.map(([n, l]) => [T(n), l]);
// Relief: four images of 9784 x 7338 web mercator metres. Each is [west, south, east, north]
const RELIEF = [0, 1, 2, 3].map(i => { const w = RESORT.relief[0] + i % 2 * 9784, n = RESORT.relief[1] - (i >> 1) * 7338; return [w, n - 7338, w + 9784, n]; });
const COLOR = {b: '#0067c5', r: '#d5202a', k: '#15181b', s: '#d46200', u: '#5d6b74', L: '#6a2bb0', poi: '#0d7a55', stay: '#10202b', see: '#10202b', pass: '#10202b', wc: '#48606f'};
const LIFT = {gondola: 'Gondola', chair_lift: 'Chairlift', 't-bar': 'T-bar', platter: 'Button lift', rope_tow: 'Rope tow', magic_carpet: 'Moving carpet', funicular: 'Funicular'}; each(LIFT);
const OFF = '#8b989f', OFF_TEXT = '#66747d';              // closed
const BANDS = ['under 10%', '10–20%', '20–30%', '30–45%', 'over 45%'].map(b => T(b)), BAND_COLOR = ['#9ccbe8', '#4b9bd1', '#f0a63a', '#d5522a', '#3a1420'];
const FONT = '-apple-system,system-ui,Roboto,sans-serif';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const canvas = $('map'), screen2d = canvas.getContext('2d'), sceneCanvas = document.createElement('canvas');
let ctx = sceneCanvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)');
// What belongs to a resort (home, marks, status, tour) is kept under its name, the rest for the whole app
const SHARED = ['guided', 'credited', 'level', 'board', 'hidden'], keyOf = k => (SHARED.includes(k) ? 'soelden.' : PLACE + '.') + k;
const store = {get(k) { try { return JSON.parse(localStorage.getItem(keyOf(k))); } catch { return null; } }, set(k, v) { try { localStorage.setItem(keyOf(k), JSON.stringify(v)); } catch { /* private mode */ } }};

const ICONS = {lift: 'M4 6 20 3M12 4.5V9M7 9h10a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2zM5 14h14', food: 'M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 3v18M17 21V3c-2 1-3 4-3 8h3', hut: 'M3 12 12 4l9 8M6 10v10h12V10M10.5 20v-5h3v5', wc: 'M7 7.2V7M5 11h4l-1 9H6zM17 7.2V7M17 11l-3 6h6zM17 17v3', loc: 'M12 3 5 20l7-4 7 4z', tap: 'M12 5v14M5 12h14', walk: 'M5 12h13m-5-5 5 5-5 5'};
const ICON2D = Object.fromEntries(Object.entries(ICONS).map(([k, d]) => [k, new Path2D(d)]));
const icon = k => `<svg viewBox="0 0 24 24"><path d="${ICONS[k]}"/></svg>`;

// ---------- Projection. World units are pixels at zoom 16, relative to the map centre. ----------
const S16 = 256 * 2 ** 16;
const mercX = lon => (lon + 180) / 360;
const mercY = lat => { const r = lat * Math.PI / 180; return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2; };
const OX = mercX(RESORT.centre[1]), OY = mercY(RESORT.centre[0]);
const project = (lat, lon) => [(mercX(lon) - OX) * S16, (mercY(lat) - OY) * S16];
const M_PER_UNIT = 40075016.7 * Math.cos(RESORT.centre[0] * Math.PI / 180) / S16;
// Metres used by the router <-> world units
const toWorldXY = p => project(RESORT.grid[0] + p.y / GY / 5e4, RESORT.grid[1] + p.x / GX / 5e4);
const toMetres = (wx, wy) => { const lon = (wx / S16 + OX) * 360 - 180, lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (wy / S16 + OY)))) * 180 / Math.PI; return {x: (lon - RESORT.grid[1]) * 5e4 * GX, y: (lat - RESORT.grid[0]) * 5e4 * GY}; };

let W = 0, H = 0, dpr = 1, queued = false, sceneDirty = true;
const view = {x: 0, y: 0, z: 13, r: 0};   // r: how far the map is turned clockwise, 0 is north up
const scale = () => 2 ** (view.z - 16);
const turn = (x, y, r) => { const c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
const unturn = (x, y) => turn(x, y, -(cam?.r ?? view.r));   // a way on the screen as a way on the map, at the angle the map is turning to
const wrap = r => Math.atan2(Math.sin(r), Math.cos(r));
const toScreen = (x, y) => { const [a, b] = turn((x - view.x) * scale(), (y - view.y) * scale(), view.r); return [a + W / 2, b + H / 2]; };
const toWorld = (px, py) => { const [a, b] = turn((px - W / 2) / scale(), (py - H / 2) / scale(), -view.r); return [a + view.x, b + view.y]; };
const pan = (dx, dy) => { [view.x, view.y] = toWorld(W / 2 - dx, H / 2 - dy); };
const [LIM_W, LIM_N] = project(BBOX.n, BBOX.w), [LIM_E, LIM_S] = project(BBOX.s, BBOX.e);
// redraw(): something on the map changed. frame(): only the camera or the position dot moved.
function frame() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
function redraw() { sceneDirty = true; frame(); }
function clampView() {
  view.z = Math.min(18.5, Math.max(11.5, view.z));
  view.x = Math.min(LIM_E, Math.max(LIM_W, view.x)); view.y = Math.min(LIM_S, Math.max(LIM_N, view.y));
}
// ---------- Camera ----------
const clampTo = v => ({x: Math.min(LIM_E, Math.max(LIM_W, v.x)), y: Math.min(LIM_S, Math.max(LIM_N, v.y)), z: Math.min(18.5, Math.max(11.5, v.z))});
let cam = null;
const stopCam = () => { cam = null; };
function flyTo(to, ms) {
  const r = to.r ?? cam?.r ?? view.r;                    // a move does not stop the map from turning back
  to = clampTo({x: to.x ?? view.x, y: to.y ?? view.y, z: to.z ?? view.z});
  to.r = r; const from = {...view}, dr = wrap(r - from.r), px = Math.hypot(to.x - from.x, to.y - from.y) * 2 ** (Math.min(from.z, to.z) - 16);
  if (calm.matches || ms === 0) { Object.assign(view, to); cam = null; redraw(); return; }
  // Long trips lift up a little on the way
  const dip = Math.min(1.6, Math.max(0, Math.log2(px / Math.max(W, 1)) * .7));
  cam = {r, t0: performance.now(), ms: ms || Math.min(900, 380 + px * .25), step(k) {
    const e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e; view.z = from.z + (to.z - from.z) * e - dip * Math.sin(Math.PI * e); view.r = k < 1 ? from.r + dr * e : r;
  }};
  frame();
}
function zoomBy(px, py, dz) {
  const z0 = view.z, z1 = clampTo({...view, z: z0 + dz}).z; let last = z0;
  if (calm.matches) return zoomAt(px, py, z1 - z0);
  cam = {t0: performance.now(), ms: 260, step(k) { const z = z0 + (z1 - z0) * (1 - (1 - k) ** 3); zoomAt(px, py, z - last); last = z; }};
  frame();
}
function glide(vx, vy) {                                 // keep moving after a flick
  if (calm.matches || Math.hypot(vx, vy) < .12) return frame();
  let last = 0; const T = 1100, tau = 300;
  cam = {t0: performance.now(), ms: T, step(k) { const d = tau * (1 - Math.exp(-k * T / tau)), m = d - last; last = d; pan(vx * m, vy * m); clampView(); }};
  frame();
}
function goTo(lat, lon, z, ms) { const [x, y] = project(lat, lon); flyTo({x, y, z}, ms); }
// Desktop: panels are a column on the left (style.css has the same query), so the map is framed beside them, not above
const WIDE = matchMedia('(min-width:900px) and (min-height:600px)'), COLUMN = 444;
function fit(pts, bottom = 120, top = 130) {
  const side = WIDE.matches && sheets.some(s => s.height) ? COLUMN : 0;
  if (WIDE.matches) { bottom = 20; top = side ? 20 : 120; }
  pts = pts.map(p => turn(p[0], p[1], cam?.r ?? view.r));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys), h = Math.max(140, H - top - bottom - 30);
  const z = Math.min(16.5, 16 + Math.log2(Math.min((W - side - 70) / (b - a || 1), h / (d - c || 1))));
  const [x, y] = unturn((a + b) / 2 - side / 2 / 2 ** (z - 16), (c + d) / 2 + (bottom - top) / 2 / 2 ** (z - 16));
  flyTo({x, y, z});
}

// ---------- Data ----------
const ROWS_P = parseRows(ROWS), guide = buildGuide(ROWS_P), graph = buildGraph(ROWS_P);
const lines = ROWS_P.map(r => {
  const pts = r.pts.map(toWorldXY), path = new Path2D(); let len = 0;
  pts.forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]));
  return {r, pts, path, kind: r.kind, key: r.key, label: r.label || r.name || '', name: r.name || '', cum: pts.map((p, i) => i ? len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), len};
}).sort((a, b) => b.r.shared - a.r.shared);           // a shared piece lies under the run it belongs to first
const pois = [], peaks = [];
PLACES_DATA.split('\n').forEach((row, id) => {
  const [type, name, p] = row.split('|'), [gx, gy] = p.split(',').map(Number), [x, y] = toWorldXY({x: gx * GX, y: gy * GY});
  if (type === 'P') { const m = name.match(/^(.*?) ?(\d*)$/); peaks.push({x, y, name: m[1], ele: m[2]}); }
  else pois.push({key: 'P' + id, poi: true, x, y, kind: type === 'W' ? 'wc' : 'poi', name: name || T('Toilets'), hut: type === 'H', tags: []});
});
// Hotels and other places to stay: only in search and as a home or destination, never as dots over the map
const STAY = {hotel: 'Hotel', guest_house: 'Guest house', apartment: 'Apartments', chalet: 'Chalet', hostel: 'Hostel', motel: 'Motel', camp_site: 'Camp site'}; each(STAY);
STAYS_DATA.split('\n').forEach((row, id) => {
  const [name, p, type, address, other] = row.split('|'), [gx, gy] = p.split(',').map(Number), [x, y] = toWorldXY({x: gx * GX, y: gy * GY});
  pois.push({key: 'stay' + id, poi: true, stay: true, x, y, kind: 'stay', name, hut: true, tags: [], about: [STAY[type], address].filter(Boolean).join(', '), other});
});
// The James Bond and BIG3 places of the tour. Runs of the tour are already on the map.
for (const s of STOPS.filter(s => s.tag !== 'RUN' && s.at).reverse()) {
  const [a] = stopEnds(s, ROWS_P), [x, y] = s.pos ? project(...s.pos) : toWorldXY(a);
  pois.unshift({key: 'see-' + s.id, poi: true, see: s, x, y, kind: 'see', name: T(s.name), tags: [], text: T(s.text), src: s.src});
}
for (const [i, p] of PASS_PLACES.entries()) { const [x, y] = project(...p.pos); pois.unshift({key: 'pass' + i, poi: true, pass: p, x, y, kind: 'pass', name: T(p.name), tags: []}); }
// Glaciers, villages and the national border, as in OpenStreetMap
const AREAS = AREAS_DATA.split('\n').map(row => {
  const [kind, , rings] = row.split('|'), path = new Path2D();
  for (const r of rings.split(';')) { r.split(' ').forEach((p, i) => { const [gx, gy] = p.split(',').map(Number), [x, y] = toWorldXY({x: gx * GX, y: gy * GY}); i ? path.lineTo(x, y) : path.moveTo(x, y); }); if (kind !== 'border') path.closePath(); }
  return {kind, ice: kind === 'ice', path};
}), BORDER = AREAS.filter(a => a.kind === 'border').map(a => a.path);
const AREA_NAMES = RESORT.areas.map(([n, ...p]) => [T(n), ...p]), COUNTRIES = (RESORT.countries || []).map(([n, ...p]) => [T(n), ...p]);
const item = k => guide.get(k) || pois.find(p => p.key === k);

// ---------- Closed today ----------
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// Your own marks win over the resort's status. Both count for one day only.
const closed = new Set();
let marks = {}, live = null;                             // marks: key -> closed or not. live: what readStatus() gave, plus when.
// An open run or lift is no use if nothing open leads to it. cut: metres from its start that cannot be reached today.
const START_NODES = RESORT.roots.flatMap(n => graph.lifts.filter(l => (l.label || l.name) === n).map(l => l.pts[0].n));
const always = reached(graph, START_NODES, new Set());
function cutOff() {
  const now = reached(graph, START_NODES, closed), first = (r, set) => r.lift ? set.has(r.pts[0].n) || r.twoWay && set.has(r.pts[1].n) ? 0 : 1 : r.chain.findIndex(p => set.has(p.n));
  for (const l of lines) {
    const i = first(l.r, now), was = first(l.r, always); l.cut = 0; l.far = l.near = null;
    if (closed.has(l.key) || i === was) continue;
    if (i < 0 || l.r.lift) { l.cut = Infinity; l.far = l.path; continue; }
    const c = l.r.chain.map(toWorldXY), draw = a => { const p = new Path2D(); a.forEach((q, k) => k ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); return p; };
    for (let k = 1; k <= i; k++) l.cut += Math.hypot(c[k][0] - c[k - 1][0], c[k][1] - c[k - 1][1]);
    l.far = draw(c.slice(0, i + 1)); l.near = draw(c.slice(i));
  }
}
let feeders = [];                                        // lifts to the top of the selected run
function applyStatus() {
  const m = store.get('marks'), l = store.get('live'), before = [...closed].join();
  marks = m?.day === today() ? m.keys : {}; live = l?.day === today() ? l : null;
  closed.clear();
  for (const g of guide.values()) if (marks[g.key] ?? live?.states[g.key] === 'closed') closed.add(g.key);
  cutOff();
  return [...closed].join() !== before;
}
applyStatus();
const clock = t => new Date(t).toLocaleTimeString(LOCALE, {hour: '2-digit', minute: '2-digit'});
const resortTime = () => (live.at.slice(0, 10) === new Date().toLocaleDateString('sv') ? '' : `${+live.at.slice(8, 10)}.${+live.at.slice(5, 7)}. `) + live.at.slice(11, 16);
const hutLine = o => { const s = live?.huts?.[o.name]; return s ? s === 'open' ? T`Open at ${clock(live.checked)}` : T`Closed at ${clock(live.checked)}` : ''; };   // by the hour, so always with the time
const unsure = k => !!live && !live.states[k] && !(k in marks);   // not on the resort's list: shown with a question mark
const statusLine = k => (!live ? T('No resort status today') : live.states[k] ? T`Resort, ${resortTime()}: ${T(live.states[k])}` : T('Not on the resort’s list')) + (k in marks ? T`. Your mark: ${T(marks[k] ? 'closed' : 'open')}` : '');

// ---------- Filters ----------
let selected = null, tapAt = null;
const flt = {what: 'all', tags: new Set()};
const filtering = () => flt.what !== 'all' || flt.tags.size > 0;
let tab = 'runs';
const inTab = o => tab === 'runs' ? !o.poi && !o.lift : tab === 'lifts' ? !!o.lift : !!o.poi && !o.stay && !o.see;
const passes = o => o.stay ? false : o.poi ? !flt.tags.size && (flt.what === 'all' || flt.what === 'poi') : o.lift ? !flt.tags.size && (flt.what === 'all' || flt.what === 'L') : (flt.what === 'all' || flt.what === o.kind) && [...flt.tags].every(t => o.tags.includes(t));

// What the user does not want to see. It only changes the map: routes, search and an opened item stay as they are.
const HIDE = {L: 'Lifts', s: 'Ungroomed routes', off: 'Closed today#many', far: 'Open, but out of reach', pass: 'Ski pass sales', see: '007 and BIG3', poi: 'Food and huts', wc: 'Toilets#many', peak: 'Peaks', area: RESORT.ice ? 'Glacier and village areas' : 'Village areas'}; each(HIDE);
if (!PASS_PLACES.length) delete HIDE.pass;
if (!STOPS.length) delete HIDE.see;
const hidden = new Set(store.get('hidden') || []);
const seen = l => l.key === selected || feeders.includes(l.key) || !hidden.has(l.r.lift ? 'L' : l.kind) && !hidden.has(closed.has(l.key) ? 'off' : l.cut === Infinity && 'far');
const poiSeen = p => p.key === selected || passes(p) && (flt.what === 'poi' || !hidden.has(p.kind));

// ---------- Terrain ----------
const relief = RELIEF.map(([w, s, e, n], i) => {
  const wx = m => (m / 40075016.686 + .5 - OX) * S16, wy = m => (.5 - m / 40075016.686 - OY) * S16;
  const img = new Image(); img.onload = redraw; img.src = `${PLACE}/terrain-${i}.jpg`;
  return {img, x0: wx(w), y0: wy(n), x1: wx(e), y1: wy(s)};
});

// ---------- Drawing ----------
function at(ln, d) {
  let i = 1; while (i < ln.cum.length - 1 && ln.cum[i] < d) i++;
  const a = ln.pts[i - 1], b = ln.pts[i], f = (d - ln.cum[i - 1]) / (ln.cum[i] - ln.cum[i - 1] || 1);
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
}
function haloText(s, x, y, color, font) { ctx.font = font; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.strokeText(s, x, y); ctx.fillStyle = color; ctx.fillText(s, x, y); }
let boxes = [];
function free(x, y, w, h) {
  if (x < -w || y < -h || x > W + w || y > H + h) return false;
  const b = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  if (boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1])) return false;
  boxes.push(b); return true;
}
function pill(s, x, y, color, square, off, far) {
  ctx.font = `700 12px ${FONT}`;
  const w = Math.max(22, ctx.measureText(s).width + 11);
  if (!free(x, y, w + 3, 25)) return 0;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 11, w, 22, square ? 5 : 11);
  ctx.fillStyle = off ? '#f1f4f6' : far ? '#fff' : color; ctx.fill(); ctx.lineWidth = off ? 1.2 : far ? 1.6 : 2; ctx.strokeStyle = off ? OFF : far ? color : '#fff'; ctx.stroke(); ctx.fillStyle = off ? OFF_TEXT : far ? color : '#fff'; ctx.fillText(s, x, y + .5);
  if (off) ctx.fillRect(x - w / 2 + 4, y - .6, w - 8, 1.4);   // struck through
  return w;
}
function pin(p, letter) {
  const [x, y] = toScreen(...toWorldXY(p));
  ctx.beginPath(); ctx.arc(x, y - 22, 13, Math.PI * .8, Math.PI * .2); ctx.lineTo(x, y); ctx.closePath();
  ctx.fillStyle = '#10202b'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = `700 14px ${FONT}`; ctx.fillText(letter, x, y - 21.5);
}
// The map is drawn once onto a larger hidden canvas. While moving, that picture is shifted, scaled and turned.
const EDGE = 150, shot = {x: 0, y: 0, z: 0, r: 0, w: 0, h: 0};
const moving = () => cam || ptr.size > 0;
function paint(now) {
  queued = false;
  if (cam) { const c = cam, k = Math.min(1, Math.max(0, (now - c.t0) / c.ms)); c.step(k); if (cam === c && k >= 1) cam = null; }
  const covers = [[0, 0], [W, 0], [0, H], [W, H]].every(c => { const [x, y] = toWorld(...c), k = 2 ** (shot.z - 16), [a, b] = turn((x - shot.x) * k, (y - shot.y) * k, shot.r); return Math.abs(a) <= shot.w / 2 && Math.abs(b) <= shot.h / 2; });
  if (sceneDirty || !covers || Math.abs(view.z - shot.z) > .45 || (!moving() && (view.x !== shot.x || view.y !== shot.y || view.z !== shot.z || view.r !== shot.r))) {
    const w = W, h = H; W += EDGE * 2; H += EDGE * 2;
    draw(); Object.assign(shot, {x: view.x, y: view.y, z: view.z, r: view.r, w: W, h: H}); W = w; H = h; sceneDirty = false;
  }
  const q = 2 ** (view.z - shot.z), sw = shot.w * q, sh = shot.h * q;
  screen2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  screen2d.save(); screen2d.translate(...toScreen(shot.x, shot.y)); screen2d.rotate(view.r - shot.r); screen2d.drawImage(sceneCanvas, -sw / 2, -sh / 2, sw, sh); screen2d.restore();
  $('north').classList.toggle('on', Math.abs(wrap(view.r)) > .001); $('north').firstElementChild.style.transform = `rotate(${view.r}rad)`;
  const c = ctx; ctx = screen2d; overlay(now); ctx = c;
  if (cam || reveal < 1) frame();
}
let reveal = 1, revealAt = 0;
function overlay(now) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (reveal < 1) reveal = Math.min(1, (now - revealAt) / 900);
  if (plan.route && reveal < 1) {                       // a light runs along a new route
    const total = plan.draw.reduce((a, d) => a + d.len, 0); let d = total * reveal;
    for (const st of plan.draw) { if (d <= st.len) { const [wx, wy] = at(st, d), [x, y] = toScreen(wx, wy); ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fillStyle = '#ffd400'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#10202b'; ctx.stroke(); break; } d -= st.len; }
  }
  if (plan.tour) for (const g of plan.tour.pins) pin(g.p, g.t);
  else if (plan.from && !plan.from.gps) pin(plan.from, 'A');
  if (plan.to && !plan.tour) pin(plan.route ? plan.route.steps.at(-1).pts.at(-1) : plan.to, 'B');
  if (me) {
    const [x, y] = toScreen(me.x, me.y);
    ctx.beginPath(); ctx.arc(x, y, Math.max(10, me.acc / M_PER_UNIT * scale()), 0, 7); ctx.fillStyle = '#0067c52e'; ctx.fill();
    if (me.heading != null) { ctx.save(); ctx.translate(x, y); ctx.rotate(me.heading * Math.PI / 180 + view.r); ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(9, -9); ctx.lineTo(-9, -9); ctx.closePath(); ctx.fillStyle = '#0067c5'; ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fillStyle = '#0067c5'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = '#fff'; ctx.stroke();
  }
}
const labelled = new Map();                               // where the label of each drawn line is
function draw() {
  const s = scale(), z = view.z, route = plan.route, dim = !!route;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1;
  ctx.fillStyle = '#e2e9ee'; ctx.fillRect(0, 0, W, H); ctx.imageSmoothingQuality = 'high';
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(view.r); ctx.translate(-W / 2, -H / 2);
  for (const r of relief) if (r.img.complete && r.img.naturalWidth) {
    const px = v => Math.round((v - view.x) * s + W / 2), py = v => Math.round((v - view.y) * s + H / 2), x = px(r.x0), y = py(r.y0), lap = view.r ? 1 : 0;   // turned pictures overlap a little, or a seam shows
    ctx.drawImage(r.img, x, y, px(r.x1) - x + lap, py(r.y1) - y + lap);
  }
  ctx.restore();
  const on = l => passes(guide.get(l.key)), alpha = l => on(l) || l.key === selected ? (dim ? .3 : 1) : .16;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(view.r); ctx.scale(s, s); ctx.translate(-view.x, -view.y); ctx.lineJoin = ctx.lineCap = 'round';
  if (!hidden.has('area')) for (const a of AREAS) if (a.kind !== 'border') { ctx.fillStyle = a.ice ? '#a5d3e24d' : '#7a6f661f'; ctx.fill(a.path, 'evenodd'); ctx.strokeStyle = a.ice ? '#5b8ea599' : '#7a6f6644'; ctx.lineWidth = 1 / s; ctx.stroke(a.path); }
  for (const [c, wide, dash] of [['#ffffffcc', 5, []], ['#10202b', 1.8, [12, 5, 1, 5]]]) { ctx.strokeStyle = c; ctx.lineWidth = wide / s; ctx.setLineDash(dash.map(d => d / s)); for (const p of BORDER) ctx.stroke(p); }
  ctx.setLineDash([]);
  const rw = z < 13 ? 2.4 : z < 14 ? 3 : z < 15 ? 3.8 : 5, sel = lines.filter(l => l.key === selected);
  for (const l of lines) if (feeders.includes(l.key)) { ctx.strokeStyle = '#ffcf33'; ctx.lineWidth = 9 / s; ctx.stroke(l.path); }
  for (const l of sel) { ctx.strokeStyle = '#ffcf33'; ctx.lineWidth = (rw + 13) / s; ctx.stroke(l.path); }
  const off = l => closed.has(l.key), vis = lines.filter(seen), live1 = vis.filter(l => !off(l));
  ctx.strokeStyle = OFF; ctx.setLineDash([3 / s, 5 / s]); ctx.lineWidth = 1.6 / s;            // closed: thin grey dots under everything that is open
  for (const l of vis) if (off(l)) { ctx.globalAlpha = alpha(l); ctx.stroke(l.path); }
  ctx.setLineDash([]);
  for (const l of live1) if (l.far && (l.key === selected || !hidden.has('far'))) { ctx.globalAlpha = alpha(l) * .55; ctx.strokeStyle = l.r.lift ? COLOR.L : COLOR[l.kind]; ctx.lineWidth = 1.5 / s; ctx.setLineDash(l.kind === 's' ? [9 / s, 8 / s] : []); ctx.stroke(l.far); }   // open, but not reachable: thin and pale
  for (const l of live1) if (l.cut < Infinity) { ctx.globalAlpha = alpha(l); ctx.strokeStyle = '#fff'; ctx.lineWidth = (l.r.lift ? 4.5 : rw + 3) / s; ctx.stroke(l.near || l.path); }
  for (const l of live1) if (!l.r.lift && l.cut < Infinity) { ctx.globalAlpha = alpha(l); ctx.strokeStyle = COLOR[l.kind]; ctx.lineWidth = rw / s; ctx.setLineDash(l.kind === 's' ? [9 / s, 8 / s] : []); ctx.stroke(l.near || l.path); }
  for (const l of live1) if (l.r.lift && !l.cut) { ctx.globalAlpha = alpha(l); ctx.strokeStyle = COLOR.L; ctx.lineWidth = (z < 13.5 ? 1.5 : 2.2) / s; ctx.stroke(l.path); }
  ctx.setLineDash([]); ctx.globalAlpha = 1;
  if (route) {
    const down = plan.draw.filter(st => !st.lift), up = plan.draw.filter(st => st.lift);
    for (const st of down) { ctx.strokeStyle = '#10202b'; ctx.lineWidth = 12 / s; ctx.stroke(st.path); }
    for (const st of down) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 9 / s; ctx.stroke(st.path); }
    for (const st of up) {                               // a lift looks like a cable with cabins, so it is never taken for a run
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 10 / s; ctx.stroke(st.path); ctx.strokeStyle = COLOR.L; ctx.lineWidth = 2 / s; ctx.stroke(st.path);
      ctx.setLineDash([0, 13 / s]); ctx.lineWidth = 6.5 / s; ctx.stroke(st.path); ctx.setLineDash([]);
    }
    for (const st of down) { ctx.strokeStyle = st.color; ctx.lineWidth = 5.5 / s; ctx.setLineDash(st.walk ? [2 / s, 8 / s] : []); ctx.stroke(st.path); }
    ctx.setLineDash([]);
  }
  ctx.restore();

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; boxes = []; labelled.clear();
  const house = home && toScreen(...toWorldXY(home)); if (house) free(...house, 32, 32);   // keeps its space free; drawn last
  if (route) for (const st of plan.draw) if (st.lift) for (const p of [st.pts[0], st.pts.at(-1)]) { const [x, y] = toScreen(p[0], p[1]); ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = COLOR.L; ctx.stroke(); }
  if (route) for (const st of plan.draw) if (!st.walk && !st.lift) arrows(st, st.color, 70 / s, 6);
  for (const l of live1) if (l.r.lift && !l.cut && z >= 13.4 && l.len * s > 14) { ctx.globalAlpha = alpha(l); for (const p of [l.pts[0], l.pts[l.pts.length - 1]]) { const [x, y] = toScreen(p[0], p[1]); ctx.beginPath(); ctx.arc(x, y, z < 13 ? 3 : 4.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2.4; ctx.strokeStyle = COLOR.L; ctx.stroke(); } }
  ctx.globalAlpha = 1;
  if (z >= 14 && !route) for (const l of live1) if (on(l)) arrows(l, COLOR[l.kind], 90 / s, 5);
  if (route) for (const st of plan.draw) if (st.label) { const [wx, wy] = at(st, st.len / 2), [x, y] = toScreen(wx, wy); pill(st.label, x, y, st.color, st.lift); }
  for (const p of pois) if ((p.see || p.pass) && poiSeen(p)) {
    if (z < 13.4 && p.key !== selected && !(plan.tour && p.see)) continue;
    const [x, y] = toScreen(p.x, p.y); if (!pill(p.see?.tag || '€', x, y, p.key === selected ? '#b98600' : COLOR.see, true)) continue;
    if (z >= 15.2) { ctx.font = `600 13px ${FONT}`; const tw = ctx.measureText(p.name).width; if (free(x, y + 21, tw, 15)) haloText(p.name, x, y + 21, COLOR.see, `600 13px ${FONT}`); }
  }
  if (z < 15.6) for (const [name, lat, lon] of hidden.has('area') ? COUNTRIES : [...COUNTRIES, ...AREA_NAMES]) {
    const [x, y] = toScreen(...project(lat, lon)); ctx.font = `600 ${z < 13 ? 12 : 14}px ${FONT}`; const w = ctx.measureText(name).width;
    if (free(x, y, w + 4, 16)) { ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.strokeStyle = '#ffffffb3'; ctx.strokeText(name, x, y); ctx.fillStyle = '#4a5e6b'; ctx.fillText(name, x, y); }
  }
  const named = l => l.r.lift && !l.r.label && z < 14.2;    // a lift without a number: from far away its name is small and comes after the runs
  // Labels. The selected item goes first so it always wins the space.
  const order = [...sel, ...lines.filter(l => feeders.includes(l.key)), ...live1.filter(l => l.r.lift && !named(l)), ...live1.filter(l => !l.r.lift), ...live1.filter(named), ...vis.filter(l => off(l) && (z >= 13.4 || l.key === selected))].filter((l, i, all) => l.label && (on(l) || l.key === selected || feeders.includes(l.key)) && all.indexOf(l) === i);
  if (!dim) for (const l of order) {
    const px = l.len * s;
    if (px < (l.r.lift && z < 13.4 ? 60 : 34) && l.key !== selected) continue;
    for (let i = 0, n = Math.min(4, Math.max(1, Math.floor(px / 420))); i < n; i++) {
      if (l.len * (i + .5) / n < l.cut && !off(l) && l.key !== selected && hidden.has('far')) continue;
      const [wx, wy] = at(l, l.len * (i + .5) / n), [x, y] = toScreen(wx, wy);
      if (named(l) && l.key !== selected) { ctx.font = `600 12px ${FONT}`; const tw = ctx.measureText(l.label).width; if (!off(l) && !i && free(x, y, tw + 4, 15)) { haloText(l.label, x, y, COLOR.L, `600 12px ${FONT}`); labelled.set(l, [wx, wy]); } continue; }
      const w = pill((l.label.length > 14 && !l.r.lift ? l.label.slice(0, 13) + '…' : l.label) + (unsure(l.key) ? ' ?' : ''), x, y, COLOR[l.kind], l.r.lift, off(l), l.len * (i + .5) / n < l.cut);
      if (w) labelled.set(l, [wx, wy]);
      if (w && l.r.lift && z >= 14.2 && l.name !== l.label && !i) { ctx.font = `600 13px ${FONT}`; const tw = ctx.measureText(l.name).width; if (free(x, y + 21, tw, 15)) haloText(l.name, x, y + 21, off(l) ? OFF_TEXT : COLOR.L, `600 13px ${FONT}`); }
    }
  }
  if (z >= 14 || flt.what === 'poi') for (const p of pois) if (!p.see && !p.pass && poiSeen(p)) {
    const [x, y] = toScreen(p.x, p.y);
    if (!free(x, y, z >= 14.8 ? 25 : 15, z >= 14.8 ? 25 : 15)) continue;
    const big = z >= 14.8 || p.key === selected;
    ctx.beginPath(); ctx.arc(x, y, p.key === selected ? 14 : big ? 11 : 6, 0, 7); ctx.fillStyle = COLOR[p.kind]; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    if (big) { ctx.save(); ctx.translate(x - 7, y - 7); ctx.scale(14 / 24, 14 / 24); ctx.lineWidth = 2.6; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(ICON2D[p.kind === 'wc' ? 'wc' : p.hut ? 'hut' : 'food']); ctx.restore(); }
    if (z >= 15.2) { ctx.font = `600 13px ${FONT}`; const tw = ctx.measureText(p.name).width; if (free(x, y + 21, tw, 15)) haloText(p.name, x, y + 21, COLOR[p.kind], `600 13px ${FONT}`); }
  }
  if (z >= 13.4 && !hidden.has('peak')) for (const p of peaks) {
    const [x, y] = toScreen(p.x, p.y), txt = p.name + (p.ele ? ` ${p.ele} m` : '');
    ctx.font = `600 12px ${FONT}`; const tw = ctx.measureText(txt).width;
    if (!free(x, y + 7, tw, 28)) continue;
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y + 4); ctx.lineTo(x - 5, y + 4); ctx.closePath(); ctx.fillStyle = '#5b7282'; ctx.fill();
    haloText(txt, x, y + 14, '#5b7282', `600 12px ${FONT}`);
  }
  if (house) { homeMark(...house); if (z >= 14) haloText(T('Home'), house[0], house[1] + 25, '#10202b', `700 13px ${FONT}`); }
}
function homeMark(x, y) {                                // bigger and darker than a hut, and shown at every zoom
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fillStyle = '#10202b'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
  ctx.save(); ctx.translate(x - 9, y - 9.5); ctx.scale(18 / 24, 18 / 24); ctx.lineWidth = 2.4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(ICON2D.hut); ctx.restore();
}
function arrows(l, color, step, k) {
  for (let d = step / 2; d < l.len; d += step) {
    if (d < l.cut) continue;
    const [wx, wy, a] = at(l, d), [x, y] = toScreen(wx, wy);
    if (x < 0 || y < 0 || x > W || y > H) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + view.r); ctx.beginPath(); ctx.moveTo(-k + 1, -k); ctx.lineTo(k - 2, 0); ctx.lineTo(-k + 1, k);
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = '#fff'; ctx.lineWidth = k + .5; ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  }
}

// ---------- Touch, mouse, wheel ----------
const ptr = new Map(); let moved = 0, pinched = false, tapTimer = 0, lastXY = [0, 0], picking = null, trail = [];
// Two fingers turn the map only after a clear twist, and an even clearer one once they zoom. The first limit is MapLibre's:
// 25 px along the circle between the fingers, so more when they are close, but 17° at least. While zooming it is 40° (our own choice).
let twist = 0, gap = 0, least = 0, zooming = false, turning = false, spin = false;   // spin: the right mouse button
const twistNeeded = () => Math.max(50 / least, zooming ? .7 : .3);
function hold(px, py, wx, wy) { const [x, y] = toWorld(px, py); view.x += wx - x; view.y += wy - y; clampView(); frame(); }   // this map point stays under the finger
function turnAt(px, py, dr) { const at = toWorld(px, py); view.r = wrap(view.r + dr); hold(px, py, ...at); }
function zoomAt(px, py, dz) {
  const at = toWorld(px, py);
  view.z = Math.min(18.5, Math.max(11.5, view.z + dz)); hold(px, py, ...at);
}
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); stopCam();
  if (!ptr.size) { moved = 0; pinched = turning = false; trail = []; spin = e.button === 2 || e.ctrlKey; }
  ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size > 1) { pinched = true; turning = zooming = false; twist = gap = 0; }
});
canvas.addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId); if (!p) return;
  const n = [e.clientX, e.clientY];
  if (spin) { moved += Math.abs(n[0] - p[0]); turnAt(W / 2, H / 2, (n[0] - p[0]) * .01); }
  else if (ptr.size === 1) {
    moved += Math.hypot(n[0] - p[0], n[1] - p[1]);
    if (moved > 6 || pinched) { pan(n[0] - p[0], n[1] - p[1]); setFollow(false); }
    trail.push([e.timeStamp, ...n]); while (trail.length > 2 && e.timeStamp - trail[0][0] > 90) trail.shift();
  } else {
    const o = [...ptr].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(n[0] - o[0], n[1] - o[1]);
    pan((n[0] - p[0]) / 2, (n[1] - p[1]) / 2); trail = [];
    if (d0 > 10 && d1 > 10) {
      const mid = [(n[0] + o[0]) / 2, (n[1] + o[1]) / 2], dr = wrap(Math.atan2(n[1] - o[1], n[0] - o[0]) - Math.atan2(p[1] - o[1], p[0] - o[0]));
      gap ||= least = d0; least = Math.min(least, d1); zooming ||= Math.abs(Math.log2(d1 / gap)) > .3;
      zoomAt(...mid, Math.log2(d1 / d0)); if (turning) turnAt(...mid, dr); else turning = Math.abs(twist += dr) > twistNeeded();
    }
    setFollow(false);
  }
  ptr.set(e.pointerId, n); clampView(); frame();
});
function up(e) {
  if (!ptr.delete(e.pointerId) || ptr.size) return;
  if (e.type === 'pointercancel') return frame();
  if ((pinched || spin) && view.r && Math.abs(view.r) < .14) return flyTo({r: 0}, 250);   // almost north: finish it
  if (spin) return frame();
  if (moved > 6 || pinched) {
    const a = trail[0], b = trail[trail.length - 1];
    if (a && b && b[0] - a[0] > 10 && e.timeStamp - b[0] < 60) glide((b[1] - a[1]) / (b[0] - a[0]), (b[2] - a[2]) / (b[0] - a[0])); else frame();
    return;
  }
  const [px, py] = [e.clientX, e.clientY];
  if (picking) return tap(px, py);
  if (tapTimer && Math.hypot(px - lastXY[0], py - lastXY[1]) < 40) { clearTimeout(tapTimer); tapTimer = 0; zoomBy(px, py, 1); return; }
  clearTimeout(tapTimer); lastXY = [px, py]; tapTimer = setTimeout(() => { tapTimer = 0; tap(px, py); }, 210);
}
canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, {passive: false});
let wheelEnd;
canvas.addEventListener('wheel', e => { e.preventDefault(); stopCam(); zoomAt(e.clientX, e.clientY, -e.deltaY * (e.ctrlKey ? .01 : .002)); clearTimeout(wheelEnd); wheelEnd = setTimeout(frame, 120); }, {passive: false});
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault());

function distToLine(l, x, y) {
  let best = Infinity;
  for (let i = 1; i < l.pts.length; i++) {
    const a = l.pts[i - 1], b = l.pts[i], dx = b[0] - a[0], dy = b[1] - a[1], f = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - a[0] - f * dx, y - a[1] - f * dy));
  }
  return best;
}
function nearest(x, y, max, pick = () => true) { let hit = null, best = max; for (const l of lines) if (pick(l)) { const d = distToLine(l, x, y); if (d < best) { best = d; hit = l; } } return hit; }
function tap(px, py) {
  const [x, y] = toWorld(px, py), s = scale(); tapAt = [px, py];
  if (picking) {
    const which = picking; picking = null; toast('');
    const p = pois.find(q => (!q.stay || which === 'home') && Math.hypot(q.x - x, q.y - y) * s < 18), l = nearest(x, y, 26 / s);
    setPlace(which, p ? endpoint(p.key, which) : {...toMetres(x, y), name: which === 'home' ? T('your hotel') : l ? T`Point near ${low(title(guide.get(l.key)))}` : T('Point on the map')});
    picked(which); return;
  }
  if (home) { const [hx, hy] = toWorldXY(home); if (Math.hypot(hx - x, hy - y) * s < 18) { plan.from ||= gpsPoint(); plan.to = homePoint(); return openRoute(); } }
  for (const p of pois) if ((p.see || p.pass ? view.z >= 13.4 || p.see && plan.tour : view.z >= 14 || flt.what === 'poi') && poiSeen(p) && Math.hypot(p.x - x, p.y - y) * s < 18) return select(p.key);
  const l = nearest(x, y, 20 / s, l => seen(l) && passes(guide.get(l.key)));
  select(l ? l.key : null);
}

// ---------- Draggable panels ----------
// Every panel and menu gets the same frame here: a title and a close button that stay put, and a body that scrolls
for (const el of document.querySelectorAll('.sheet, dialog')) {
  const top = document.createElement('div'), body = document.createElement('div');
  top.className = el.matches('dialog') ? 'bar' : 'grab'; body.className = 'body'; body.append(...el.childNodes);
  top.innerHTML = `<div class="head" id="${el.id}Head"><h2 id="${el.id}Title">${el.dataset.title ? T(el.dataset.title) : ''}</h2></div><button class="close round" aria-label="${T('Close')}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
  el.append(top, body);
  if (el.matches('dialog')) { el.tabIndex = -1; el.autofocus = true; top.querySelector('.close').onclick = () => el.close(); el.addEventListener('close', () => { body.scrollTop = 0; }); }
}
const sheets = [];
function sheet(el, {snaps, onClose, onDrag, onBack}) {
  // snaps(): visible heights, smallest first
  let shown = 0, open = false, drag = null;
  const full = () => el.offsetHeight, list = () => { const f = full(); return [...new Set(snaps(f).map(v => Math.min(f, Math.round(v))))]; };
  const move = (v, ease) => { el.style.transition = ease ? '' : 'none'; el.style.transform = `translate3d(0,${full() - v}px,0)`; };
  const body = el.querySelector('.body');
  el.querySelector('.close').onclick = () => (onBack || onClose)();
  // At its smallest size a drag anywhere moves the panel. At any other size the content scrolls, with room for the part below the screen edge.
  const settle = v => { const l = list(), f = full(); shown = v; move(v, true); el.classList.toggle('low', v < f - 4 && v === l[0]); body.style.paddingBottom = v < f - 4 && v > l[0] ? `${f - v + 20}px` : ''; syncFabs(); };
  let watcher = null;
  const guard = () => { try { watcher?.destroy(); watcher = null; if (open && window.CloseWatcher) { watcher = new CloseWatcher(); watcher.onclose = () => { watcher = null; if (walk) endWalk(); else (onBack || onClose)(); }; } } catch { /* back gesture not supported */ } };
  const near = v => list().reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a);
  const api = {
    show(i = -1) {
      const was = open, seen = shown; el.hidden = false; open = true; body.scrollTop = 0;
      move(was ? seen : 0, false); el.offsetHeight;          // start from what is visible now
      const l = list(); settle(l.at(Math.max(-l.length, Math.min(l.length - 1, i)))); if (!was) guard();
    },
    // Content changed in place: hold the scroll position and glide to the closest size
    refresh() { if (open) { const seen = shown; move(seen, false); el.offsetHeight; settle(near(seen)); } },
    hide() { if (!open) return; open = false; shown = 0; move(0, true); syncFabs(); guard(); setTimeout(() => { if (!open) el.hidden = true; }, 420); },
    get height() { return open ? shown : 0; }, get low() { return open && shown < full() - 4; }
  };
  const atTop = t => !t.closest('.body') || body.scrollTop <= 0;
  el.addEventListener('pointerdown', e => { if (e.button || drag) return; const grab = !!e.target.closest('.grab') || el.classList.contains('low'); if (!grab && !(e.pointerType === 'touch' && atTop(e.target))) return; drag = {id: e.pointerId, y: e.clientY, x: e.clientX, grab, on: false, v: 0, last: e.clientY, lt: e.timeStamp}; });
  // Pulling the content down when it is already at its top moves the panel instead
  let ty = 0, tx = 0;
  el.addEventListener('touchstart', e => { ty = e.touches[0].clientY; tx = e.touches[0].clientX; }, {passive: true});
  // Handling the touch here also stops the browser from swallowing a quick tap after a flick
  el.addEventListener('touchmove', e => { const dy = e.touches[0].clientY - ty; if (drag && (drag.on || drag.grab || (dy > 0 && dy > Math.abs(e.touches[0].clientX - tx) && body.scrollTop <= 0)) && e.cancelable) e.preventDefault(); }, {passive: false});
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag.y - e.clientY;
    if (!drag.on) { if (Math.abs(d) < 7) return; if (!drag.grab && d > 0) { drag = null; return; } drag.on = true; el.classList.add('dragging'); el.setPointerCapture(e.pointerId); }
    if (e.timeStamp > drag.lt) { drag.v = .6 * drag.v + .4 * (drag.last - e.clientY) / (e.timeStamp - drag.lt); drag.last = e.clientY; drag.lt = e.timeStamp; }
    const v = shown + d, f = full(); move(v > f ? f + (v - f) * .15 : Math.max(0, v), false);
  });
  const end = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const g = drag; drag = null; el.classList.remove('dragging');
    if (!g.on) { if (e.target.closest?.('.grab') && !e.target.closest('button') && e.type === 'pointerup') { const l = list(), i = l.indexOf(shown); settle(l[(i + 1) % l.length]); onDrag?.(shown); } return; }
    const eat = c => { c.stopPropagation(); c.preventDefault(); }; el.addEventListener('click', eat, true); setTimeout(() => el.removeEventListener('click', eat, true), 50);
    if (e.type === 'pointercancel') return settle(shown);
    const at = shown + g.y - e.clientY + (e.timeStamp - g.lt < 40 ? g.v * 180 : 0), l = list();   // held still before letting go: no flick
    if (onClose && at < l[0] * .55) return onClose();
    settle(near(at)); onDrag?.(shown);
  };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  sheets.push(api); return api;
}
function syncFabs() {
  const h = WIDE.matches ? 0 : Math.max(0, ...sheets.map(s => s.height));
  $('fabs').style.transform = `translate3d(0,${-Math.max(0, h - $('dock').offsetHeight - 12)}px,0)`; $('fabs').classList.toggle('away', h > H * .62);
}
const cardSheet = sheet($('card'), {snaps: f => [Math.min(f, 150), f], onClose: () => select(null)});
const routeSheet = sheet($('route'), {onBack: () => closeRoute(), snaps: f => plan.route ? [104, Math.round(H * .5), f] : [f], onDrag: v => { if (plan.route && !follow && v < H * .6) fit(plan.draw.flatMap(s => s.pts), v, 80); }});
const tourSheet = sheet($('tour'), {onBack: () => closeRoute(), snaps: f => [150, Math.round(H * .5), f]});

// ---------- Descriptions ----------
const fmt = m => m < 950 ? T`${Math.round(m / 10) * 10} m` : T`${dec(m / 1000)} km`;
const low = t => /^(Run|Unnumbered|Траса|Траси|Ненумерований)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t;   // a title inside a sentence
const mins = s => { const m = Math.max(1, Math.round(s / 60)); return m < 60 ? T`${m} min` : T`${Math.floor(m / 60)} h ${m % 60} min`; };
const title = o => o.poi ? o.name : o.lift ? o.name || o.label : /^\d/.test(o.label) ? T`Run ${o.label}` : o.label === 'Gaislachalm' ? T('Gaislachalm ungroomed routes') : o.label === 'Mini' ? T('Mini practice slope') : o.label || T('Unnumbered link');
const badge = o => { const t = o.poi ? '' : o.lift ? o.label : /^\d/.test(o.label) ? o.label.split(' ')[0] : ''; return `<span class="badge${o.lift ? ' sq' : ''}${closed.has(o.key) ? ' off' : ''}" style="--c:${COLOR[o.poi ? o.kind : o.lift ? 'L' : o.kind]}">${o.see ? o.see.tag : o.pass ? '€' : o.poi ? icon(o.kind === 'wc' ? 'wc' : o.hut ? 'hut' : 'food') : o.lift && !t ? icon('lift') : esc(t)}</span>`; };
const liftMin = r => Math.max(1, Math.round(liftSeconds(r) / 60));
function sub(o) {
  if (o.see) return o.see.tag === '007' ? 'James Bond, Spectre' : T('Viewing platform');
  if (o.pass) return T(!o.pass.machine ? 'Ticket desk' : o.pass.desk ? 'Ticket desk and machine' : 'Ticket machine');
  if (o.stay) return o.about + (o.other ? T` · also ${o.other}` : '');
  if (o.poi) return o.kind === 'wc' ? T('Toilets') : o.hut ? T('Mountain hut') : T('Food and drinks');
  if (o.lift) { const r = o.row; return T`${LIFT[r.type]}, ${T(r.pts[1].z - r.pts[0].z >= 0 ? 'up' : 'down')} ${Math.abs(r.pts[1].z - r.pts[0].z)} m, about ${liftMin(r)} min`; }
  return `${COLOURS[o.kind]}, ${fmt(o.len)}` + (o.tags.some(t => t !== 'route' && t !== 'long') ? ' · ' + o.tags.filter(t => t !== 'route' && t !== 'long').map(t => T(TAGS[t][0])).slice(0, 2).join(', ') : '');
}
// Ways up to a run: the lifts that lead to its highest starts
function waysUp(o) {
  const main = o.rows.filter(r => r.len >= 150), list = main.length ? main : o.rows, top = Math.max(...list.map(r => r.pts[0].z)), best = new Map();
  for (const r of list) if (top - r.pts[0].z <= 60) for (const w of liftsTo(graph, r.pts[0])) if (!best.has(w.lift.key) || best.get(w.lift.key).r.sec > w.r.sec) best.set(w.lift.key, w);
  return [...best.values()].sort((a, b) => a.r.sec - b.r.sec).slice(0, 4);
}
function waysText(o) {
  const ways = waysUp(o), part = lines.filter(l => l.key === o.key); feeders = ways.map(w => w.lift.key); if (!ways.length) return '';
  const row = w => { const l = guide.get(w.lift.key), then = [...new Set(w.r.steps.filter(s => s.row && s.row.key !== o.key && s.len >= 60 && s.row.label).map(s => /^\d/.test(s.row.label) ? T`run ${s.row.label}` : s.row.label))].join(', '); return `<li${closed.has(l.key) ? ' class="off"' : ''}>${badge(l)}<span>${esc(l.name)}<span>${[then ? T`then ${then}` : w.r.walk > 60 ? T('then a short walk') : T('straight to the top'), closed.has(l.key) && T('closed today')].filter(Boolean).join(' · ')}</span></span></li>`; };
  const shut = ways.every(w => closed.has(w.lift.key)), some = part.some(l => !l.cut);
  return `<h3>${T('Lifts to the top')}</h3><ul class="ways">${ways.map(row).join('')}</ul>` + (!closed.has(o.key) && part.some(l => l.cut) ? `<p class="small warn">${T(shut ? 'No open lift leads to its top right now.' : 'Its top cannot be reached with what is open now.')}${some || part.some(l => l.near) ? ' ' + T('You can only join it lower down, where it is drawn thick.') : ''}</p>` : '');
}
function select(key, fly) {
  selected = key; feeders = [];
  const o = key && item(key);
  if (o) {
    const low = cardSheet.low && !fly;
    renderCard(o); routeSheet.hide(); tourSheet.hide(); cardSheet.show(low ? 0 : -1);   // one panel at a time
    document.body.classList.add('carded');
    const pts = o.poi ? [[o.x, o.y]] : lines.filter(l => l.key === key).flatMap(l => l.pts), b = cardSheet.height;
    if (fly) { setFollow(false); if (o.poi) { const [dx, dy] = WIDE.matches ? unturn(-COLUMN / 2, 0) : unturn(0, b / 2); flyTo({x: o.x + dx, y: o.y + dy, z: 16}); } else fit(pts, b); }
    else { // keep what was tapped clear of the panel
      if (tapAt && tapAt[1] > H - b - 40) { const [dx, dy] = unturn(0, (tapAt[1] - (H - b) * .55) / scale()); flyTo({x: view.x + dx, y: view.y + dy}, 350); }
    }
  } else { const had = cardSheet.height; cardSheet.hide(); document.body.classList.remove('carded'); if (had && document.body.classList.contains('routing')) plan.tour ? tourSheet.show(1) : routeSheet.show(plan.route ? 1 : -1); }
  tapAt = null;
  redraw();
}
// Prices: the newest of the app's own copy and the one read last
let priced = 0;
const passData = () => { const p = store.get('passes'); return goodPasses(p) && p.read > PASSES.read ? p : PASSES; };
async function checkPrices() {
  if (document.hidden || Date.now() - priced < 3600e3) return; priced = Date.now();
  try { const p = await (await fetch(PASS_LIVE, {cache: 'no-store', signal: AbortSignal.timeout(15000)})).json(); if (goodPasses(p)) { store.set('passes', p); const o = selected && item(selected); if (o?.pass) renderCard(o); } } catch { priced = 0; }
}
// Hours of the desk and machine, and the prices that count today
function passText({desk, machine, only}) {
  const {read, seasons, prices, born} = passData(), dated = (d, month = 'long') => new Date(d + 'T12:00').toLocaleDateString(LOCALE, {day: 'numeric', month}), years = k => born[k].join('–'), day = new Date().toLocaleDateString('sv'), now = seasons.find(([a, b]) => day >= a && day <= b), eur = n => n.toLocaleString(LOCALE, {minimumFractionDigits: 2});
  const group = t => `<tr><th colspan="4">${T(t)}</th></tr>`;
  const hours = [desk && T`Desk: every day, ${desk[0]} to ${desk[1]}.`, only && T(only), machine && (machine[1] === '24:00' ? T('Ticket machine: day and night.') : T`Ticket machine: every day, ${machine[0]} to ${machine[1]}.`)].filter(Boolean).join(' ');
  return `<p>${hours}</p>` + (now ? `<h3>${T`${T(PASS_SEASON_NAMES[now[2]])}, until ${dated(now[1])}`}</h3>
    <table><tr><th>${T('Euros')}</th><th>${T('Adult')}</th><th>${T('Youth')}</th><th>${T('Child')}</th></tr>${Object.keys(PASSES.prices).map((n, i, all) => `${!PASS_FROM.length ? '' : !i ? group('Obergurgl-Hochgurgl only, lowest prices') : PASS_FROM.includes(all[i - 1]) && !PASS_FROM.includes(n) ? group('Every ski area in the Ötztal') : ''}<tr><td>${T(n)}</td>${prices[n][now[2]].map(v => `<td>${eur(v)}</td>`).join('')}</tr>`).join('')}</table>
    ${PASS_NOTES.map(n => `<p class="small">${T(n)}</p>`).join('')}
    <p class="small">${T`Youth: born ${years('youth')}. Child: born ${years('child')}. Bring a photo ID for these. Born ${years('small')}: 2 euros a day. From 75 years: child price.`}</p>` : `<p>${T('No prices for today in the app.')}</p>`) +
    `<p class="small">${T`Prices as of ${dated(read)}, opening hours as of ${dated(PASS_READ)}. They can change.`} <a href="${PASS_LIST}">${T`All prices on ${RESORT.site}`}</a></p>` + (day > SNOW_CARD.until ? '' : `<h3>${T('Season pass for all of Tirol')}</h3>
    <p>${T`Snow Card Tirol: more than 90 ski areas in Tirol, with Sölden and Obergurgl-Hochgurgl. Valid until ${dated(SNOW_CARD.until)}.`}</p>
    <table><tr><th>${T('Euros')}</th><th>${T('Adult')}</th><th>${T('Youth')}</th><th>${T('Child')}</th></tr><tr><td>${T('Whole season')}</td>${SNOW_CARD.price.map(v => `<td>${eur(v)}</td>`).join('')}</tr></table>
    <p class="small">${T`Here youth means born ${SNOW_CARD.youth}, child born ${SNOW_CARD.child}. Born later: free. It is not sold online. Prices as of ${dated(SNOW_CARD.read)}.`} <a href="${SNOW_CARD.site}">${T('Points of sale and terms on snowcard.tirol.at')}</a></p>`);
}
function renderCard(o) {
  $('cardHead').innerHTML = `${badge(o)}<h2>${esc(title(o))}<span>${o.poi ? sub(o) : o.lift ? LIFT[o.row.type] : o.kind === 's' ? COLOURS.s : T`${COLOURS[o.kind]} run`}</span></h2>`;
  let h = '';
  if (o.lift) {
    const r = o.row, [a, b] = r.pts;
    h += (r.seats || /Innerwald/.test(o.name) ? `<p>${[r.seats && (r.type === 'chair_lift' ? T`${r.seats} per chair.` : T`${r.seats} per cabin.`), /Innerwald/.test(o.name) && T('Serves the village beginner area.')].filter(Boolean).join(' ')}</p>` : '') + `<dl class="facts"><div><dt>${T('Ride')}</dt><dd>${T`${liftMin(r)} min`}</dd></div><div><dt>${T('Length')}</dt><dd>${fmt(r.len)}</dd></div><div><dt>${T('From')}</dt><dd>${T`${a.z} m`}</dd></div><div><dt>${T('To')}</dt><dd>${T`${b.z} m`}</dd></div></dl>${r.min ? '' : `<p class="small">${T('Ride time is estimated from its length.')}</p>`}`;
  } else if (!o.poi) {
    const n = NOTES[o.key], tot = sum(o.h);
    h += waysText(o) + `<p>${esc(o.text)}</p>` + (o.tags.length ? `<p class="tags">${o.tags.map(t => `<span>${T(TAGS[t][0])}</span>`).join('')}</p>` : '') +
      `<dl class="facts"><div><dt>${T('All sections')}</dt><dd>${fmt(o.len)}</dd></div><div><dt>${T('Top')}</dt><dd>${T`${o.top} m`}</dd></div><div><dt>${T('Bottom')}</dt><dd>${T`${o.low} m`}</dd></div><div><dt>${T('Steepest')}</dt><dd>${o.max}%</dd></div></dl>` +
      `<div class="bands" role="img" aria-label="${o.h.map((v, i) => T`${Math.round(v / tot * 100)}% of the run is ${BANDS[i]}`).join(', ')}">${o.h.map((v, i) => v / tot > .02 ? `<i style="flex:${v};background:${BAND_COLOR[i]}"></i>` : '').join('')}</div><p class="small key">${o.h.map((v, i) => v / tot > .02 ? `<span><i style="background:${BAND_COLOR[i]}"></i>${BANDS[i]}</span>` : '').join('')}</p>` +
      (o.kind === 's' && !HOSTED ? `<p class="small warn">${avalancheLine()}</p>` : '') +
      (n ? `<p class="small">${esc(T(n[0]))}${n[1] ? ` (${esc(n[1])})` : ''}</p>` : '') + (o.check ? `<p class="small warn">${esc(o.check)}</p>` : '');
  }
  h = `<div class="acts"><button class="primary" data-act="to">${T('Route here')}</button><button data-act="from">${T('Start here')}</button>${o.poi ? '' : `<button data-act="closed" aria-pressed="${closed.has(o.key)}">${T(closed.has(o.key) ? 'Closed today' : 'Mark closed')}</button>`}</div>${o.see ? `<p>${esc(o.text)}</p><p class="small">${T`Source: ${esc(o.src)}`}</p>` : o.pass ? passText(o.pass) : o.poi && !o.stay && o.kind !== 'wc' && !HOSTED ? `<p class="small">${hutLine(o) ? T`${hutLine(o)}, when last checked` : T('Opening hours unknown: not on the resort’s list, or not loaded today')}</p>` : ''}${o.poi || HOSTED ? '' : `<p id="cardStatus" class="small">${statusLine(o.key)}</p>`}` + h;
  $('cardBody').innerHTML = h;
}
// Status changed while a card is open: change the words, keep the buttons where they are
function cardStatus() {
  const b = document.querySelector('#card [data-act=closed]'); if (!b || !selected) return;
  const c = closed.has(selected); b.setAttribute('aria-pressed', c); b.textContent = T(c ? 'Closed today' : 'Mark closed');
  document.querySelector('#cardHead .badge').classList.toggle('off', c);
  if ($('cardStatus')) $('cardStatus').textContent = statusLine(selected);
}
$('cardBody').onclick = e => {
  const act = e.target.closest('[data-act]')?.dataset.act, o = selected && item(selected);
  if (!act || !o) return;
  if (act === 'closed') {
    const c = !closed.has(o.key);
    if (c === (live?.states[o.key] === 'closed')) delete marks[o.key]; else marks[o.key] = c;
    store.set('marks', {day: today(), keys: marks}); applyStatus(); cardStatus(); if (plan.from && plan.to) updateRoute(); redraw(); return;
  }
  plan[act] = endpoint(o.key, act);
  if (act === 'to' && !plan.from) plan.from = gpsPoint() || null;
  select(null); openRoute();
};

// ---------- Find and filter ----------
const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/ß/g, 'ss').toLowerCase();
let choosing = null;                                     // 'from', 'to', 'home' or 'tour' (where the tour starts) while picking a route point
const strip = o => { const n = sum(o.h) || 1; return `<span class="strip" aria-hidden="true">${o.h.map((v, i) => v / n > .02 ? `<i style="flex:${v};background:${BAND_COLOR[i]}"></i>` : '').join('')}</span>`; };
function results() {
  const q = plain($('q').value.trim());
  const all = [...guide.values()].filter(g => (g.label || g.name) && !(choosing && g.lift && small(g.row))).concat(pois).filter(o => q ? o.see ? plain(`${o.name} ${o.see.tag} ${sub(o)} ${o.text}`).includes(q) : o.stay ? q.split(/\s+/).every(w => plain(`${o.name} ${o.about} ${o.other}`).includes(w)) : plain(`${o.label || ''} ${o.name || ''} ${title(o)}${o.pass ? ' ski pass skipass skypass ticket kassa скіпас скипас квиток каса' : ''}`).includes(q) : inTab(o) && (choosing || tab !== 'runs' || passes(o)));
  const rank = o => o.see ? 0.5 : o.pass && !q ? 1 : o.stay ? choosing === 'home' ? -1 : 3 : o.poi ? 2 : o.lift ? 1 : 0, exact = o => q && plain(o.label || '') === q ? 0 : 1;
  all.sort((a, b) => exact(a) - exact(b) || rank(a) - rank(b) || (a.label || a.name).localeCompare(b.label || b.name, 'de', {numeric: true}));
  const quick = choosing && !q ? [...(choosing === 'to' ? [home ? `<li><button data-quick="home"><span class="badge" style="--c:#10202b">${icon('hut')}</span><span>${T('Home')}<span>${esc(home.name)}</span></span></button></li>` : '', `<li><button data-quick="sethome"><span class="badge" style="--c:#48606f">${icon('hut')}</span><span>${T(home ? 'Change home' : 'Set your home')}<span>${T('Your hotel, or the lift near it')}</span></span></button></li>`] : []), ...(choosing === 'tour' && home ? [`<li><button data-quick="home"><span class="badge" style="--c:#10202b">${icon('hut')}</span><span>${T('Home')}<span>${esc(home.name)}</span></span></button></li>`] : []), ...((choosing === 'from' || choosing === 'tour') && !HOSTED ? [`<li><button data-quick="gps">${`<span class="badge" style="--c:${COLOR.b}">${icon('loc')}</span>`}<span>${T('My position')}</span></button></li>`] : []), `<li><button data-quick="tap"><span class="badge" style="--c:#10202b">${icon('tap')}</span><span>${T('Tap a point on the map')}</span></button></li>`, ...START_POINTS.map(([n, l]) => `<li><button data-lift="${l}"><span class="badge sq" style="--c:${COLOR.L}">${l.length > 4 ? icon('lift') : l}</span><span>${n}</span></button></li>`)] : [];
  if (!choosing && q.length > 2) for (const k of OTHERS) if (plain(RESORTS[k].name + ' ' + RESORTS[k].words).includes(q)) quick.push(`<li><button data-place="${k}"><span class="badge" style="--c:#10202b">${icon('walk')}</span><span>${T(RESORTS[k].title)}<span>${T('Open the map of this ski area')}</span></span></button></li>`);
  $('q').placeholder = T(choosing === 'home' ? 'Type your hotel’s name' : 'Run, lift, hut or hotel');
  $('results').innerHTML = quick.join('') + (all.map(o => `<li><button data-key="${esc(o.key)}"${closed.has(o.key) ? ' class="off"' : ''}>${badge(o)}<span>${esc(title(o))}<span>${esc(sub(o))}${closed.has(o.key) ? ' · ' + T('Closed today') : o.poi && hutLine(o) ? ' · ' + hutLine(o) : ''}</span></span>${o.h ? strip(o) : ''}</button></li>`).join('') || `<li><p>${T(choosing === 'home' ? 'Nothing matches. Try part of the name, or clear the search and tap your hotel on the map.' : 'Nothing matches. Try a run number like 13, or the name of a lift, hut or hotel.')}</p></li>`);
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', !q && b.dataset.tab === tab);
  $('filterNote').hidden = !!choosing || !!q || tab !== 'runs' || !filtering();
}
const KIND_NAME = {b: 'Blue#many', r: 'Red#many', k: 'Black#many', s: 'Ungroomed routes', poi: 'Food & WC'}; each(KIND_NAME);
const dot = k => COLOR[k] ? `<i style="background:${COLOR[k]}"></i>` : '';
function runCount() { return [...guide.values()].filter(o => !o.lift && passes(o)).length; }
const chip = (g, v) => `<button data-${g}="${v}" aria-pressed="${g === 'k' ? flt.what === v : flt.tags.has(v)}">${g === 'k' ? dot(v) + KIND_NAME[v] : T(TAGS[v][0])}</button>`;
// The pills are built once and only change state, so the row never moves under the finger
$('fKinds').innerHTML = ['b', 'r', 'k', 's', 'poi'].map(k => chip('k', k)).join('');
$('fTags').innerHTML = Object.keys(TAGS).filter(t => t !== 'route').map(t => chip('t', t)).join('');
$('fHide').innerHTML = Object.keys(HIDE).map(k => `<button data-h="${k}">${HIDE[k]}</button>`).join('');
function renderQuick() {
  for (const b of $('fHide').children) b.setAttribute('aria-pressed', hidden.has(b.dataset.h));
  const on = flt.tags.size + (flt.what !== 'all') + hidden.size, n = runCount();
  for (const b of document.querySelectorAll('#fKinds button, #fTags button')) b.setAttribute('aria-pressed', b.dataset.k ? flt.what === b.dataset.k : flt.tags.has(b.dataset.t));
  $('openFilter').classList.toggle('on', on > 0); $('openFilter').setAttribute('aria-label', on ? T`Filters, ${on} on` : T('Filters')); $('filterCount').textContent = on || '';
  $('fHelp').textContent = T(flt.tags.size ? TAGS[[...flt.tags].at(-1)][1] : 'Pick one or more. Gradients are measured, not guessed.');
  $('fShow').textContent = flt.what === 'poi' ? T('Show food and toilets') : filtering() ? n ? T`Show ${n} run${n === 1 ? '' : 's'}` : T('No runs match') : T(hidden.size ? 'Show the map' : 'Show all runs'); $('fShow').disabled = !n && flt.what !== 'poi'; $('fClear').disabled = !on;
}
const clearAll = () => { flt.what = 'all'; flt.tags.clear(); applied(); };
function setWhat(k) { flt.what = flt.what === k ? 'all' : k; if (flt.what === 'L' || flt.what === 'poi') flt.tags.clear(); applied(); }
function toggleTag(t) { flt.tags.has(t) ? flt.tags.delete(t) : flt.tags.add(t); if (flt.what === 'L' || flt.what === 'poi') flt.what = 'all'; applied(); }
$('openFilter').onclick = () => $('filter').showModal();
$('fKinds').onclick = $('fTags').onclick = e => { const b = e.target.closest('button'); if (b) b.dataset.k ? setWhat(b.dataset.k) : toggleTag(b.dataset.t); };
$('fHide').onclick = e => { const k = e.target.closest('button')?.dataset.h; if (!k) return; hidden.has(k) ? hidden.delete(k) : hidden.add(k); store.set('hidden', [...hidden]); renderQuick(); redraw(); };
$('fClear').onclick = () => { hidden.clear(); store.set('hidden', []); clearAll(); };
$('fShow').onclick = () => { $('filter').close(); select(null); const L = lines.filter(l => !l.r.lift && passes(guide.get(l.key))); if (L.length && filtering()) fit(L.flatMap(l => l.pts), 100); };
function openSearch(which = null) { choosing = which; tab = which ? 'lifts' : 'runs'; $('q').value = ''; $('searchTitle').textContent = T(which === 'from' ? 'Start from' : which === 'to' ? 'Go to' : which === 'home' ? 'Your hotel or lift' : which === 'tour' ? 'Tour starts from' : 'Explore'); results(); $('jump').hidden = document.querySelector('#search .resorts').hidden = !!which; $('search').showModal(); $('results').scrollTop = 0; if (!which) $('search').focus(); }
$('openSearch').onclick = () => openSearch();
$('q').oninput = () => { results(); $('results').scrollTop = 0; };
$('q').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('q').blur(); } };
$('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.tab; $('q').value = ''; results(); $('results').scrollTop = 0; } };
$('filterNote').onclick = clearAll;
function applied() { results(); renderQuick(); redraw(); }
$('results').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.quick === 'sethome') { choosing = 'home'; tab = 'lifts'; $('searchTitle').textContent = T('Your hotel or lift'); results(); $('results').scrollTop = 0; return; }
  if (b.dataset.place) return openResort(b.dataset.place);
  $('search').close();
  if (!choosing) return select(b.dataset.key, true);
  const w = choosing; choosing = null;
  if (b.dataset.quick === 'tap') { picking = w; routeSheet.hide(); tourSheet.hide(); toast(T(w === 'from' || w === 'tour' ? 'Tap your starting point' : w === 'home' ? 'Zoom in and tap your hotel' : 'Tap where you want to go'), 0); return; }
  if (w === 'tour' && b.dataset.quick) {
    if (b.dataset.quick === 'home') setPlace(w, homePoint());
    else { store.set('tourStart', tourStart = {gps: true}); if (watch == null || watch === -1) startGps(); if (!gpsPoint()) toast(T('Waiting for GPS. It works best with a clear view of the sky.')); }
    return openTour();
  }
  if (b.dataset.quick === 'home') { plan.to = homePoint(); return openRoute(); }
  if (b.dataset.quick === 'gps') { plan.from = gpsPoint() || {gps: true, waiting: true, name: T('My position')}; if (watch == null || watch === -1) startGps(); return openRoute(); }
  setPlace(w, endpoint(b.dataset.key || lines.find(l => l.r.lift && l.label === b.dataset.lift).key, w)); picked(w);
};
const picked = w => w === 'tour' || w === 'home' && plan.tour ? openTour() : openRoute();
function setPlace(w, p) {
  if (w === 'tour') { const s = reachable(p, false); store.set('tourStart', tourStart = {x: s.x, y: s.y, name: s.name}); return; }
  if (w !== 'home') { plan[w] = p; return; }
  home = {x: p.x, y: p.y, name: p.name}; store.set('home', home); homeAt = 0; warned = {}; plan.to = homePoint(); watchHome(); redraw();
}
$('search').addEventListener('close', () => { if (choosing) { choosing = null; } });

// ---------- Route planner ----------
const plan = {from: null, to: null, level: store.get('level') ?? 1, route: null, draw: [], need: null};
let board = !!store.get('board');
$('boardBtn').setAttribute('aria-pressed', board);
$('boardBtn').onclick = () => { board = !board; store.set('board', board); $('boardBtn').setAttribute('aria-pressed', board); updateRoute(); };
const gpsPoint = () => me && me.inside ? {...toMetres(me.x, me.y), gps: true, name: T('My position')} : null;
// A run is reached at its top. A lift is reached at its lower station, and left at its upper one.
function endpoint(key, which) {
  const o = item(key);
  if (o.see) return {...stopEnds(o.see, ROWS_P)[0], name: o.name, key};
  if (o.poi) { const p = {...toMetres(o.x, o.y), name: o.name, key}; return (o.stay || o.pass) && which !== 'home' ? reachable(p, which === 'to') : p; }
  if (o.lift) { const [a, b] = o.row.pts, low = a.z <= b.z ? a : b; return {x: low.x, y: low.y, name: T`${title(o)}, lower station`, key}; }
  const main = o.rows.filter(r => r.len >= 150), r = (main.length ? main : o.rows).reduce((a, b) => b.pts[0].z > a.pts[0].z ? b : a);
  // As a destination, the first 200 m of any upper start will do, since lifts often join just below it
  const alts = (main.length ? main : o.rows).filter(q => r.pts[0].z - q.pts[0].z <= 60).flatMap(q => q.pts.filter((p, i) => !i || (p.d <= 200 && q.pts[0].z - p.z <= 25)).map(p => ({x: p.x, y: p.y})));
  return {alts: which === 'to' ? alts : null, x: r.pts[0].x, y: r.pts[0].y, name: T`${title(o)}, near the top`, key};
}
// ---------- Home ----------
// Your hotel, or the lift next to it. Kept on this phone only.
let home = store.get('home'), homeBy = null;
const inDay = () => { const d = new Date(); return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds(); }, hhmm = s => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
const SPARE = 600;                                       // seconds to spare, since route times are estimates
function homePoint() {
  return {...reachable(home, true), home: true};
}
function reachable(p, end) {                             // too far from any run or lift: use the nearest lift
  const far = l => Math.hypot(l.pts[0].x - p.x, l.pts[0].y - p.y), l = graph.lifts.filter(l => !small(l)).reduce((a, b) => far(b) < far(a) ? b : a);
  if (snap(graph, p, end, () => true).length && (end || findRoute(graph, p, {x: l.pts[1].x, y: l.pts[1].y}, {level: 3}))) return p;   // next to the end of a run, but with no lift near, is no start
  return {x: l.pts[0].x, y: l.pts[0].y, name: T`${title(guide.get(l.key))}, ${fmt(far(l))} from ${p.name}`};
}
const wayHome = from => latestLeave(leave => findRoute(graph, from, homePoint(), {level: plan.level, closed, board, leave, last: lastRide}), inDay());
function homeNote() {
  const h = plan.home, l = h?.lift;
  return (!h ? `<p class="warn">${T('<b>Too late today to catch every lift on this way.</b> Below is the way when the lifts run.')}</p>` :
    h.any ? `<p>${T('<b>No lift needed.</b> Be down before the runs close. The signs say when.')}</p>` :
    `<p>${T`<b>Leave by ${hhmm(Math.max(inDay(), h.leave - SPARE))}</b> to catch ${esc(l.label || '')} ${esc(l.name)}, last ride ${T(h.down ? 'down' : 'up')} ${hhmm(h.last)}. That is with ${T(h.leave - SPARE > inDay() ? '10 minutes' : 'less than 10 minutes')} to spare.`}</p>`) +
    `<p class="small">${T`Lift times: ${RESORT.site}, ${T(TIMES_READ)}. They change during the season, so check the sign at the lift.`}</p>`;
}
let homeAt = 0, warned = {}, quietUntil = 0;
function watchHome() {                                   // once a minute while GPS is on
  if (!home || !me?.inside || Date.now() - homeAt < 60000) return;
  homeAt = Date.now();
  const h = wayHome(gpsPoint()); homeBy = h?.lift ? h : null; showStatus();
  const left = homeBy ? homeBy.leave - SPARE - inDay() : Infinity, step = left <= 0 ? 'now' : left <= 600 ? '10' : left <= 1800 ? '30' : '';
  if (step && warned[step] !== today()) { warned[step] = today(); quietUntil = 0; toast(step === 'now' ? T`Head home now to catch ${homeBy.lift.label || homeBy.lift.name}.` : T`Head home by ${hhmm(homeBy.leave - SPARE)} to catch ${homeBy.lift.label || homeBy.lift.name}, last ride ${hhmm(homeBy.last)}.`, 15000); quietUntil = Date.now() + 15000; }
}
function drawSteps(steps) {
  plan.draw = [];
  for (const s of steps) {
    const pts = s.pts.map(toWorldXY), path = new Path2D(); let len = 0;
    pts.forEach((p, i) => i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1]));
    plan.draw.push({s, pts, path, len: pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0), cum: pts.map((p, i) => i ? len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), walk: s.walk, lift: s.row?.lift, color: s.walk ? '#10202b' : s.row.lift ? COLOR.L : COLOR[s.row.kind], label: s.walk ? '' : s.row.label || s.row.name || ''});
  }
}
function compute(quiet) {
  plan.route = null; plan.need = null; plan.draw = []; plan.home = plan.tour = null;
  if (plan.from?.gps) plan.from = gpsPoint() || plan.from;
  if (plan.from && plan.to && !plan.from.waiting) {
    if (plan.to.home) plan.home = wayHome(plan.from);
    const timed = plan.home ? {leave: inDay(), last: lastRide} : {};
    const leg = plan.to.leg, first = leg?.run ? leg.level : plan.level, search = (t, lv, shut) => findRoute(graph, plan.from, t, {level: lv, closed: shut, board, ...timed});
    for (let lv = first; lv <= 3; lv++) {
      const r = (plan.to.alts || [plan.to]).map(t => ({t, r: leg?.run && search(t, lv, new Set([...closed, ...graph.lifts.map(l => l.key)])) || search(t, lv, closed)})).filter(c => c.r).reduce((a, b) => !a || b.r.sec < a.r.sec ? b : a, null)?.r;
      if (r) { if (lv === first) plan.route = r; else plan.need = lv; break; }
    }
    if (plan.route) drawSteps(plan.route.steps);
  }
  renderRoute(); if (!quiet) redraw();
}
const NEED = ['', ...['red runs', 'black runs', 'ungroomed routes'].map(n => T(n))];
function profile(r) {
  let d = 0; const P = []; r.steps.forEach(s => s.pts.forEach((p, i) => { if (i) d += Math.hypot(p.x - s.pts[i - 1].x, p.y - s.pts[i - 1].y); P.push([d, p.z, s]); }));
  const zs = P.map(p => p[1]), lo = Math.min(...zs), hi = Math.max(...zs), X = v => v / (d || 1) * 300, Y = v => 46 - (v - lo) / (hi - lo || 1) * 42;
  const segs = r.steps.map(s => `<polyline points="${P.filter(p => p[2] === s).map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ')}" stroke="${s.walk ? '#10202b' : s.row.lift ? COLOR.L : COLOR[s.row.kind]}"/>`).join('');
  return `<div class="prof"><svg viewBox="0 0 300 50" preserveAspectRatio="none" role="img" aria-label="${T`Height along the route, from ${lo} to ${hi} metres`}">${segs}</svg><span>${T`${Math.round(hi)} m`}</span><span>${T`${Math.round(lo)} m`}</span></div>`;
}
let nowStep = -1;
function routeWarnings(r) {
  const names = keys => [...new Set(keys)].map(k => low(title(guide.get(k)))).join(', ');
  const ends = [plan.from.key, plan.to.key].filter(k => closed.has(k)), unknown = live ? r.steps.filter(s => s.row && !live.states[s.row.key] && !(s.row.key in marks)).map(s => s.row.key) : [];
  return (!HOSTED && r.steps.some(s => s.row?.kind === 's') ? `<p class="small warn">${T('This way uses an ungroomed route.')} ${avalancheLine()}</p>` : '') + (ends.length ? `<p class="small warn">${T`Closed today: ${esc(names(ends))}.`}</p>` : '') + (unknown.length ? `<p class="small warn">${T`Not on the resort’s list, so check the signs: ${esc(names(unknown))}.`}</p>` : '');
}
function renderRoute() {
  const leg = plan.to?.leg; $('tourBar').hidden = !leg;
  if (leg) { $('tourNow').innerHTML = `${esc(leg.title)}<span>${esc(leg.note)}</span>`; $('tourNext').textContent = leg.button; $('tourPrev').disabled = !trip?.past.length; }
  $('fromBtn').textContent = plan.from ? plan.from.name : T('Choose a start'); $('toBtn').textContent = plan.to ? plan.to.name : T('Choose a destination');
  for (const b of $('levels').children) b.setAttribute('aria-pressed', +b.dataset.l === plan.level);
  const r = plan.route; let h = ''; $('openHome').hidden = !!r || !!leg; $('openTour').hidden = !STOPS.length || !!r || !!leg; $('homeText').innerHTML = `${T(home ? 'Change home' : 'Set your home')}<span>${home ? esc(home.name) : T('Your hotel, or the lift near it')}</span>`;
  $('routeTitle').innerHTML = r ? `${mins(r.sec)}<span>${[r.lifts && T`${r.lifts} lift${r.lifts > 1 ? 's' : ''}`, r.ski > 30 && T`${fmt(r.ski)} skiing`, r.walk > 30 && T`${fmt(r.walk)} on foot`].filter(Boolean).join(' · ')}</span>` : `${T('Plan a route')}<span>${T('Lifts and runs, by difficulty')}</span>`;
  if (r) {
    const steep = r.steps.filter(s => s.row && !s.row.lift).reduce((a, s) => Math.max(a, steepest(withD(s.pts))), 0);
    h = (plan.to.home ? homeNote() : '') + profile(r) + '<ol>' + r.steps.map((s, i) => {
      const cls = i === nowStep ? ' class="now"' : '';
      if (s.walk) return `<li${cls}><span class="badge" style="--c:#48606f">${icon('walk')}</span><span>${T`Walk or push ${fmt(Math.max(10, s.len))}`}</span></li>`;
      const o = guide.get(s.row.key);
      if (s.row.lift) return `<li${cls}>${badge(o)}<span>${s.down ? T`Ride down ${esc(title(o))}` : T`Take ${esc(title(o))}`}<span>${T`${LIFT[s.row.type]}, ${T(s.down ? 'down' : 'up')} ${Math.round(s.down ? s.drop : s.up)} m, ${mins(s.sec)} with boarding`}</span></span></li>`;
      return `<li${cls}>${badge(o)}<span>${T`Ski ${esc(low(title(o)))} for ${fmt(s.len)}`}<span>${T`${COLOURS[s.row.kind]}, down ${Math.round(s.drop)} m`}</span></span></li>`;
    }).join('') + '</ol>' + (board ? `<p class="small">${r.flat > 100 ? T`Longest flat on this way: about ${r.flat} m, even when avoiding flats.` : T('No flat longer than 100 m on this way.')}</p>` : '') + (steep >= 1 ? `<p class="small">${T`Steepest 100 m on the way drops ${Math.round(steep)} m.`}</p>` : '') + (Math.max(r.offStart, r.offEnd) > 80 ? `<p class="small warn">${T('The start or destination is away from the mapped runs. Check how you get there.')}</p>` : '') + `<p class="small">${T('Times are estimates without queues.')} ${live ? T`It avoids what the resort listed as closed at ${resortTime()} and what you marked.` : T('The route does not know what is closed unless you mark it.')} ${T('Last lifts usually run until about 16:00.')}</p>` + routeWarnings(r);
  } else if (plan.from?.waiting) h = `<p>${T('Waiting for GPS. It works best with a clear view of the sky.')}</p>`;
  else if (plan.from && plan.to) h = plan.need ? `<p>${T(plan.level ? 'There is no way there on the runs you allowed.' : 'There is no way there on blue runs only.')} ${T`It needs ${NEED[plan.need]}.`}</p><button class="primary" id="allow">${T`Allow ${NEED[plan.need]}`}</button>` : `<p>${T(closed.size ? 'No route found that avoids the closed lifts and runs.' : 'No route found.')} ${T(/E64|Seiterj/.test(plan.to.name + plan.from.name) ? 'The last stretch of run to the Seiterjöchl lift (E64) is missing from the map data.' : 'One end may be too far from a mapped run or lift.')}</p>`;
  $('routeBody').innerHTML = h;
  const al = $('allow'); if (al) al.onclick = () => { plan.level = plan.need; store.set('level', plan.level); openRoute(); };
}
function markStep() {
  const li = document.querySelectorAll('#routeBody li'); li.forEach((l, i) => l.classList.toggle('now', i === nowStep));
  const b = $('route').querySelector('.body'), l = li[nowStep];
  if (l && b.scrollTop > 0) { const y = l.offsetTop - b.offsetTop; if (y < b.scrollTop || y > b.scrollTop + b.clientHeight - 90) b.scrollTo({top: y - 80, behavior: calm.matches ? 'auto' : 'smooth'}); }
}
const withD = pts => { let d = 0; return pts.map((p, i) => ({z: p.z, d: i ? d += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0})); };
function showRoute() { routeSheet.show(plan.route && !WIDE.matches ? 1 : -1); if (plan.route) fit(plan.draw.flatMap(s => s.pts), routeSheet.height, 80); }
// Difficulty or direction changed: keep the panel where it is
function updateRoute() { nowStep = -1; compute(); routeSheet.refresh(); if (plan.route && (WIDE.matches || routeSheet.height < H * .6)) fit(plan.draw.flatMap(s => s.pts), routeSheet.height, 80); }
function openRoute() { select(null); document.body.classList.add('routing'); nowStep = -1; compute(); if (plan.route) { reveal = 0; revealAt = performance.now(); } showRoute(); }
function closeRoute() { routeSheet.hide(); tourSheet.hide(); plan.tour = null; document.body.classList.remove('routing'); plan.route = null; plan.draw = []; plan.from = plan.to = null; toast(''); redraw(); }
$('openRoute').onclick = () => { if (!plan.from) plan.from = gpsPoint(); openRoute(); };
$('fromBtn').onclick = () => openSearch('from'); $('toBtn').onclick = () => openSearch('to');
$('swap').onclick = () => { [plan.from, plan.to] = [plan.to, plan.from]; if (plan.to?.gps) plan.to = {...plan.to, gps: false}; for (const w of ['from', 'to']) if (plan[w]?.key) plan[w] = endpoint(plan[w].key, w); updateRoute(); };
$('levels').onclick = e => { const b = e.target.closest('button'); if (!b) return; plan.level = +b.dataset.l; store.set('level', plan.level); updateRoute(); };

// ---------- Must-see tour ----------
let skip = new Set(store.get('tourSkip') || []), tourStart = store.get('tourStart'), tourTime = null, trip = null;   // trip: a started tour, {day, done, at, legs, i, past}, past: the steps before this one, for Back
{ const s = store.get('trip'); if (s?.day === today()) trip = s; }
const saveTrip = () => store.set('trip', trip);
$('tourLevels').innerHTML = $('levels').innerHTML;
$('tourStops').innerHTML = STOPS.map(s => `<li><button data-id="${s.id}"><span class="badge sq" style="--c:#10202b">${T(s.tag)}</span><span>${esc(T(s.name))}<span>${esc(T(s.text))}${s.level === 2 ? ' ' + T('Needs black runs.') : ''}</span></span><b></b></button></li>`).join('');
const via = r => r.steps.filter(s => s.row?.label).map(s => s.row.lift || !/^\d/.test(s.row.label) ? s.row.label : T`run ${s.row.label}`).filter((v, i, a) => v !== a[i - 1]).join(', ');
function tourPlan() {
  const now = inDay(), at = tourTime ?? (now >= secs('08:00') && now < secs('15:00') ? now : secs('08:30')), isToday = at >= now - 300, going = isToday && trip?.done.length, own = !going && tourStart, gps = (isToday || own?.gps) && gpsPoint();
  const base = () => { const p = home ? homePoint() : lines.find(l => l.label === 'C30').r.pts[0]; return {x: p.x, y: p.y, name: home ? p.name : T`${'Giggijochbahn'}, lower station`}; }, start = own && !own.gps ? {...own} : gps ? {...gps, gps: false} : going && trip.at || base();
  const low = lines.find(l => l.label === 'A10').r.pts[0], end = home ? homePoint() : {x: low.x, y: low.y, name: T`${'Gaislachkoglbahn I'}, lower station`}, done = isToday && trip ? trip.done : [];
  const p = planTour(graph, ROWS_P, {start, end, leave: at, level: plan.level, board, closed: isToday ? new Set(closed) : new Set(), stops: STOPS.map(s => s.id).filter(id => !skip.has(id) && !done.includes(id))});
  return {...p, start, end: end, back: p.end, isToday, done};
}
const stopPos = i => i.stop.pos ? toMetres(...project(...i.stop.pos)) : i.a;
function tourGroups(p) {                                   // stops at one station count as one leg
  const out = []; p.items.forEach((i, n) => { const g = out.at(-1); if (g && !i.run && !g.items.at(-1).run && !i.way.steps.length) g.items.push(i); else out.push({items: [i], n}); }); return out;
}
function renderTour() {
  const p = plan.tour = tourPlan(), g = tourGroups(p), steps = [...p.items.flatMap(i => [...i.way.steps, ...(i.run?.steps || [])]), ...(p.home?.steps || [])];
  p.groups = g; p.pins = g.map(q => ({p: stopPos(q.items[0]), t: q.n + 1 + (q.items.length > 1 ? '+' : '')})).filter((q, i, all) => !all.slice(0, i).some(o => Math.hypot(o.p.x - q.p.x, o.p.y - q.p.y) < 200));   // the first pin stands for its neighbours
  plan.from = {...p.start}; plan.to = {...p.end}; plan.route = steps.length ? {steps} : null; plan.need = null; drawSteps(steps);
  const ski = steps.filter(s => s.row && !s.row.lift).reduce((a, s) => a + s.len, 0), n = p.items.length, why = {level: T('Needs a harder run level'), closed: T('Cannot be reached: a lift or run is closed'), time: T('Does not fit in the time left')};
  $('tourTitle').innerHTML = `${T('Must-see tour')}<span>${n ? T`${n} stop${n > 1 ? 's' : ''} · ${hhmm(p.leave)} to ${hhmm(p.back)} · ${fmt(ski)} skiing` : T('No stop fits this plan')}</span>`;
  $('tourGo').disabled = !n; $('tourGo').textContent = T(p.done.length ? 'Continue the tour' : p.isToday ? 'Start the tour' : 'Show the way, stop by stop');
  $('tourFrom').textContent = T`Starts at ${p.start.name.replace(T`${''}, lower station`, '')}`;
  $('tourHome').textContent = home ? T`Ends at ${p.end.name}` : T('Ends at Gaislachkoglbahn. Set hotel');
  if (document.activeElement !== $('tourTime')) $('tourTime').value = hhmm(p.leave);
  for (const b of $('tourLevels').children) b.setAttribute('aria-pressed', +b.dataset.l === plan.level);
  for (const b of $('tourStops').querySelectorAll('button')) { const on = !skip.has(b.dataset.id); b.setAttribute('aria-pressed', on); b.querySelector('b').textContent = T(on ? 'Visit' : 'Skip'); }
  const row = (c, a, b) => `<li><span class="badge sq" style="--c:${c[1]}">${c[0]}</span><span>${esc(a)}<span>${esc(b)}</span></span></li>`, ink = '#10202b', soft = '#66747d';
  $('tourBody').innerHTML = `<p class="small">${p.isToday ? live ? T`For today. It avoids what the resort listed as closed at ${resortTime()} and what you marked.` : T('For today. The resort’s status is not loaded, so closed lifts are not known.') : T('For another day, so it ignores what is closed today. Open it again in the morning.')}</p>` +
    (n ? '<ol>' + row(['A', soft], p.start.name, T`Leave at ${hhmm(p.leave)}`) + p.items.map((i, k) => row([k + 1, ink], T(i.stop.name), T`${hhmm(i.arrive)} to ${hhmm(i.done)}` + (via(i.way) ? T`. Way: ${via(i.way)}` : '') + (i.run ? T`. Then ski ${via(i.run)}, ${fmt(i.run.ski)}` : ''))).join('') + row(['B', soft], p.end.name, `${hhmm(p.back)}${via(p.home) ? T`. Way: ${via(p.home)}` : ''}`) + '</ol>' : '') +
    (p.done.length ? `<h3>${T('Done')}</h3><p>${esc(STOPS.filter(s => p.done.includes(s.id)).map(s => T(s.name)).join(', '))}</p><button id="tourReset">${T('Start over')}</button>` : '') +
    (p.left.length ? `<h3>${T('Left out')}</h3>` + Object.keys(why).filter(w => p.left.some(l => l.why === w)).map(w => `<p>${why[w]}: ${esc(p.left.filter(l => l.why === w).map(l => T(l.stop.name)).join(', '))}.</p>`).join('') : '') +
    `<p class="small">${T`Times are estimates without queues or breaks. 007 Elements takes about 1.5 hours and the walk up Schwarze Schneid 15 to 20 minutes, says the resort. Other visit times are our guess. Lift times: soelden.com, ${T(TIMES_READ)}. The tour is down by ${DAY_END}.`}</p>`;
  if ($('tourReset')) $('tourReset').onclick = () => { trip = null; saveTrip(); renderTour(); };
  redraw();
}
function openTour() {
  select(null); routeSheet.hide(); toast(''); document.body.classList.add('routing'); renderTour(); tourSheet.show(WIDE.matches ? -1 : 1);
  if (plan.route) fit(plan.draw.flatMap(s => s.pts), tourSheet.height, 80);
}
function tourLegs(p) {
  const legs = [], inside = new Set(STOPS.filter(s => p.done.includes(s.id)).flatMap(s => s.covers || [])), done = p.done.filter(id => !inside.has(id)).length, total = done + p.items.length; let at = p.start;
  for (const g of p.groups) {
    const i = g.items[0], a = done + g.n + 1, b = a + g.items.length - 1, names = g.items.map(q => T(q.stop.name)).join(', '), title = T`Stop ${b > a ? `${a}–${b}` : a} of ${total}: ${names}`, ids = g.items.flatMap(q => [q.stop.id, ...(q.stop.covers || [])]);
    const lift = i.run && i.stop.at && ROWS_P.find(r => r.lift && r.label === i.stop.at[0]), top = lift ? T`Top of ${lift.label} ${lift.name}` : i.run && T`Start of ${T(i.stop.name)}`;
    if (i.way.steps.length) legs.push({from: at, to: {...i.a, name: i.run ? top : names}, title, note: i.run ? lift ? T`First, get to the top of lift ${lift.label} ${lift.name}. The run starts there.` : T`First, get to the start of run ${i.stop.run}: point B on the map.` : T(i.stop.text), button: T(i.run ? 'I am at the start' : 'Done, next stop'), ids: i.run ? [] : ids});
    if (i.run) legs.push({from: {...i.a, name: top}, to: {...i.b, name: T`End of ${T(i.stop.name)}`}, title, note: T(i.stop.text), button: T('Done, next stop'), ids, run: true, level: i.stop.level ?? 0});
    else if (!i.way.steps.length) legs.at(-1)?.ids.push(...ids);
    at = {...g.items.at(-1).b, name: T(g.items.at(-1).stop.name)};
  }
  if (p.home.steps.length) legs.push({from: at, to: {...p.end}, title: T('All stops done. Now home'), note: T`Planned for ${hhmm(p.back)}.`, button: T('End the tour'), ids: []});
  return legs;
}
function showLeg() {
  const leg = trip.legs[trip.i]; saveTrip();
  if (!leg) { trip = null; saveTrip(); closeRoute(); return toast(T('Tour finished.'), 5000); }
  tourSheet.hide(); plan.tour = null; plan.from = trip.isToday && gpsPoint() || leg.from; plan.to = {...leg.to, leg}; openRoute();
}
$('openTour').onclick = openTour; $('openHome').onclick = () => openSearch('home');
$('tourGo').onclick = () => { const p = plan.tour; trip = {day: today(), done: p.done, at: p.start, isToday: p.isToday, legs: tourLegs(p), i: 0, past: p.done.length && trip.past || []}; if (p.isToday && (watch == null || watch === -1) && !HOSTED) startGps(); showLeg(); };
$('tourNext').onclick = () => {
  trip.past.push({done: trip.done, at: trip.at, legs: trip.legs, i: trip.i});
  const leg = trip.legs[trip.i++]; trip.done = [...new Set([...trip.done, ...leg.ids])]; trip.at = leg.to;
  if (trip.isToday && leg.ids.length && trip.i < trip.legs.length) {   // plan the rest again from here and now
    const p = tourPlan(); if (p.items.length) { p.groups = tourGroups(p); trip.legs = tourLegs(p); trip.i = 0; }
  }
  showLeg();
};
$('tourPrev').onclick = () => { Object.assign(trip, trip.past.pop()); showLeg(); };
$('tourTabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; for (const x of $('tourTabs').children) x.setAttribute('aria-pressed', x === b); $('tourPlan').hidden = b.dataset.tab !== 'plan'; $('tourStops').hidden = b.dataset.tab === 'plan'; };
$('tourStops').onclick = e => { const id = e.target.closest('button')?.dataset.id; if (!id) return; skip.has(id) ? skip.delete(id) : skip.add(id); store.set('tourSkip', [...skip]); renderTour(); };
$('tourLevels').onclick = e => { const b = e.target.closest('button'); if (!b) return; plan.level = +b.dataset.l; store.set('level', plan.level); renderTour(); };
$('tourTime').onchange = () => { const v = $('tourTime').value; if (v) { tourTime = secs(v); renderTour(); } };
$('tourHome').onclick = () => openSearch('home');
$('tourFrom').onclick = () => openSearch('tour');

// ---------- Position ----------
let me = null, watch = null, follow = false, offRoute = 0;
function setFollow(v) { follow = v; $('gps').setAttribute('aria-pressed', v); }
function onPos(p) {
  const c = p.coords, [x, y] = project(c.latitude, c.longitude), inside = c.latitude > BBOX.s && c.latitude < BBOX.n && c.longitude > BBOX.w && c.longitude < BBOX.e;
  const located = gpsPoint(); me = {x, y, inside, acc: c.accuracy, heading: c.speed > 1 && Number.isFinite(c.heading) ? c.heading : null};
  $('coords').textContent = T`Your position: ${c.latitude.toFixed(5)}, ${c.longitude.toFixed(5)} (within ${Math.round(c.accuracy)} m)` + (c.altitude ? T`, about ${Math.round(c.altitude)} m high` : '');
  $('share').hidden = !inside; $('share').dataset.at = `${c.latitude.toFixed(5)},${c.longitude.toFixed(5)}`;
  const other = !inside && OTHERS.find(k => inResort(k, c.latitude, c.longitude));
  if (other) toast(T`You are in ${RESORTS[other].name}. Tap here to open its map.`, 0, () => { try { sessionStorage.setItem('locate', 1); } catch { /* blocked */ } openResort(other); });
  else if (!inside) toast(T('You are outside the ' + RESORTS[PLACE].name + ' map area.'), 4000);
  if (!inside) { setFollow(false); if (plan.from?.waiting) { plan.from = null; renderRoute(); } frame(); return; }
  if (follow && !ptr.size) flyTo({...aboveSheet(x, y), z: view.z < 14.5 ? 15.5 : view.z}, 600);
  if (plan.from?.waiting) { plan.from = gpsPoint(); openRoute(); }
  else if (plan.tour && tourStart?.gps && !located) renderTour();
  else if (plan.route && plan.from.gps) track(x, y, c.accuracy);
  if (!plan.route) { const l = nearest(x, y, Math.max(25, Math.min(60, c.accuracy)) / M_PER_UNIT); toast(l ? (l.r.lift ? T`At lift ${title(guide.get(l.key))}` : T`On or near ${low(title(guide.get(l.key)))}`) + (c.altitude ? ', ' + T`${Math.round(c.altitude)} m` : '') : '', 0); }
  watchHome();
  frame();
}
// Follow the route: highlight the current step, and plan again after two clear fixes away from it
function track(x, y, acc) {
  let best = Infinity, i = -1;
  plan.draw.forEach((s, k) => { const d = distToLine(s, x, y) * M_PER_UNIT; if (d < best - 5) { best = d; i = k; } });
  if (best < 60 + acc) { offRoute = 0; if (i !== nowStep) { nowStep = i; markStep(); const s = plan.route.steps[i], n = plan.route.steps[i + 1], nm = q => !q ? T('your destination') : q.walk ? T('a short walk') : low(title(guide.get(q.row.key))); toast(T`Now: ${nm(s)}. Next: ${nm(n)}.`, 0); } return; }
  if (acc < 40 && ++offRoute >= 2) { offRoute = 0; nowStep = -1; compute(true); toast(T(plan.route ? 'You left the route, so it was planned again from here.' : 'You left the route, and no new one was found.'), 6000); }
}
const sheetShift = () => WIDE.matches ? 0 : Math.max(0, ...sheets.map(s => s.height)) / 2 / 2 ** ((view.z < 14.5 ? 15.5 : view.z) - 16);
const aboveSheet = (x, y) => { const [dx, dy] = unturn(0, sheetShift()); return {x: x + dx, y: y + dy}; };
function startGps() {
  if (!navigator.geolocation) return toast(T('This browser has no location access.'), 5000);
  if (!me) toast(T('Finding your position…'), 0);
  watch = navigator.geolocation.watchPosition(onPos, e => {
    if (e.code === 1) { navigator.geolocation.clearWatch(watch); watch = null; setFollow(false); if (plan.from?.waiting) { plan.from = null; renderRoute(); } toast(T('Location is blocked. Allow it for this app in your phone settings.'), 7000); }
    else toast(T('No GPS signal yet. It works best with a clear view of the sky.'), 5000);
  }, {enableHighAccuracy: true, maximumAge: 3000, timeout: 30000});
}
// Share my position: a link that opens this map there. The place sits after the #, so it is not sent to any server.
// The phone's share sheet, or a copied link, or the link itself to copy by hand
async function share(button, note, data) {
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(data.url); button.textContent = T('Link copied'); } }
  catch (e) { if (e.name !== 'AbortError') note.textContent = data.url; }
}
$('shareApp').hidden = HOSTED;
$('shareApp').onclick = () => share($('shareApp'), $('appLink'), {title: document.title, url: location.origin + location.pathname + (PLACE === 'soelden' ? '' : '#' + PLACE)});
$('share').onclick = () => {
  const [lat, lon] = $('share').dataset.at.split(','), url = `${location.origin}${location.pathname}#at=${lat},${lon},${Math.floor(Date.now() / 1000)}`;
  share($('share'), $('shareLink'), {title: T('My position in ' + RESORTS[PLACE].name), url});
};
function openShared() {
  const other = linked(PLACE); if (other && other !== PLACE) return location.reload();   // resorts.js then opens the right map
  if (other && !location.hash.startsWith('#at=')) history.replaceState(null, '', location.pathname);
  const m = location.hash.match(/^#at=(\d+\.\d+),(\d+\.\d+),(\d{9,11})$/); if (!m) return;
  const lat = +m[1], lon = +m[2], t = new Date(m[3] * 1000);
  history.replaceState(null, '', location.pathname);
  if (!(lat > BBOX.s && lat < BBOX.n && lon > BBOX.w && lon < BBOX.e)) return toast(T('That shared position is outside this map.'), 6000);
  const when = `${t.toDateString() === new Date().toDateString() ? '' : t.toLocaleDateString(LOCALE, {day: 'numeric', month: 'short'}) + ', '}${clock(t)}`, [x, y] = project(lat, lon);
  select(null); closeRoute(); plan.to = {...toMetres(x, y), name: T`Shared position, ${when}`}; goTo(lat, lon, 15.5); toast(T`Shared position from ${when}. Tap Route to go there.`, 12000);
}
addEventListener('hashchange', openShared);
$('gps').onclick = () => { setFollow(true); if (me) flyTo({...aboveSheet(me.x, me.y), z: Math.max(view.z, 15)}); if (watch == null) startGps(); };
$('north').onclick = () => flyTo({r: 0}, 350);
document.addEventListener('visibilitychange', () => {      // save battery in the pocket
  if (document.hidden && watch != null && watch !== -1) { navigator.geolocation.clearWatch(watch); watch = -1; }
  else if (!document.hidden && watch === -1) startGps();
});

// ---------- Weather ----------
const where = r => r.above ? T`above ${metres(r.above)}` : r.below ? T`below ${metres(r.below)}` : T('at all heights'), part = {earlier: T(', earlier in the day'), later: T(', later in the day')};
const avalancheLine = () => { const b = validBulletin(wx.bulletin, Date.now()); return b ? T`Not groomed. Avalanche level for the region: ${b.ratings.slice().sort((x, y) => y.level - x.level).map(r => T`${r.level} of 5 ${where(r)}${part[r.part] || ''}`).join(', ')}.` : T('Not groomed. No current avalanche level is loaded, so check the bulletin.'); };
let wx = store.get('wx') || {}, wxTried = 0;             // stations, forecast, bulletin: the last good answer of each
const deg = t => `${Math.round(t) || 0}°`.replace('-', '−'), metres = z => /^\d+$/.test(z) ? T`${(+z).toLocaleString(LOCALE)} m` : z;
async function checkWeather() {
  if (document.hidden || Date.now() - wxTried < 10 * 60000) return;
  wxTried = Date.now();
  await Promise.all(Object.keys(WX).map(async k => {
    try { wx[k] = readers[k](await (await fetch(WX[k], {cache: 'no-store', signal: AbortSignal.timeout(15000)})).json()); }
    catch (e) { console.warn(`No ${k}:`, e.message); wxTried = 0; }   // keep what we had, try again next time
  }));
  store.set('wx', wx); showStatus(); renderWeather();
}
function renderWeather() {
  const now = Date.now(), st = freshStations(wx.stations, now), b = validBulletin(wx.bulletin, now), [g, e] = (wx.forecast || []).map(f => steps(f.hours, now)), gone = `<p>${T('Not loaded, or too old to show. It needs signal.')}</p>`;
  const day = t => new Date(t).toLocaleDateString(LOCALE, {weekday: 'short'});
  $('wxBody').innerHTML = `<h2>${T('Avalanche danger')}</h2>` + (b ? `<p><b>${b.ratings.slice().sort((x, y) => y.level - x.level).map(r => T`Level ${r.level} of 5 (${T(r.word)}) ${where(r)}${part[r.part] || ''}`).join('.<br>')}.</b></p><p class="small">${T`Valid until ${day(b.to)} ${clock(b.to)}. It is for ground outside open, marked runs.`}</p>` : gone) +
    '<p><a href="https://avalanche.report/bulletin/latest?region=' + REGION + '&amp;language=en" target="_blank" rel="noopener">' + T('Read the full bulletin') + `</a></p><h2>${T('Measured')}</h2>` + (st.length ? `<table><tr>${['Where', 'Air', 'Snow depth', 'In 24 h'].map(h => `<th>${T(h)}</th>`).join('')}</tr>${st.map(s => `<tr><td>${T(s.name)}<span>${metres(s.z)}, ${clock(s.at)}</span></td><td>${deg(s.temp)}</td><td>${s.depth === null ? '–' : T`${Math.round(s.depth)} cm`}</td><td>${s.change === null ? '–' : T`${(s.change >= .5 ? '+' : '') + (Math.round(s.change) || 0)} cm`}</td></tr>`).join('').replace(/>-/g, '>−')}</table><p class="small">${T('“In 24 h” is the change in depth. Snow settles, so more may have fallen.')}</p>` : gone) +
    `<h2>${T(RESORT.forecast)}</h2>` + (g?.length ? `<table><tr>${['When', 'Sky', 'Air', 'Snow', 'Gusts'].map(h => `<th>${T(h)}</th>`).join('')}</tr>${g.map(h => `<tr><td>${day(h.t)} ${clock(h.t)}</td><td>${T(h.sky)}</td><td>${deg(h.temp)}</td><td>${h.snow >= .1 ? T`${dec(h.snow)} cm` : '–'}</td><td>${T`${Math.round(h.gust)} km/h`}</td></tr>`).join('')}</table><p class="small">${T(RESORT.high, metres(wx.forecast[1].z), e.slice(0, 4).map(h => T`${clock(h.t)} ${deg(h.temp)}, gusts ${Math.round(h.gust)} km/h`).join('; '))}</p>` : gone);
}
$('live').onclick = () => { renderWeather(); $('weather').showModal(); };

// ---------- Resort status ----------
let asking = false;
function showStatus() {
  const g = freshStations(wx.stations, Date.now()).find(s => s.id === 'g'), b = validBulletin(wx.bulletin, Date.now());
  const sky = [g && deg(g.temp), b && T`avalanche level ${topLevel(b)}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) || T('Weather: not loaded');
  // Two lines. The second is the most pressing: time to go home, then an old status, then the weather
  $('live').textContent = (live ? T`${live.lifts[0]} of ${live.lifts[1]} lifts open` : T('Open or closed: not loaded')) + '\n' +
    (homeBy && Date.now() - homeAt < 10 * 60000 ? T`Leave for home by ${hhmm(Math.max(inDay(), homeBy.leave - SPARE))}` : live && Date.now() - live.checked > 15 * 60000 ? T`Checked ${clock(live.checked)}` : sky);
  $('openNow').textContent = live ? T`${live.lifts[0]} of ${live.lifts[1]} lifts open` + ', ' + low(T`${live.runs[0]} of ${live.runs[1]} runs open`) + '. ' + T`Checked ${clock(live.checked)}` + '.' : T('Not loaded today. It needs signal.');
  $('liveInfo').textContent = live ? T`Last checked at ${clock(live.checked)}. The resort’s own time stamp is ${resortTime()}.` : T('Not loaded today. It needs signal.');
}
async function checkStatus() {
  if (document.hidden || asking) return;
  asking = true;
  try {
    const r = await fetch(FEED, {cache: 'no-store', signal: AbortSignal.timeout(15000)});
    store.set('live', {...readStatus(await r.json(), guide), day: today(), checked: Date.now()});
  } catch (e) { console.warn('No resort status:', e.message); }   // keep what we had
  asking = false;
  const changed = applyStatus(); showStatus(); cardStatus();
  if (!changed) return;
  if (plan.tour) renderTour();
  else if (plan.route || plan.need || (plan.from && plan.to && !plan.from.waiting)) { nowStep = -1; compute(true); routeSheet.refresh(); toast(T(plan.route ? 'Open lifts or runs changed, so the route was planned again.' : 'Open lifts or runs changed, and no route avoids the closed ones.'), 6000); }
  redraw();
}

// ---------- Info ----------
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installed = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches;
$('openInfo').onclick = async () => {
  $('info').showModal();
  if (HOSTED) return;
  let ok = false;
  try { ok = !!navigator.serviceWorker?.controller && !!(await caches.match('gurgl/terrain-3.jpg')); } catch { /* storage blocked */ }
  $('offline').textContent = T(ok ? 'Saved on this phone. It works without signal.' : 'Not saved yet. Stay online for a minute, then reopen the app.');
};
// Drawn with the colours and line styles of draw() and pill(): change them together
{
  const line = (c, w, dash = '', o = 1) => `<path d="M3 21C18 2 34 34 81 12" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${o}"/>`, white = '<path d="M3 21C18 2 34 34 81 12" stroke="#fff" stroke-width="7"/>';
  const label = (s, fill, ink, edge, sq) => { const w = Math.max(22, s.length * 8 + 9); return `<rect x="${42 - w / 2}" y="6" width="${w}" height="22" rx="${sq ? 5 : 11}" fill="${fill}" stroke="${edge}" stroke-width="1.6"/><text x="42" y="21.3" fill="${ink}">${s}</text>`; };
  $('legend').innerHTML = [
    [['b', 'r', 'k'].map((k, i) => `<path d="M8 ${8 + i * 9}h68" stroke="#fff" stroke-width="7"/><path d="M8 ${8 + i * 9}h68" stroke="${COLOR[k]}" stroke-width="4"/>`).join(''), 'Blue, red or black run', 'Bold line: open, and you can get there today'],
    [`<path d="M3 26 81 8" stroke="${COLOR.L}" stroke-width="2.2"/>` + label('A10', COLOR.L, '#fff', '#fff', true), 'Lift', 'Purple, with a square label'],
    [white + line(COLOR.s, 4, '9 8'), 'Ungroomed route', 'Orange dashes: marked, but not groomed. The signs call it a ski route'],
    [line(OFF, 1.6, '3 5') + label('12', '#f1f4f6', OFF_TEXT, OFF) + `<path d="M33.500 17h17" stroke="${OFF_TEXT}" stroke-width="1.4"/>`, 'Closed today', 'Thin grey dashes, crossed-out label. Zoom in to see the label'],
    [line(COLOR.r, 1.5, '', .55) + label('11', '#fff', COLOR.r, COLOR.r), 'Open, but you can’t get there', 'Pale thin line, white label: no open lift or run leads to it'],
    [white + line(COLOR.b, 4) + label('35 ?', COLOR.b, '#fff', '#fff'), 'Status unknown', 'A question mark: the resort does not list it'],
    [`<path d="M3 26 81 8" stroke="#ffcf33" stroke-width="9"/><path d="M3 26 81 8" stroke="${COLOR.L}" stroke-width="2.2"/>`, 'Lifts to the top', 'Yellow, after you tap a run'],
    [`<path d="M10 9h64" stroke="#fff" stroke-width="9"/><path d="M10 9h64" stroke="${COLOR.L}" stroke-width="2"/><path d="M10 9h64" stroke="${COLOR.L}" stroke-width="6" stroke-dasharray="0 12.8"/>` + [10, 74].map(x => `<circle cx="${x}" cy="9" r="4.5" fill="#fff" stroke="${COLOR.L}" stroke-width="2.5"/>`).join('') +
      `<path d="M10 25h64" stroke="#10202b" stroke-width="12"/><path d="M10 25h64" stroke="#fff" stroke-width="9"/><path d="M10 25h64" stroke="${COLOR.b}" stroke-width="5.5"/>` + ['#fff', COLOR.b].map((c, i) => `<path d="m38 20 6 5-6 5" stroke="${c}" stroke-width="${i ? 2.6 : 6.5}"/>`).join(''), 'Your route or tour', 'Beads with rings: take a lift. Thick line with arrows: ski'],
    [`<circle cx="42" cy="17" r="13" fill="#10202b" stroke="#fff" stroke-width="2.5"/><path transform="translate(34 8.7) scale(.67)" d="${ICONS.hut}" stroke="#fff" stroke-width="2.4"/>`, 'Your home', 'Set it in Route. Tap it for the way home'],
    PASS_PLACES.length && [label('€', COLOR.pass, '#fff', '#fff', true), 'Ski pass sales', 'Tap it for hours and prices. Zoom in to see them'],
    STOPS.length && [label('007', COLOR.see, '#fff', '#fff', true), 'Film place or viewpoint', 'Tap it to read more. Zoom in to see them'],
    BORDER.length && [`<path d="M3 17h78" stroke="#10202b" stroke-width="1.8" stroke-dasharray="12 5 1 5"/>`, 'National border', 'No run or lift here crosses it, so your ski pass is all you need'],
  ].filter(Boolean).map(([svg, a, b]) => `<li><svg viewBox="0 0 84 34" aria-hidden="true">${svg}</svg><span>${T(a)}<span>${T(b)}</span></span></li>`).join('');
}
$('tagInfo').innerHTML = Object.values(TAGS).map(t => `<li><b>${T(t[0])}:</b> ${T(t[1])}</li>`).join('');

// ---------- Start guide ----------
// A short walk over the real screen: one part is lit, a bubble says what it is, and a tap on the lit part or on Next goes on.
// It opens by itself until it is skipped or finished once.
const ANDROID = /Android/.test(navigator.userAgent), guideIcon = {};
{
  const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`, own = {'#iconHide': svg('M4 4l16 16M10 6.200A9.500 9.500 0 0 1 21 12a13 13 0 0 1-2.500 3.300M6.500 7.500A13 13 0 0 0 3 12a9.500 9.500 0 0 0 11.500 5.700'), '#iconFood': svg(ICONS.food), '#iconEuro': svg('M18 6.500a7.200 7.200 0 1 0 0 11M3.500 10.300H13M3.500 13.700H13'), '#iconBoard': svg('M3 8l5 6h13M3 19h18'), '#iconSnow': svg('M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9'), '#iconShut': svg('M5.700 5.700l12.600 12.600M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'), '#iconCall': svg('M6 3h4l1.500 5L9 9.500a12 12 0 0 0 5.500 5.500l1.500-2.500 5 1.500v4a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z'), '#iconShare': svg('M12 15V4M8 8l4-4 4 4M5 12v8h14v-8'), '#iconSave': svg('M12 4v11m-5-5 5 5 5-5M5 20h14'), '#iconFull': svg('M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5'), '#iconTap': svg('M9 12V5.500a1.800 1.800 0 0 1 3.600 0V11l5 1.200a2 2 0 0 1 1.500 2.300L18 21h-7l-4.500-5.500a1.600 1.600 0 0 1 2.500-2z'), '#iconHome': svg(ICONS.hut), '#iconStar': svg('m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z'), '#iconTick': svg('M12 7v5l3.500 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z')};
  for (const i of document.querySelectorAll('[data-icon]')) i.innerHTML = own[i.dataset.icon] || document.querySelector(i.dataset.icon + ' svg').outerHTML;
  Object.assign(guideIcon, own);
  for (const e of document.querySelectorAll(IOS ? '#install .android' : ANDROID ? '#install .ios' : '#none')) e.hidden = true;   // on a computer both ways are shown
}
let walk = null, installer = null;
const boxOf = q => () => document.querySelector(q).getBoundingClientRect();
const tips = rows => `<ul class="tips">${rows.map(([i, a, b]) => `<li><i>${guideIcon[i] || document.querySelector(i + ' svg').outerHTML}</i><span>${T(a)}<span>${T(b)}</span></span></li>`).join('')}</ul>`;
function walkStops() {
  // an open run with space around it
  const run = RESORT.guide.map(n => lines.filter(l => l.label === n && !closed.has(l.key) && !l.cut).sort((a, b) => b.len - a.len)[0]).find(Boolean) || lines.find(l => l.label === RESORT.guide.at(-1)), [x, y] = at(run, run.len / 2);
  const stops = [
    {title: 'Tap a run or a lift', text: `<p>${T(PASS_PLACES.length ? 'Bold lines are open, thin grey dashes are closed. Purple squares are lifts. Zoom in for huts, toilets and ski passes (€).' : 'Bold lines are open, thin grey dashes are closed. Purple squares are lifts. Zoom in for huts and toilets.')}</p>`, round: true,
      enter() { select(null); flyTo({x, y: y + H * .12 / 2 ** (Math.min(15.5, 16 + Math.log2(380 / run.len)) - 16), z: Math.min(15.5, 16 + Math.log2(380 / run.len)), r: 0}); }, spot() { const [a, b] = toScreen(...labelled.get(run) || [x, y]); return new DOMRect(a - 26, b - 26, 52, 52); }},
    {title: 'Everything about a run', text: `<p>${T('Plan a route there, or mark it closed yourself. You also see the lifts to its top, how steep it is and who it suits.')}</p>`, enter() {
      const c = $('card'); select(run.key);
      if (!WIDE.matches) c.style.maxHeight = c.offsetTop + c.offsetHeight - document.querySelector('.top').getBoundingClientRect().top - $('bubble').offsetHeight - 14 + 'px';   // open, with room for the bubble above
      cardSheet.show();
    }, at: '#card', spot: boxOf('#card')},
    {title: 'Find anything', text: tips([['#openSearch', 'Search', 'Runs, lifts, huts and hotels'], ['#openFilter', 'Filters', 'Runs for beginners, carving or snowboard, and what to hide'], ['#openInfo', 'About this map', 'All signs, emergency numbers, sharing and language']]), enter() { select(null); }, at: '.top', spot: boxOf('.top')},
    {title: 'Your day', text: tips([['#iconTick', 'What is open today', 'Weather and avalanche level too. Tap it for more'], ['#openRoute', 'Route', 'The way to any run, lift, hut or hotel']]), at: '#dock', spot: boxOf('#dock')},
    {title: 'Plan your route', text: `<p>${T(STOPS.length ? 'Closed lifts and runs are avoided. Your way home and the must-see tour are here too.' : 'Closed lifts and runs are avoided. Your way home is here too.')}</p>`, enter() { walk.routed = true; openRoute(); }, at: '#route', spot: boxOf('#route')},
    {title: 'You on the map', text: tips([['#gps', 'Your position', 'Works without signal too'], ['#north', 'Compass', 'Turn the map with two fingers, then tap this for north']]), enter() { if (walk.routed) closeRoute(); flyTo({...walk.view, r: .6}); }, at: '#fabs', spot: boxOf('#fabs'), pad: 7, radius: '36px'},
  ];
  return document.body.classList.contains('routing') ? stops.filter(s => s.title !== 'Plan your route') : stops;   // a planned route stays as it is
}
function startWalk() {
  setFollow(false); walk = {n: -1, view: {...view}, from: plan.from, to: plan.to}; walk.stops = walkStops();
  for (const e of document.body.children) if (e !== $('coach')) e.inert = true;
  $('coach').hidden = false; walkOn(); requestAnimationFrame(light);
}
function walkOn() {
  const s = walk.stops[++walk.n]; if (!s) return endWalk(true);
  walk.still = 0; walk.box = ''; $('bubble').classList.remove('on');
  $('coachTitle').textContent = T(s.title); $('coachText').innerHTML = s.text; $('spot').classList.toggle('round', !!s.round); $('spot').style.borderRadius = s.round ? '50%' : s.radius || getComputedStyle(document.querySelector(s.at)).borderRadius;
  $('coachCount').ariaLabel = T`${walk.n + 1} of ${walk.stops.length}`; $('coachCount').innerHTML = walk.stops.map((_, i) => `<i${i === walk.n ? ' class="on"' : ''}></i>`).join(''); $('coachSkip').style.visibility = walk.n === walk.stops.length - 1 ? 'hidden' : ''; $('coachNext').textContent = T(walk.n === walk.stops.length - 1 ? 'Done#walk' : 'Next');
  s.enter?.();
}
// Follows the lit part while it moves. The bubble comes when it stands still: beside, above or below it.
function light() {
  if (!walk) return; requestAnimationFrame(light);
  const s = walk.stops[walk.n], r = s.spot(), key = [r.left, r.top, r.width, r.height, W, H].map(Math.round).join();
  if (key !== walk.box) { walk.box = key; walk.still = 0; } else if (++walk.still > 8) return;
  const b = $('bubble'), w = b.offsetWidth, h = b.offsetHeight, pad = s.pad || 0, gap = 14 + pad, min = document.querySelector('.top').getBoundingClientRect().top;
  const at = r.height > H * .5 && r.right + w + 24 < W ? 'beside' : r.top - gap - h >= min ? 'above' : r.bottom + gap + h <= H - 12 ? 'below' : 'over';   // over: no room, so it covers the top of a tall panel
  const x = at === 'beside' ? r.right + gap : Math.max(12, Math.min(W - w - 12, r.left + r.width / 2 - w / 2)), y = at === 'beside' ? r.top : at === 'above' ? r.top - gap - h : at === 'below' ? r.bottom + gap : min;
  b.dataset.at = at; b.style.setProperty('--tip', Math.max(28, Math.min(w - 28, r.left + r.width / 2 - x)) + 'px'); b.style.left = x + 'px'; b.style.top = y + 'px';
  Object.assign($('spot').style, {left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + 2 * pad + 'px', height: r.height + 2 * pad + (!WIDE.matches && document.querySelector(s.at)?.matches('.sheet') ? 300 : 0) + 'px'});   // a panel goes on behind Safari's bar
  if (walk.still === 8) { b.classList.add('on'); b.focus({preventScroll: true}); }
}
function endWalk(done) {
  const w = walk; walk = null; $('coach').hidden = true; $('bubble').classList.remove('on');
  for (const e of document.body.children) e.inert = false;
  if (w.routed && document.body.classList.contains('routing')) closeRoute();
  select(null); setTimeout(() => { $('card').style.maxHeight = ''; }, 450); Object.assign(plan, w.routed ? {from: w.from, to: w.to} : {}); flyTo(w.view); store.set('guided', true);
  if (done && (IOS || ANDROID) && !installed && !HOSTED) openMenu('install'); else credit();
}
function openMenu(id) { $('info').close(); $(id).showModal(); $(id).focus(); }
$('coach').onclick = e => { const r = $('spot').getBoundingClientRect(); if (e.target.closest('#bubble') || !$('bubble').classList.contains('on')) return; if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) walkOn(); };
$('coachNext').onclick = walkOn; $('coachSkip').onclick = () => endWalk(); $('coach').onkeydown = e => { if (e.key === 'Escape') { e.preventDefault(); endWalk(); } };
let showing = false;
$('welcomeGo').onclick = () => { showing = true; $('welcome').close(); startWalk(); }; $('welcomeSkip').onclick = () => $('welcome').close();
$('welcome').addEventListener('close', () => { if (!showing) { store.set('guided', true); credit(); } showing = false; });
$('install').addEventListener('close', credit);
$('openGuide').onclick = () => { $('info').close(); startWalk(); };
$('openFeatures').onclick = () => openMenu('features'); $('openInstall').onclick = () => openMenu('install'); $('openInstall').hidden = installed || HOSTED;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; $('installNow').hidden = false; });
$('installNow').onclick = async () => { const e = installer; installer = null; $('installNow').hidden = true; await e?.prompt(); };   // the browser allows one try

// ---------- Start ----------
let toastTimer;
function toast(msg, ms = 4000, act = null) { if (Date.now() < quietUntil) return; clearTimeout(toastTimer); const t = $('toast'); if (msg) { t.onclick = act; t.classList.toggle('tap', !!act); } if (msg) t.textContent = msg; t.classList.toggle('on', !!msg); if (msg && ms) toastTimer = setTimeout(() => t.classList.remove('on'), ms); }
function resize() { dpr = Math.min(3, devicePixelRatio || 1); W = innerWidth; H = document.body.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; canvas.style.height = H + 'px'; sceneCanvas.width = (W + EDGE * 2) * dpr; sceneCanvas.height = (H + EDGE * 2) * dpr; for (const s of sheets) s.refresh(); redraw(); }
addEventListener('resize', resize);
addEventListener('scroll', () => scrollTo(0, 0));        // the page is taller than the screen on iPhone (see --more): only the contents of a menu may scroll
$('in').onclick = () => zoomBy(W / 2, H / 2, 1); $('out').onclick = () => zoomBy(W / 2, H / 2, -1);
// Another ski area is another map: the page loads again with it, like after a change of language
function openResort(k) { if (k === PLACE) return; keepPlace(k); location.reload(); }
for (const e of document.querySelectorAll('.resorts')) { e.innerHTML = Object.keys(RESORTS).map(k => `<button data-place="${k}" aria-pressed="${k === PLACE}">${RESORTS[k].name}</button>`).join(''); e.onclick = v => { const k = v.target.dataset.place; if (k === PLACE) v.target.closest('dialog').close(); else if (k) openResort(k); }; }
$('jump').onclick = e => { const p = RESORT.go[e.target.dataset.go]; if (p) { $('search').close(); setFollow(false); goTo(...p); } };
// The map credit: five seconds on the first visit, after the start guide, then only in About. This is what OpenStreetMap's attribution guidelines ask for.
function credit() { if (store.get('credited')) return; $('credit').hidden = false; setTimeout(() => { $('credit').hidden = true; store.set('credited', true); }, 5000); }
renderQuick(); resize(); goTo(...RESORT.go[RESORT.start], 0);
{                                                        // the relief fills the screen from the start, however tall it is
  const a = Math.min(...relief.map(r => r.y0)), b = Math.max(...relief.map(r => r.y1)), fade = (b - a) * 70 / 1800, z = Math.max(view.z, 16 + Math.log2(H / (b - a - 2 * fade))), half = H / 2 / 2 ** (z - 16);
  flyTo({y: Math.min(b - fade - half, Math.max(a + fade + half, view.y)), z}, 0);
}
if (WIDE.matches) {                                      // all runs in view, with the relief in the middle as far as they allow
  const pts = lines.flatMap(l => l.pts), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys);
  const z = 16 + Math.log2(Math.min((W - 70) / (b - a), (H - 170) / (d - c))), s = 2 ** (z - 16), half = (W / 2 - 35) / s, mid = (Math.min(...relief.map(r => r.x0)) + Math.max(...relief.map(r => r.x1))) / 2;
  flyTo({x: Math.min(a + half, Math.max(b - half, mid)), y: (c + d) / 2 - 50 / s, z}, 0);
}
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d && e.clientY < d.getBoundingClientRect().top) d.close(); });
if (HOSTED) { $('gps').hidden = $('live').hidden = $('liveAbout').hidden = true; $('liveInfo').textContent = T('This hosted copy can’t read the resort’s status. Mark closed lifts and runs on their cards, and routes avoid them for the day.'); }
else { const check = () => { checkStatus(); checkWeather(); if (PASS_PLACES.length) checkPrices(); }; showStatus(); check(); setInterval(check, 5 * 60000); addEventListener('online', check); document.addEventListener('visibilitychange', check); }
if (!HOSTED && 'serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(e => console.warn('No offline support:', e.message)); navigator.storage?.persist?.().catch(() => {}); }
if (store.get('guided') || location.hash.startsWith('#at=')) credit(); else openMenu('welcome');   // someone sent a position: show that first
openShared();
try { if (sessionStorage.getItem('locate')) { sessionStorage.removeItem('locate'); $('gps').click(); } } catch { /* blocked */ }   // came here from “You are in …”
