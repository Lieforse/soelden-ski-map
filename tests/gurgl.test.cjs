// Gurgl: colours, status, lift times and ways. feed-gurgl.json is the real feed of 26 Dec 2026, 11:42, cut down to the fields used.
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const src = ['i18n', 'gurgl/data', 'gurgl/resort', 'router', 'guide', 'status', 'times'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n');
const R = new Function(src + ';return {rows: parseRows(ROWS), parseRows, buildGraph, buildGuide, findRoute, reached, readStatus, lastRide, RESORT, LIFT_TITLES, HUTS, TIMES, PLACES_DATA}')();
const feed = () => JSON.parse(fs.readFileSync(__dirname + '/feed-gurgl.json', 'utf8')), guide = R.buildGuide(R.rows), by = (r, n, k) => { const g = [...guide.values()].find(g => (g.label || g.name) === n && (!k || g.kind === k)); assert(g, n); return r.states[g.key]; };
const r = R.readStatus(feed(), guide);
assert.deepEqual([r.lifts, r.runs, Object.keys(r.huts).length], [[18, 26], [38, 50], 10]);
for (const [n, s] of Object.entries({'Plattachbahn I': 'closed', 'Plattachbahn II': undefined, 'Kirchenkarbahn II': 'closed', 'Top Wurmkoglbahn I': 'open', 'Bruggenbodenlift': 'open', 'Snow Cab': undefined, 12: 'open', '12 Talabfahrt': 'open', '1a': 'closed', 14: 'closed', 44: 'open', Weltcuphang: undefined})) assert.equal(by(r, n), s, n);
assert.equal(by(r, '35', 'k'), 'open'); assert.equal(by(r, '35', 'b'), 'open');
// Look-alikes stay apart
const set = title => { const f = feed(), o = f.slopes.find(o => o.popup.title === title); assert(o, title); o.status = o.status === 'open' ? 'closed' : 'open'; return R.readStatus(f, guide); };
let q = set('Piste 35 blau'); assert.deepEqual([by(q, '35', 'b'), by(q, '35', 'k')], ['closed', 'open']);
q = set('Piste 12 Festkogl Talabfahrt'); assert.deepEqual([by(q, '12'), by(q, '12 Talabfahrt')], ['open', 'closed']);
q = set('Piste 6 Wiesenlift'); assert.equal(by(q, '6'), 'open');
// Everything the resort lists as a run is on the map in the same colour
for (const g of guide.values()) if (!g.lift && g.label && g.label !== 'Weltcuphang') { assert(r.states[g.key], g.label + ' has no status'); assert.equal(g.check, '', g.label + ': ' + g.check); }
for (const n of Object.keys(R.LIFT_TITLES)) assert(R.rows.some(x => x.lift && x.name === n), n);
for (const n of [...R.RESORT.roots, ...R.RESORT.from.map(f => f[1])]) assert(R.rows.some(x => x.lift && x.name === n), n);
for (const n of R.RESORT.guide) assert(R.rows.some(x => x.label === n), n);
for (const n of Object.keys(R.HUTS)) assert(R.PLACES_DATA.split('\n').some(l => l.split('|')[1] === n), n);
// Ways between all lifts. The practice lift Mahdstuhl leads only to its own run 15.
const g = R.buildGraph(R.rows), S = g.lifts.filter(l => !['magic_carpet', 'rope_tow'].includes(l.type));
for (const level of [0, 1, 2]) {
  let ok = 0, n = 0; for (const a of S) for (const b of S) if (a !== b && !/Mahdstuhl/.test(a.name + b.name)) { n++; const p = R.findRoute(g, a.pts[1], b.pts[0], {level}); if (p) { ok++; assert(p.level <= level); for (const s of p.steps) if (s.walk) assert(s.len < 400, 'long walk ' + a.name + ' ' + b.name); } }
  console.log(`level ${level}: ${ok} of ${n} ways`); if (level === 2) assert.equal(ok, n);
}
// The legend says that no run or lift crosses the national border
const lines = fs.readFileSync(__dirname + '/../data-src/gurgl/areas.txt', 'utf8').split('\n').filter(l => l.startsWith('border|')).flatMap(l => l.split('|')[2].split(';')).map(r => r.split(' ').map(p => p.split(',').map(Number)));
const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), cross = (a, b, c, d) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
assert(lines.length > 3); let checked = 0;
for (const x of R.rows) { const p = x.pts.map(q => Array.isArray(q) ? q : [q.gx ?? q.x, q.gy ?? q.y]); assert(p.flat().every(Number.isFinite)); for (let i = 1; i < p.length; i++) { checked++; for (const l of lines) for (let j = 1; j < l.length; j++) assert(!cross(p[i - 1], p[i], l[j - 1], l[j]), (x.label || x.name) + ' crosses the border'); } }
console.log(checked, 'pieces of runs and lifts, none crosses the border');
console.log('ERR []');
