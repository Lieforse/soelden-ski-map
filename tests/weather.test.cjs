// Weather readers and the snowboard rule. weather.json holds real answers from 25 Dec 2026, about 18:30.
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const {readers, freshStations, validBulletin, topLevel, steps} = new Function(['soelden/resort', 'weather'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n') + ';return {readers, freshStations, validBulletin, topLevel, steps}')(), raw = JSON.parse(fs.readFileSync(__dirname + '/weather.json', 'utf8'));
const now = Date.parse('2026-12-25T18:45:00+01:00'), H = 36e5;
const st = readers.stations(raw.stations);
assert.deepEqual(st.map(s => [s.id, s.z, s.temp, s.change]), [['e', 2970, -2.5, 19.7], ['g', 2532, -0.3, 10.2], ['v', 1382, 2.5, 5]]);
assert.equal(freshStations(st, now).length, 3); assert.equal(freshStations(st, now + 4 * H).length, 0);        // old readings go
assert.equal(freshStations(readers.stations({features: raw.stations.features.map(f => ({...f, properties: {...f.properties, LT: undefined}}))}), now).length, 0);
const b = readers.bulletin(raw.bulletin);
assert.deepEqual(b.ratings.map(r => [r.level, r.above, r.below]), [[3, undefined, '2000'], [4, '2000', undefined]]); assert.equal(topLevel(b), 4);
assert(validBulletin(b, now)); assert(!validBulletin(b, now + 24 * H));                                        // and so do old bulletins
assert.throws(() => readers.bulletin({bulletins: raw.bulletin.bulletins.filter(x => !x.regions.some(r => r.regionID === 'AT-07-20'))}));
const [g] = readers.forecast(raw.forecast), s = steps(g.hours, g.hours[0].t);
assert.equal(s.length, 8); assert.equal(s[1].t - s[0].t, 3 * H); assert(g.hours.every(h => h.sky));
assert.equal(s[1].snow, g.hours.slice(1, 4).reduce((a, h) => a + h.snow, 0)); assert.equal(steps(g.hours, now + 48 * H).length, 0);

const src = ['i18n', 'soelden/data', 'soelden/resort', 'router', 'guide'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n');
const {guide, longestFlat, chains} = new Function(src + ';return {guide: buildGuide(parseRows(ROWS)), longestFlat, chains}')();
const line = (...p) => p.map(([x, z]) => ({x, y: 0, z}));
assert.equal(longestFlat(line([0, 100], [500, 0])), 0); assert.equal(longestFlat(line([0, 100], [300, 40], [500, 38], [800, -20])), 220);   // 50 m windows from 290 to 510
const a = {pts: line([0, 50], [100, 48])}, c = {pts: line([100, 48], [200, 46])}; assert.equal(longestFlat(chains(a, [a, c])[0]), 200);   // a flat across two pieces is one flat
const board = k => [...guide.values()].filter(o => o.kind === k && o.tags.includes('board')).map(o => o.label);
console.log('snowboard:', board('b').join(' '), '|', board('r').join(' '), '|', board('k').join(' '));
for (const k of 'brk') assert(board(k).length); assert.equal(board('s').length, 0); for (const n of ['8', '30']) assert(!board('b').includes(n));
