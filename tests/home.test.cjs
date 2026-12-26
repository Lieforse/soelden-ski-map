// Snowboard routes and last ride home
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const R = new Function(['i18n', 'soelden/data', 'soelden/resort', 'router', 'guide', 'times'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n') + ';return {parseRows, buildGraph, findRoute, boarding, lastRide, latestLeave, TIMES, ROWS}')();
const rows = R.parseRows(R.ROWS), g = R.buildGraph(rows), L = n => rows.find(r => r.lift && r.label === n), T = s => s.split(':')[0] * 3600 + s.split(':')[1] * 60, hm = s => new Date(s * 1000).toISOString().slice(11, 16);
const S = g.lifts.filter(l => !['magic_carpet', 'rope_tow'].includes(l.type));
for (const l of S) assert(R.lastRide(l) > 0, 'no time for ' + (l.label || l.name));
assert.equal(R.lastRide(L('C30')), T('16:00')); assert.equal(R.lastRide(L('C30'), true), T('16:30'));
// Snowboard: never a longer flat for nothing, and shorter ones somewhere
let better = 0, worse = 0, n = 0;
for (const a of S) for (const b of S) for (const level of [1, 2]) {
  const p = R.findRoute(g, a.pts[1], b.pts[0], {level}), q = R.findRoute(g, a.pts[1], b.pts[0], {level, board: true}); assert.equal(!p, !q); if (!p) continue;
  n++; if (q.flat < p.flat - 20) better++; if (q.flat > p.flat + 20) { worse++; } assert(q.level <= level);
}
console.log(`snowboard: ${n} routes, longest flat shorter on ${better}, longer on ${worse}`); assert(better > 0 && worse < better / 4);
// Home: leaving then works, every lift is caught, and two minutes later does not
for (const [from, home] of [['E62', 'C30'], ['E66', 'A10'], ['A11', 'C30'], ['C37', 'A10'], ['D52', 'A10']]) {
  const find = t => R.findRoute(g, L(from).pts[1], L(home).pts[0], {level: 2, leave: t, last: R.lastRide}), h = R.latestLeave(find, T('10:00')); assert(h, from);
  if (h.any) { console.log(from, '→', home, 'no lift needed'); continue; }
  let t = h.leave; for (const s of find(h.leave).steps) { if (s.row?.lift) assert(t + R.boarding(s.row) <= R.lastRide(s.row, s.down) + 1, from + ' misses ' + s.row.label); t += s.sec; }
  assert(!find(h.leave + 5)); assert.equal(R.latestLeave(find, h.leave + 600), null); console.log(from, '→', home, 'leave by', hm(h.leave), 'for', h.lift.label, h.down ? 'down' : 'up', hm(h.last));
}
