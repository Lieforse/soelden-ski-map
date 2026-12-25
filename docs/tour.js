'use strict';
// Must-see tour: what to visit, and the order that fits the most of it into the day. No DOM.
// at: [lift, 0 lower or 1 upper station] where a stop is reached. pos: where it is on the map (OpenStreetMap). visit: minutes there.
// run: skied from at (or from the top of a numbered run) down to end, on runs up to level. hours: [from, last entry].
const HI = 'soelden.com, highlights', SITE = 'soelden.com, 007 Elements';
const STOPS = [
  {id: 'elements', tag: '007', name: '007 Elements', at: ['A11', 1], pos: [46.942, 10.96692], visit: 90, hours: ['09:00', '15:30'], text: 'James Bond exhibition inside the summit. The resort says a visit takes about 1.5 hours, last entry is 15:30, and it closes at 16:30. Needs its own ticket with a time slot. It is not heated.', src: SITE},
  {id: 'iceq', tag: '007', name: 'ice Q, the Hoffler Klinik', at: ['A11', 1], pos: [46.94221, 10.96763], visit: 10, text: 'The glass restaurant is the clinic in Spectre where Bond meets Madeleine Swann. Time for photos only, not for lunch.', src: SITE},
  {id: 'rover', tag: '007', name: 'Spectre Land Rover', at: ['A11', 1], pos: [46.94179, 10.96859], visit: 5, text: 'A Land Rover Defender from the film’s chase, on show near the top station.', src: 'OpenStreetMap'},
  {id: 'middle', tag: '007', name: 'Gaislachkogl middle station', at: ['A10', 1], visit: 5, text: 'The station and its cable car appear in Spectre. You change lifts here on the way up.', src: SITE},
  {id: 'tunnel', tag: '007', name: 'Glacier road tunnel', at: ['E66', 0], pos: [46.9244, 10.94453], visit: 5, text: 'The road tunnel between the two glaciers, used for the Spectre chase. This is its Tiefenbach end. See it from outside: it is a road, not a run.', src: 'iceq.at, James Bond'},
  {id: 'chase', tag: '007', name: 'Run 30, the car chase', at: ['D53', 1], run: '30', level: 0, text: 'The Spectre chase was filmed on the glacier road. The resort says you see it up close from run 30.', src: SITE},
  {id: 'gaislachkogl', tag: 'BIG3', name: 'BIG3 Gaislachkogl', at: ['A11', 1], pos: [46.94228, 10.96765], visit: 15, text: 'Platform at 3,048 m, reached by a suspension bridge from the ice Q roof.', src: HI},
  {id: 'tiefenbachkogl', tag: 'BIG3', name: 'BIG3 Tiefenbachkogl', at: ['E66', 1], pos: [46.92097, 10.91818], visit: 15, text: 'Platform at 3,250 m: a footbridge that ends in the air above the glacier.', src: HI},
  {id: 'schneid', tag: 'BIG3', name: 'BIG3 Schwarze Schneid', at: ['E62', 1], pos: [46.92399, 10.92865], visit: 45, text: 'Platform at 3,340 m. Leave your skis or board at the top station and walk up: the resort says 15 to 20 minutes.', src: HI},
  {id: 'worldcup', tag: 'RUN', name: 'World Cup slope, run 31', run: '31', level: 2, text: 'The race slope of the Ski World Cup opening. Up to 65% steep, the steepest run in the area.', src: 'soelden.com, Rettenbach glacier'},
  {id: 'long-glacier', tag: 'RUN', name: 'Longest run, from the glacier', at: ['E62', 1], end: ['A10', 0], level: 0, covers: ['chase'], text: 'From Schwarze Schneid at 3,250 m down to the village. The resort gives about 15 km. This way includes run 30, the car chase.', src: 'soelden.com, Winter Challenge'},
  {id: 'long-gaislachkogl', tag: 'RUN', name: 'Longest run, from Gaislachkogl', at: ['A11', 1], end: ['A10', 0], level: 1, text: 'From the summit down to the village. The resort gives about 10 km.', src: 'soelden.com, Winter Challenge'},
  {id: 'long-rosskirpl', tag: 'RUN', name: 'Longest run, from Rosskirpl', at: ['C37', 1], end: ['C30', 0], level: 2, text: 'From the top of the Rosskirpl lift to the Giggijoch valley station. It starts on a black run.', src: 'soelden.com, Winter Challenge'}
];
const DAY_END = '16:30';                                   // our own choice: down in the village by then, before dark
function stopEnds(s, rows) {
  const lift = ([n, k]) => { const p = rows.find(r => r.lift && r.label === n).pts[k]; return {x: p.x, y: p.y}; };
  if (s.at && s.run) {                                     // a run in many pieces: from the lift to its far end
    const a = lift(s.at), far = p => Math.hypot(p.x - a.x, p.y - a.y), b = rows.filter(r => r.label === s.run).map(r => r.pts.at(-1)).reduce((m, p) => far(p) > far(m) ? p : m);
    return [a, {x: b.x, y: b.y}];
  }
  if (s.at) return [lift(s.at), lift(s.end || s.at)];
  const r = rows.filter(r => r.label === s.run).reduce((a, b) => b.len > a.len ? b : a);
  return [r.pts[0], r.pts.at(-1)].map(p => ({x: p.x, y: p.y}));
}
// Time at the end of the steps when leaving at t, waiting for lifts that have not opened. null if one is missed.
function rideTime(steps, t) {
  for (const s of steps) {
    if (s.row?.lift) { const o = TIMES[s.row.label]; if (!o) return null; t = Math.max(t, secs(o[0])); if (t + boarding(s.row) > lastRide(s.row, s.down)) return null; }
    t += s.sec;
  }
  return t;
}
// o: {start, end, stops: ids, level, closed, board, leave}. Tries every order. Most stops first, then the earliest finish.
function planTour(graph, rows, o) {
  const closed = o.closed || new Set(), noLifts = new Set([...closed, ...graph.lifts.map(l => l.key)]), left = [];
  let list = STOPS.filter(s => o.stops.includes(s.id));
  const cover = new Set(list.filter(s => !s.level || s.level <= o.level).flatMap(s => s.covers || []));
  const cache = new Map(), go = (a, b) => {
    const k = [a.x, a.y, b.x, b.y].join(); if (cache.has(k)) return cache.get(k);
    const r = Math.hypot(a.x - b.x, a.y - b.y) < 12 ? {steps: []} : findRoute(graph, a, b, {level: o.level, closed, board: o.board}); cache.set(k, r); return r;
  };
  list = list.flatMap(s => {
    if (s.level > o.level) { left.push({stop: s, why: 'level'}); return []; }
    const [a, b] = stopEnds(s, rows), run = s.end || s.run ? findRoute(graph, a, b, {level: s.level, closed: noLifts}) : null;
    if ((s.end || s.run) && !run) { left.push({stop: s, why: 'closed'}); return []; }
    return [{s, a, b, run}];
  });
  const long = list.find(q => q.s.covers); if (long) list = list.filter(q => !cover.has(q.s.id));
  const n = list.length, best = new Array(1 << n).fill(0).map(() => []);
  const visit = (q, t) => { if (q.s.hours) { t = Math.max(t, secs(q.s.hours[0])); if (t > secs(q.s.hours[1])) return null; } return q.run ? rideTime(q.run.steps, t) : t + q.s.visit * 60; };
  const step = (from, t, i) => { const q = list[i], r = go(from, q.a), arrive = r && rideTime(r.steps, t); if (arrive == null) return null; const done = visit(q, arrive); return done == null ? null : {i, arrive, done, way: r}; };
  for (let i = 0; i < n; i++) { const c = step(o.start, o.leave, i); if (c) best[1 << i][i] = c; }
  let win = null;
  for (let m = 1; m < 1 << n; m++) for (const i in best[m]) {
    const c = best[m][i], home = go(list[i].b, o.end), t = home && rideTime(home.steps, c.done), size = m.toString(2).replaceAll('0', '').length;
    if (t != null && t <= secs(DAY_END) && (!win || size > win.size || (size === win.size && t < win.t))) win = {size, t, m, i: +i, home};
    for (let j = 0; j < n; j++) if (!(m >> j & 1)) { const x = step(list[i].b, c.done, j); if (x && !(best[m | 1 << j][j]?.done <= x.done)) best[m | 1 << j][j] = {...x, prev: +i}; }
  }
  const items = []; if (win) for (let m = win.m, i = win.i; i != null;) { const c = best[m][i]; items.unshift({stop: list[i].s, a: list[i].a, b: list[i].b, run: list[i].run, way: c.way, arrive: c.arrive, done: c.done}); m &= ~(1 << i); i = c.prev; }
  for (const q of list) if (!items.some(x => x.stop === q.s)) { const w = go(o.start, q.a); left.push({stop: q.s, why: w || !closed.size ? 'time' : 'closed'}); }
  if (long && !items.some(x => x.stop === long.s) && !o.again) return planTour(graph, rows, {...o, stops: o.stops.filter(id => id !== long.s.id), again: {stop: long.s, why: go(o.start, long.a) ? 'time' : 'closed'}});   // then its parts count on their own
  if (o.again) left.push(o.again);
  return {items, left, leave: o.leave, end: win?.t, home: win?.home};
}
if (typeof module !== 'undefined') module.exports = {DAY_END, STOPS, stopEnds, rideTime, planTour};
