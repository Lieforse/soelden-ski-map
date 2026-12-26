// Must-see tour: order, times and limits, checked again step by step
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const R = new Function(['i18n', 'soelden/data', 'soelden/resort', 'router', 'guide', 'times', 'tour'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n') + ';return {parseRows, buildGraph, boarding, lastRide, TIMES, secs, ROWS, STOPS, stopEnds, planTour, findRoute, GX, GY}')();
const rows = R.parseRows(R.ROWS), g = R.buildGraph(rows), L = n => rows.find(r => r.lift && r.label === n), hm = s => new Date(s * 1000).toISOString().slice(11, 16), all = R.STOPS.map(s => s.id), name = r => r.steps.map(s => s.walk ? 'walk' : s.row.label || 'link').join(' ');
for (const s of R.STOPS) if (s.pos) { const [a] = R.stopEnds(s, rows), x = (s.pos[1] - 10.875) * 5e4 * R.GX, y = (s.pos[0] - 46.905) * 5e4 * R.GY; assert(Math.hypot(a.x - x, a.y - y) < 260, s.id + ' is far from its lift'); }
function check(o, p) {
  let t = o.leave, at = o.start;
  const ride = r => { for (const s of r.steps) { if (s.row?.lift) { t = Math.max(t, R.secs(R.TIMES[s.row.label][0])); assert(t + R.boarding(s.row) <= R.lastRide(s.row, s.down), 'missed ' + s.row.label); assert(!o.closed?.has(s.row.key)); } else if (s.row) assert(s.row.level <= o.level && !o.closed?.has(s.row.key)); t += s.sec; } };
  for (const i of p.items) {
    if (i.way.steps.length) { assert(Math.hypot(i.way.steps[0].pts[0].x - at.x, i.way.steps[0].pts[0].y - at.y) < 40); } else assert(Math.hypot(at.x - i.a.x, at.y - i.a.y) < 12);
    ride(i.way); assert(Math.abs(t - i.arrive) < 1); if (i.stop.hours) { t = Math.max(t, R.secs(i.stop.hours[0])); assert(t <= R.secs(i.stop.hours[1])); }
    if (i.run) { assert(i.run.steps.every(s => !s.row?.lift)); ride(i.run); } else t += i.stop.visit * 60; assert(Math.abs(t - i.done) < 1); at = i.b;
  }
  if (p.items.length) { ride(p.home); assert(Math.abs(t - p.end) < 1 && t <= R.secs('16:30')); }
  assert.equal(new Set([...p.items, ...p.left].map(i => i.stop.id)).size, p.items.length + p.left.length);
}
const base = {start: L('C30').pts[0], end: L('A10').pts[0], stops: all, level: 2, leave: R.secs('08:30')};
for (const [n, o] of [['black, all day', {}], ['red', {level: 1}], ['blue', {level: 0}], ['board', {level: 1, board: true}], ['from 12:00', {leave: R.secs('12:00')}], ['from 16:30', {leave: R.secs('16:30')}], ['glacier closed', {closed: new Set(['E61', 'E62', 'D53'].map(l => L(l).key))}], ['007 only', {stops: R.STOPS.filter(s => s.tag === '007').map(s => s.id), level: 1}], ['BIG3 only', {stops: R.STOPS.filter(s => s.tag === 'BIG3').map(s => s.id), level: 1}]]) {
  const q = {...base, ...o}, t0 = Date.now(), p = R.planTour(g, rows, q), ms = Date.now() - t0; check(q, p); console.log(`${n}: ${p.items.length} stops, home ${p.end ? hm(p.end) : '-'}, ${ms} ms | ${p.items.map(i => `${hm(i.arrive)} ${i.stop.id}`).join(', ')} | left: ${p.left.map(l => l.stop.id + ' ' + l.why).join(', ') || '-'}`);
  if (n === 'black, all day') console.log('   ', p.items.map(i => name(i.way) + (i.run ? ` [${name(i.run)} ${Math.round(i.run.ski)} m]` : ` (${i.stop.id})`)).join(' > '), '> home', name(p.home));
  if (n === 'from 16:30') assert.equal(p.items.length, 0); if (n === 'blue') assert(p.left.some(l => l.stop.id === 'worldcup' && l.why === 'level')); if (n === 'glacier closed') assert(p.left.some(l => l.stop.id === 'schneid' && l.why === 'closed'));
}
