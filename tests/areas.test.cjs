// Areas added after Gurgl: names in the files exist on the map and in the feed, ways between all lifts, and the border.
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const AREAS = {stubai: {status: [[18, 25], [22, 36]], huts: 6, apart: /Übungslift|Kitzlift/},
  pitztal: {status: [[13, 13], [25, 34]], huts: 5, apart: /Dorflift/},
  hochoetz: {status: [[14, 15], [17, 20]], huts: 4}, kuehtai: {status: [[12, 12], [23, 33]], huts: 0}};
for (const [id, a] of Object.entries(AREAS)) {
  const src = ['i18n', id + '/data', id + '/resort', 'router', 'guide', 'status', 'times'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n');
  const R = new Function(src + ';return {rows: parseRows(ROWS), buildGraph, buildGuide, findRoute, readStatus, RESORT, LIFT_TITLES, HUTS, TIMES, PLACES_DATA, PASSES, PASS_GROUPS, goodPasses}')();
  const feed = JSON.parse(fs.readFileSync(`${__dirname}/feed-${id}.json`)), guide = R.buildGuide(R.rows), r = R.readStatus(feed, guide);
  assert.deepEqual([r.lifts, r.runs, Object.keys(r.huts).length], [...a.status, a.huts], id);
  for (const [n, t] of Object.entries(R.LIFT_TITLES)) { assert(R.rows.some(x => x.lift && (x.label || x.name) === n || x.name === n), n); assert(feed.lifts.some(o => o.popup.title === t), t); }
  for (const n of [...R.RESORT.roots, ...R.RESORT.from.map(f => f[1])]) assert(R.rows.some(x => x.lift && (x.label || x.name) === n), n);
  for (const n of R.RESORT.guide) assert(R.rows.some(x => x.label === n), n);
  for (const [n, t] of Object.entries(R.HUTS)) { assert(R.PLACES_DATA.split('\n').some(l => l.split('|')[1] === n), n); for (const x of t) assert(feed.pois[202].some(o => o.popup.title.trim() === x), x); }
  for (const [k] of R.RESORT.jump) assert(R.RESORT.go[k], k); assert(R.goodPasses(R.PASSES), 'prices'); for (const n in R.PASS_GROUPS) assert(R.PASSES.prices[n], n);
  // Closing one run closes that run only
  for (const o of feed.slopes.filter(o => o.status === 'open')) { const f = structuredClone(feed); f.slopes.find(x => x.popup.title === o.popup.title && x.number === o.number).status = 'closed'; const q = R.readStatus(f, guide), was = new Set(Object.keys(q.states).filter(k => q.states[k] !== r.states[k]).map(k => guide.get(k).label)); assert(was.size <= 1, `${id}: ${o.popup.title} also closes ${[...was]}`); }
  // Ways between all lifts, without long walks
  const g = R.buildGraph(R.rows), S = g.lifts.filter(l => !['magic_carpet', 'rope_tow'].includes(l.type) && !a.apart?.test(l.name)); let ok = 0, n = 0; const none = new Set();
  for (const x of S) for (const y of S) if (x !== y) { n++; const p = R.findRoute(g, x.pts[1], y.pts[0], {level: 3}); if (!p) { none.add(`${x.label || x.name} > ${y.label || y.name}`); continue; } ok++; for (const s of p.steps) if (s.walk) assert(s.len < 400, `${id}: ${Math.round(s.len)} m on foot from ${x.name} to ${y.name}`); }
  assert(!none.size, `${id}: no way ${[...none].slice(0, 8).join(', ')} (${none.size})`);
  // The legend says that no run or lift crosses the national border
  const lines = fs.readFileSync(`${__dirname}/../data-src/${id}/areas.txt`, 'utf8').split('\n').filter(l => l.startsWith('border|')).flatMap(l => l.split('|')[2].split(';')).map(r => r.split(' ').map(p => p.split(',').map(Number)));
  const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), cross = (a, b, c, d) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
  for (const x of R.rows) { const p = x.pts.map(q => [q.gx, q.gy]); for (let i = 1; i < p.length; i++) for (const l of lines) for (let j = 1; j < l.length; j++) assert(!cross(p[i - 1], p[i], l[j - 1], l[j]), (x.label || x.name) + ' crosses the border'); }
  console.log(`${id}: ${ok} of ${n} ways between lifts`);
}
console.log('ERR []');
