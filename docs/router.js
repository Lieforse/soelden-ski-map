'use strict';
// Route finding over runs, lifts and short walks. No DOM here, so it can be tested in Node.
const LEVELS = {b: 0, r: 1, u: 1, k: 2, s: 3};
const GX = 1.5209, GY = 2.2236;                       // metres per grid step at this latitude

function parseRows(text) {
  return text.trim().split('\n').map((row, id) => {
    const f = row.split('|'), lift = f[0] === 'L';
    let x = 0, y = 0, z = 0, len = 0;
    const pts = f.pop().split(' ').map(s => { const [a, b, c] = s.split(',').map(Number); if (lift) x = y = z = 0; return {gx: x += a, gy: y += b, z: z += c, x: x * GX, y: y * GY}; });
    pts.forEach((p, i) => { if (i) len += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y); p.d = len; });
    const o = {id, lift, pts, len, label: f[1], twoWay: f[f.length - 1] === '~', shared: f[f.length - 1] === '+'};
    if (lift) Object.assign(o, {name: f[2], type: f[3], seats: +f[4] || 0, min: +f[5] || 0, kind: 'L', key: 'L' + id});
    else {
      o.kind = f[0]; o.key = o.label ? 'R' + o.label + f[0] : 'W' + id;
      o.level = LEVELS[f[0]];
      // An unnumbered blue link that is steep in reality counts as red
      if (!o.label && o.level === 0 && steepest(pts) > 35) o.level = 1;
    }
    return o;
  });
}
function heightAt(pts, d) {
  let i = 1; while (i < pts.length - 1 && pts[i].d < d) i++;
  const a = pts[i - 1], b = pts[i];
  return a.z + (b.z - a.z) * ((d - a.d) / ((b.d - a.d) || 1));
}
function steepest(pts) {
  const len = pts[pts.length - 1].d; let m = 0;
  for (let d = 0; d + 100 <= len; d += 10) m = Math.max(m, heightAt(pts, d) - heightAt(pts, d + 100));
  return m;
}
// Flats: stretches where every 50 m falls less than 4 m (8%), as [from, to] in metres along the points
function flatZones(pts) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const z = d => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return pts[i - 1].z + (pts[i].z - pts[i - 1].z) * (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); };
  const zones = []; let open = null;
  for (let x = 0; x + 50 <= cum.at(-1); x += 10) if (z(x) - z(x + 50) < 4) { if (open) open[1] = x + 50; else zones.push(open = [x, x + 50]); } else open = null;
  return zones;
}
const longestFlat = pts => Math.max(0, ...flatZones(pts).map(([a, b]) => b - a));
function project1(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  const x = a.x + dx * t, y = a.y + dy * t;
  return {x, y, z: a.z + (b.z - a.z) * t, t, d: Math.hypot(p.x - x, p.y - y)};
}
const LIFT_SPEED = {gondola: 5.5, chair_lift: 4, 't-bar': 2.6, platter: 1.8, rope_tow: 1.5, magic_carpet: .7, funicular: 4};
const small = r => r.type === 'magic_carpet' || r.type === 'rope_tow';
const liftSeconds = r => r.min ? r.min * 60 : r.len / (LIFT_SPEED[r.type] || 3);
const boarding = r => small(r) ? 20 : 120;
function skiSeconds(kind, len, drop) {
  if (len < .5) return 0;
  const s = drop / len * 100;
  if (s < -1) return len / .8 + Math.max(0, -drop) * 4;       // pushing uphill
  if (s < 4) return len / 2.2;                                // skating on the flat
  return len / ({b: 5, r: 6, k: 5, s: 3.5, u: 4}[kind]);
}
function walkSeconds(d, climb) { return d / .8 + Math.max(0, climb) * 6 + 5; }
const walkable = (d, climb) => climb <= 3 + d * .2 && climb >= -(4 + d * .5);

function buildGraph(rows) {
  const runs = rows.filter(r => !r.lift), lifts = rows.filter(r => r.lift);
  const splits = new Map(rows.map(r => [r, []]));            // extra points per run: {i, t, node}
  const nodes = [], byKey = new Map(), adj = [];
  const mk = p => { nodes.push({x: p.x, y: p.y, z: p.z}); adj.push([]); return nodes.length - 1; };
  const at = p => { const k = p.gx + ',' + p.gy; if (!byKey.has(k)) byKey.set(k, mk(p)); return byKey.get(k); };
  for (const r of rows) for (const p of r.pts) p.n = at(p);

  // Runs that cross without a shared point in the map data
  for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) {
    const A = runs[i].pts, B = runs[j].pts;
    for (let a = 1; a < A.length; a++) for (let b = 1; b < B.length; b++) {
      const p = A[a - 1], q = A[a], u = B[b - 1], v = B[b];
      if (Math.max(p.x, q.x) < Math.min(u.x, v.x) || Math.max(u.x, v.x) < Math.min(p.x, q.x) || Math.max(p.y, q.y) < Math.min(u.y, v.y) || Math.max(u.y, v.y) < Math.min(p.y, q.y)) continue;
      const rx = q.x - p.x, ry = q.y - p.y, sx = v.x - u.x, sy = v.y - u.y, den = rx * sy - ry * sx;
      if (Math.abs(den) < 1e-6) continue;
      const t = ((u.x - p.x) * sy - (u.y - p.y) * sx) / den, w = ((u.x - p.x) * ry - (u.y - p.y) * rx) / den;
      if (t <= .001 || t >= .999 || w <= .001 || w >= .999) continue;
      const z1 = p.z + (q.z - p.z) * t, z2 = u.z + (v.z - u.z) * w;
      if (Math.abs(z1 - z2) > 12) continue;                   // tunnel or bridge
      const n = mk({x: p.x + rx * t, y: p.y + ry * t, z: (z1 + z2) / 2});
      splits.get(runs[i]).push({i: a, t, n}); splits.get(runs[j]).push({i: b, t: w, n});
    }
  }
  // Short walks between things that end near each other
  const outs = new Set(), ins = new Set();
  for (const r of rows) { const p = r.pts; for (let i = 1; i < p.length; i++) { outs.add(p[i - 1].n); ins.add(p[i].n); if (r.twoWay) { outs.add(p[i].n); ins.add(p[i - 1].n); } } }
  const walks = [];
  const link = (p, own, reach) => {
    const near = [];
    for (const r of runs) {
      if (r === own) continue;
      let best = null;
      for (let i = 1; i < r.pts.length; i++) { const h = project1(p, r.pts[i - 1], r.pts[i]); if (h.d <= reach && (!best || h.d < best.d)) best = {...h, i, r}; }
      if (best) near.push(best);
    }
    for (const l of lifts) if (l !== own) for (const s of [l.pts[0], l.pts[l.pts.length - 1]]) { const d = Math.hypot(s.x - p.x, s.y - p.y); if (d <= reach) near.push({d, z: s.z, n: s.n}); }
    near.sort((a, b) => a.d - b.d);
    for (const h of near.slice(0, 8)) {
      if (h.n == null) {
        if (h.t < .001) h.n = h.r.pts[h.i - 1].n; else if (h.t > .999) h.n = h.r.pts[h.i].n;
        else { h.n = mk(h); splits.get(h.r).push({i: h.i, t: h.t, n: h.n}); }
      }
      if (h.n !== p.n) walks.push([p.n, h.n, h.d]);
    }
    return near.length;
  };
  for (const l of lifts) for (const s of [l.pts[0], l.pts[l.pts.length - 1]]) if (!link(s, l, 90)) link(s, l, 200);
  // Neighbouring stations, such as Gletscherexpress and the glacier lifts
  const ends = lifts.flatMap(l => small(l) ? [] : [l.pts[0], l.pts[l.pts.length - 1]].map(p => ({p, l})));
  for (const u of ends) for (const v of ends) { const d = Math.hypot(u.p.x - v.p.x, u.p.y - v.p.y); if (u.l !== v.l && d <= 150 && u.p.n !== v.p.n) walks.push([u.p.n, v.p.n, d]); }
  for (const r of runs) {
    const a = r.pts[0], b = r.pts[r.pts.length - 1];
    const lone = n => rows.filter(o => o !== r && o.pts.some(p => p.n === n)).length === 0;
    if (lone(a.n)) link(a, r, 60);
    if (lone(b.n)) link(b, r, 90);
  }
  // Longer ways on foot that are known to exist: from the lower station of a lift to the start of a run at x,y
  for (const [name, x, y] of RESORT.walks || []) { const p = lifts.find(l => l.name === name).pts[0], q = runs.map(r => r.pts[0]).find(q => q.gx === x && q.gy === y); walks.push([p.n, q.n, Math.hypot(p.x - q.x, p.y - q.y)]); }
  const done = new Set();
  for (const [a, b, d] of walks) for (const [u, v] of [[a, b], [b, a]]) {
    const k = u + '>' + v, climb = nodes[v].z - nodes[u].z;
    if (done.has(k) || !walkable(d, climb)) continue;
    done.add(k); adj[u].push({to: v, walk: true, len: d, sec: walkSeconds(d, climb)});
  }
  // Edges along runs and lifts
  for (const r of runs) {
    const chain = [], sp = splits.get(r).sort((a, b) => a.i - b.i || a.t - b.t);
    let k = 0;
    r.pts.forEach((p, i) => {
      while (k < sp.length && sp[k].i === i) { const a = r.pts[i - 1], s = sp[k++]; chain.push({n: s.n, x: a.x + (p.x - a.x) * s.t, y: a.y + (p.y - a.y) * s.t, z: a.z + (p.z - a.z) * s.t}); }
      chain.push({n: p.n, x: p.x, y: p.y, z: p.z});
    });
    r.chain = chain;
    const long = flatZones(chain).filter(([a, b]) => b - a > 100); let run = 0;
    for (let i = 1; i < chain.length; i++) {
      const a = chain[i - 1], b = chain[i], len = Math.hypot(b.x - a.x, b.y - a.y);
      const flat = long.reduce((s, [u, v]) => s + Math.max(0, Math.min(v, run + len) - Math.max(u, run)), 0); run += len;
      if (a.n === b.n) continue;
      adj[a.n].push({to: b.n, row: r, len, flat, sec: skiSeconds(r.kind, len, a.z - b.z)});
      if (r.twoWay) adj[b.n].push({to: a.n, row: r, len, flat, sec: skiSeconds(r.kind, len, b.z - a.z)});
    }
  }
  for (const l of lifts) {
    const a = l.pts[0], b = l.pts[l.pts.length - 1], e = {row: l, len: l.len, sec: liftSeconds(l) + boarding(l)};
    adj[a.n].push({...e, to: b.n});
    if (l.twoWay && (l.type === 'gondola' || l.type === 'funicular')) adj[b.n].push({...e, to: a.n, down: a.z < b.z});
  }
  return {rows, runs, lifts, nodes, adj};
}

// Places to join or leave the network near a point
function snap(g, p, asEnd, ok) {
  const c = [];
  for (const r of g.runs) {
    if (!ok(r)) continue;
    let best = null;
    for (let i = 1; i < r.chain.length; i++) { const h = project1(p, r.chain[i - 1], r.chain[i]); if (!best || h.d < best.d) best = {...h, i, r}; }
    c.push(best);
  }
  for (const l of g.lifts) if (ok(l) && !small(l)) for (const s of [l.pts[0], l.pts[l.pts.length - 1]]) c.push({x: s.x, y: s.y, z: s.z, d: Math.hypot(s.x - p.x, s.y - p.y), n: s.n});
  c.sort((a, b) => a.d - b.d);
  return c.filter(h => h.d <= Math.min(600, c[0].d + 60)).slice(0, 10);
}

// opt: level 0 blue, 1 red, 2 black, 3 ski routes. closed: Set of keys. board: go around long flats, each metre counting as 1.5 s more.
// leave and last: seconds since midnight. Lifts must be boarded by last(lift, riding down), so the route can be caught when leaving then.
// Every node that can be got to from the starts, using only what is not closed
function reached(g, starts, closed) {
  const seen = new Set(starts), todo = [...seen];
  while (todo.length) for (const e of g.adj[todo.pop()]) if (!seen.has(e.to) && !(e.row && closed.has(e.row.key))) { seen.add(e.to); todo.push(e.to); }
  return seen;
}
// Lifts whose upper station leads to p without another lift, nearest first: {lift, r}
function liftsTo(g, p) {
  const none = new Set(g.lifts.map(l => l.key)), out = [];
  for (const l of g.lifts) if (!small(l)) { const r = findRoute(g, l.pts[1], p, {level: 3, closed: none}); if (r && r.sec < 600) out.push({lift: l, r}); }
  return out.sort((a, b) => a.r.sec - b.r.sec).filter(o => o.r.sec <= out[0].r.sec + 180);
}
function findRoute(g, from, to, opt) {
  const ok = r => !opt.closed?.has(r.key) && (r.lift || r.level <= opt.level);
  const S = snap(g, from, false, ok), T = snap(g, to, true, ok);
  if (!S.length || !T.length) return null;
  const N = g.nodes.length, dist = new Float64Array(N).fill(Infinity), prev = new Array(N), heap = [];
  const push = (n, d) => { heap.push([d, n]); let i = heap.length - 1; while (i) { const q = (i - 1) >> 1; if (heap[q][0] <= heap[i][0]) break; [heap[q], heap[i]] = [heap[i], heap[q]]; i = q; } };
  const pop = () => { const top = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let m = i, l = 2 * i + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (l + 1 < heap.length && heap[l + 1][0] < heap[m][0]) m = l + 1; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  // Newcomers: count steep blue pitches as slower, so gentler variants win
  // A gondola is ridden down only if that saves 10 minutes (our own limit), or to catch the last lifts on the way home
  const cost = e => e.sec * (opt.level === 0 && e.row && !e.row.lift && e.len > 15 && e.steep ? 1.8 : 1) + (opt.board && e.flat ? e.flat * 1.5 : 0) + (e.down && e.row.type === 'gondola' && !opt.last ? 600 : 0);
  const missed = (e, d) => opt.last && e.row?.lift && opt.leave + d + boarding(e.row) > opt.last(e.row, e.down);
  const relax = (n, d, p) => { if (d < dist[n]) { dist[n] = d; prev[n] = p; push(n, d); } };
  const joinCost = h => h.d < 12 ? h.d / 2 : walkSeconds(h.d, 0);
  const seg = (r, a, b, back) => { const len = Math.hypot(a.x - b.x, a.y - b.y); return {row: r, len, sec: skiSeconds(r.kind, len, a.z - b.z), a, b}; };
  let best = {d: Infinity};
  for (const h of S) {
    const j = joinCost(h);
    if (h.n != null) { relax(h.n, j, {h, legs: []}); continue; }
    const c = h.r.chain, b = c[h.i], a = c[h.i - 1], e = seg(h.r, h, b);
    relax(b.n, j + e.sec, {h, legs: [e]});
    if (h.r.twoWay) { const e2 = seg(h.r, h, a); relax(a.n, j + e2.sec, {h, legs: [e2]}); }
    for (const q of T) if (q.r === h.r && q.i === h.i && (q.t >= h.t || h.r.twoWay)) { const e3 = seg(h.r, h, q), d = j + e3.sec + joinCost(q); if (d < best.d) best = {d, h, q, only: e3}; }
  }
  while (heap.length) {
    const [d, n] = pop();
    if (d > dist[n] || d >= best.d) continue;
    for (const q of T) {
      const j = joinCost(q);
      if (q.n === n && d + j < best.d) best = {d: d + j, n, q, tail: null};
      if (q.r) {
        const a = q.r.chain[q.i - 1], b = q.r.chain[q.i];
        if (a.n === n) { const e = seg(q.r, a, q); if (d + e.sec + j < best.d) best = {d: d + e.sec + j, n, q, tail: e}; }
        if (b.n === n && q.r.twoWay) { const e = seg(q.r, b, q); if (d + e.sec + j < best.d) best = {d: d + e.sec + j, n, q, tail: e}; }
      }
    }
    for (const e of g.adj[n]) if ((!e.row || ok(e.row)) && !missed(e, d)) {
      if (opt.level === 0 && e.row && !e.row.lift) e.steep = (g.nodes[n].z - g.nodes[e.to].z) / e.len > .3;
      relax(e.to, d + cost(e), {n, e});
    }
  }
  if (best.d === Infinity) return null;
  // Rebuild the path as a list of moves
  const moves = []; let h = best.h;
  if (best.only) moves.push(best.only);
  else {
    if (best.tail) moves.push(best.tail);
    let n = best.n;
    for (;;) { const p = prev[n]; if (p.h) { moves.push(...p.legs); h = p.h; break; } moves.push({...p.e, a: g.nodes[p.n], b: g.nodes[n]}); n = p.n; }
    moves.reverse();
  }
  const q = best.q, steps = [];
  const add = m => {
    const key = m.row ? m.row.key + (m.down ? 'd' : '') : 'walk', s = steps[steps.length - 1];
    if (s && s.key === key && !(m.row && m.row.lift)) { s.len += m.len; s.sec += m.sec; s.pts.push(m.b); }
    else steps.push({key, row: m.row, walk: !m.row, down: m.down, len: m.len, sec: m.sec, pts: [m.a, m.b]});
  };
  const P = o => ({x: o.x, y: o.y, z: o.z});
  if (h.d > 12) add({len: h.d, sec: walkSeconds(h.d, 0), a: {...P(from), z: h.z}, b: P(h)});
  moves.filter(m => m.len > .5 || m.row?.lift).forEach(add);
  if (q.d > 12) add({len: q.d, sec: walkSeconds(q.d, 0), a: P(q), b: {...P(to), z: q.z}});
  // Fold tiny bits (map joints) into the neighbouring step
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i]; if (s.row?.lift || s.len >= 35 || steps.length < 2) continue;
    const n = steps[i + 1], p = steps[i - 1], into = n && !n.row?.lift && !n.walk ? n : p && !p.row?.lift && !p.walk ? p : null;
    if (!into) { if (s.walk) continue; if (s.len < 12) { steps.splice(i--, 1); } continue; }
    into.len += s.len; into.sec += s.sec; into.pts = into === n ? s.pts.concat(n.pts) : p.pts.concat(s.pts);
    into.level = Math.max(into.level ?? into.row.level, s.row ? s.row.level : 0);
    steps.splice(i, 1); i = Math.max(-1, i - 2);
  }
  for (let i = 1; i < steps.length; i++) if (steps[i].key === steps[i - 1].key && !steps[i].row?.lift) { const p = steps[i - 1], s = steps[i]; p.len += s.len; p.sec += s.sec; p.pts.push(...s.pts); p.level = Math.max(p.level || 0, s.level || 0); steps.splice(i--, 1); }
  const ski = steps.filter(s => s.row && !s.row.lift);
  for (const s of steps) { s.up = Math.max(0, s.pts[s.pts.length - 1].z - s.pts[0].z); s.drop = Math.max(0, s.pts[0].z - s.pts[s.pts.length - 1].z); }
  const parts = steps.reduce((a, s) => { if (!s.row || s.row.lift) a.push([]); else a.at(-1).push(...s.pts); return a; }, [[]]).filter(p => p.length > 1);
  return {steps, flat: Math.max(0, ...parts.map(longestFlat)), sec: steps.reduce((a, s) => a + s.sec, 0), ski: ski.reduce((a, s) => a + s.len, 0), drop: ski.reduce((a, s) => a + s.drop, 0), lifts: steps.filter(s => s.row?.lift).length,
    walk: steps.filter(s => s.walk).reduce((a, s) => a + s.len, 0), level: ski.reduce((a, s) => Math.max(a, s.level ?? s.row.level), 0), offStart: h.d, offEnd: q.d};
}
if (typeof module !== 'undefined') module.exports = {parseRows, buildGraph, findRoute, reached, liftsTo, steepest, longestFlat, boarding, LEVELS, GX, GY};
