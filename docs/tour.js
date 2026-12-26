'use strict';
// Must-see tour: what to visit (STOPS in <resort>/resort.js), and the order that fits the most of it into the day. No DOM.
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
if (typeof module !== 'undefined') module.exports = {DAY_END, stopEnds, rideTime, planTour};
