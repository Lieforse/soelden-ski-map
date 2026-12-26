// Every single run and lift in every ski area. What is listed as an exception here is known and explained; anything else fails.
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const AREAS = {
  soelden: {feed: 'feed.json', low: 1300, high: 3400,
    down: ['D53'],                                                         // the Gletscherexpress ends lower than it starts
    noWayTo: ['E64'],                                                      // the end of its run is missing in OpenStreetMap: named under Known gaps
    village: ['21ar', 'Abfahrt zur Pension Waldesruhu'],                   // these runs end in the village, away from every lift
    noTime: [], noStatus: ['Minib', '35b', 'Abfahrt zur Pension Waldesruhu', '7br', 'Funslopeb'], notOnMap: ['5a', '60', '63']},
  gurgl: {feed: 'feed-gurgl.json', low: 1750, high: 3100, down: [], noWayTo: [], village: [],
    noTime: ['Snow Cab'], noStatus: ['Snow Cab', 'Plattachbahn II', 'Weltcuphangk'], notOnMap: []},
  stubai: {feed: 'feed-stubai.json', low: 1650, high: 3300,
    down: ['Zauberteppich Eisgrat'],                                       // a belt from the end of run 4 to the Eisgrat station, 24 m lower
    noWayTo: [], village: ['28b'],                                         // its last piece ends in the car park, 157 m on foot from the Eisgratbahn
    climbs: ['Skiweg Daunfernerr'],                                        // 27 m on the way, says the terrain: named under Known gaps
    noTime: [], noStatus: ['Eisnaser', 'Gaches Eckr', 'Gamsgartenschusss', 'Skiweg Daunfernerr', 'Wildspitz'], notOnMap: []},     // Wildspitz was being prepared when the feed was saved
  pitztal: {feed: 'feed-pitztal.json', low: 1650, high: 3450, down: [],
    noWayTo: ['Dorflift Mandarfen'], village: [],                          // the practice lift in the village, 240 m on foot from the Rifflseebahn
    farWalk: ['Schiweg Gletscherbahn-Rifflseebahnb', 'linkb'],             // the ski track to Mandarfen starts 183 m on foot from the Gletscherexpress
    noTime: ['Förderband'], noStatus: ['37r', 'Snowparkr', 'Schiweg Gletscherbahn-Rifflseebahnb'], notOnMap: ['8']},
  hochoetz: {feed: 'feed-hochoetz.json', low: 750, high: 2300, down: [], noWayTo: [],
    village: ['9r'],                                                       // a branch of it ends at the road, 450 m from the Ochsengartenbahn: named under Known gaps
    noTime: [], noStatus: [], notOnMap: []},
  kuehtai: {feed: 'feed-kuehtai.json', low: 1900, high: 2550, down: [], noWayTo: [], village: [],
    farWalk: ['Sonnenlift Skiwegb', 'Sonnenlift Übungshangb'],             // they start 115 m from the top of the Sonnenlift: named under Known gaps
    noTime: ['KühTeppich', 'Wunderteppich', 'Förderband'], noStatus: ['16r'], notOnMap: []}        // the feed had run 16 both open and closed
};
for (const [area, known] of Object.entries(AREAS)) {
  const src = ['i18n', area + '/data', area + '/resort', 'router', 'guide', 'status', 'times'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n');
  const R = new Function(src + ';return {rows: parseRows(ROWS), buildGraph, buildGuide, readStatus, findRoute, steepest, small, RUN_STATS, OFFICIAL, TIMES, LIFT_TITLES, RESORT}')();
  const runs = R.rows.filter(r => !r.lift), lifts = R.rows.filter(r => r.lift), g = R.buildGraph(R.rows), guide = R.buildGuide(R.rows), states = R.readStatus(JSON.parse(fs.readFileSync(__dirname + '/' + known.feed)), guide).states;
  const name = r => r.lift ? r.label || r.name || r.type : (r.label || r.name || 'link') + r.kind, at = p => p.x + ',' + p.y, tops = r => r.pts[0].z - r.pts.at(-1).z;
  const say = r => `${area}, ${r.lift ? 'lift' : 'run'} ${name(r)} (row ${r.id}): `, walk = p => p ? p.steps.filter(s => s.walk).reduce((a, s) => a + s.len, 0) : Infinity, way = (a, b, o = {level: 3}) => R.findRoute(g, a, b, o);
  const [W, N] = R.RESORT.relief, inside = p => { const lon = (R.RESORT.grid[1] + p.gx / 5e4) * 111319.49, lat = Math.log(Math.tan(Math.PI / 4 + (R.RESORT.grid[0] + p.gy / 5e4) * Math.PI / 360)) * 6378137; return lon > W && lon < W + 19568 && lat < N && lat > N - 14676; };
  const used = new Set(), seen = (list, x) => { const yes = !!known[list]?.includes(x); if (yes) used.add(list + x); return yes; };

  // Both: on the map picture, at sensible heights, nothing doubled
  const all = new Set();
  for (const r of R.rows) {
    for (const p of r.pts) { assert([p.x, p.y, p.z].every(Number.isFinite), say(r) + 'broken point'); assert(inside(p), say(r) + 'outside the relief'); assert(p.z > known.low && p.z < known.high, say(r) + p.z + ' m'); }
    assert(r.len > 0, say(r) + 'no length'); const k = name(r) + r.pts.map(at); assert(!all.has(k), say(r) + 'is there twice'); all.add(k);
  }

  // Phones keep marks on lifts by row number: pieces added by our own script must not move the others
  assert(R.rows.every((r, i) => !r.shared || R.rows.slice(i).every(x => x.shared)), area + ': shared pieces must come last');

  // Runs
  const next = {};
  for (const r of runs) for (let i = 1; i < r.pts.length; i++) (next[at(r.pts[i - 1])] ||= []).push([at(r.pts[i]), Math.hypot(r.pts[i].x - r.pts[i - 1].x, r.pts[i].y - r.pts[i - 1].y), r]);
  for (const r of runs) {
    let lowest = Infinity, climb = 0; for (const p of r.pts) { lowest = Math.min(lowest, p.z); climb = Math.max(climb, p.z - lowest); }
    if (!r.twoWay) { assert(tops(r) >= (r.len < 50 ? -8 : -5), say(r) + `drawn uphill, ${-tops(r)} m`); assert(climb <= 17 || seen('climbs', name(r)), say(r) + `climbs ${climb} m on the way`); }
    assert('brksu'.includes(r.kind), say(r) + 'no colour'); assert(R.steepest(r.pts) < 100, say(r) + 'a cliff: ' + R.steepest(r.pts));
    assert(Math.min(...lifts.map(l => walk(way(l.pts.at(-1), r.pts[0])))) < 80 || seen('farWalk', name(r)), say(r) + 'no lift leads to it');
    if (!seen('village', name(r))) assert(Math.min(...lifts.map(l => walk(way(r.pts.at(-1), l.pts[0])))) < 80, say(r) + 'leads to no lift');
    // The planner can ski it, at its own difficulty
    const p = way(r.pts[0], r.pts.at(-1), {level: r.level}); assert(p, say(r) + 'cannot be skied from its top to its end'); assert(p.level <= r.level, say(r) + 'the way down it is harder than the run');
    // It does not break off where it shares a piece with another run
    if (r.label) {
      const top = at(r.pts[0]), other = runs.find(o => o.label && name(o) !== name(r) && o.pts.findIndex((p, i) => i && at(p) === top && o.pts.slice(1, i + 1).reduce((s, q, j) => s + Math.hypot(q.x - o.pts[j].x, q.y - o.pts[j].y), 0) < 58) > 0);
      assert(!other || runs.some(o => o !== r && (at(o.pts.at(-1)) === top || name(o) === name(r) && o.pts.some(p => at(p) === top))), say(r) + 'starts a few metres down ' + (other && name(other)));
      const goes = q => next[q]?.some(e => name(e[2]) === name(r)), todo = goes(at(r.pts.at(-1))) ? [] : [[0, at(r.pts.at(-1))]], done = new Set();
      while (todo.length) { const [len, q] = todo.sort((a, b) => a[0] - b[0]).shift(); if (done.has(q)) continue; done.add(q); assert(!len || !goes(q), say(r) + `breaks off for ${Math.round(len)} m`); for (const [n, l] of next[q] || []) if (len + l <= 115) todo.push([len + l, n]); }
    }
  }
  // Numbers and colours: everything the resort lists is on the map, everything on the map is on its list or named above
  const parts = r => r.label.split(' ')[0].split('/');
  for (const [k, list] of Object.entries(R.OFFICIAL)) for (const n of list.split(' ')) if (!seen('notOnMap', n)) assert(runs.some(r => r.label && parts(r).includes(n) && r.kind === k), `${area}: run ${n} (${k}) of the resort's list is not on the map`);
  for (const o of guide.values()) if (!states[o.key] && (o.lift ? !R.small(o.row) || o.name in R.LIFT_TITLES : o.label)) assert(seen('noStatus', o.lift ? name(o.row) : o.label + o.kind), `${area}: ${o.label || o.name} has no status`);
  // The numbers on a run's card fit the line on the map
  const mapped = {}; for (const r of runs) if (r.label) { const m = mapped[r.key] ||= {len: 0, top: 0, low: 9999}; m.len += r.len; for (const p of r.pts) { m.top = Math.max(m.top, p.z); m.low = Math.min(m.low, p.z); } }
  for (const [k, m] of Object.entries(mapped)) { const c = guide.get(k); assert(Math.abs(c.len - m.len) <= Math.max(6, m.len * .02), `${area}: ${k} says ${c.len} m, drawn ${Math.round(m.len)} m`); assert(Math.abs(c.top - m.top) <= 5 && Math.abs(c.low - m.low) <= 5, `${area}: ${k} heights ${c.top}-${c.low}, drawn ${m.top}-${m.low}`); }

  // Lifts
  for (const l of lifts) {
    const [a, b] = l.pts, n = name(l), little = R.small(l) && !(l.label || l.name); assert.equal(l.pts.length, 2, say(l) + 'not two ends');
    assert(little || l.name, say(l) + 'no name'); assert(['gondola', 'chair_lift', 't-bar', 'platter', 'rope_tow', 'magic_carpet', 'funicular'].includes(l.type), say(l) + 'unknown kind ' + l.type);
    if (!seen('down', n)) assert(b.z > a.z, say(l) + 'does not go up');
    if (l.min) { const v = l.len / l.min / 60; assert(v > .5 && v < 13, say(l) + `rides at ${v.toFixed(1)} m a second`); }
    if (['gondola', 'chair_lift'].includes(l.type)) assert(l.seats > 0 && l.seats <= 40, say(l) + 'seats');
    if (!little && !seen('noTime', n)) { const t = R.TIMES[n]; assert(t && /^\d\d:\d\d$/.test(t[0]) && t[0] < t[1], say(l) + 'no opening times'); }
    if (!R.small(l)) assert(way(a, b)?.steps.every(s => s.row === l), say(l) + 'the planner does not ride it');      // routes never start at a practice carpet
    if (!seen('noWayTo', n)) assert(Math.min(...lifts.filter(x => x !== l).map(x => walk(way(x.pts.at(-1), a)))) < 150, say(l) + 'nothing leads to it');
    assert(Math.min(...lifts.map(x => walk(way(b, x.pts[0])))) < 150, say(l) + 'no way on from its top');
  }
  for (const n of Object.keys(R.TIMES)) assert(lifts.some(l => name(l) === n), `${area}: times for ${n}, which is not on the map`);

  // Closing any one of them: no route uses it any more
  let tried = 0;
  for (const key of guide.keys()) for (const r of guide.get(key).rows) { const p = way(r.pts[0], r.pts.at(-1), {level: 3, closed: new Set([key])}); tried++; assert(!p || !p.steps.some(s => s.row?.key === key), say(r) + 'used although closed'); }
  // Exceptions that are no longer needed must go
  for (const [list, names] of Object.entries(known)) if (Array.isArray(names)) for (const n of names) assert(used.has(list + n), `${area}: ${n} is no longer an exception (${list})`);
  console.log(`${area}: ${runs.length} pieces of ${Object.keys(mapped).length} numbered runs, ${lifts.length} lifts, ${tried} closings`);
}
console.log('ERR []');
