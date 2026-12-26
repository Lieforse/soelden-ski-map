// The resort feed, matched to the map. feed.json is the real feed of 25 Dec 2026, 18:31, cut down to the fields used.
const assert = require('assert'), fs = require('fs'), d = __dirname + '/../docs/';
const src = ['i18n', 'soelden/data', 'soelden/resort', 'router', 'guide', 'status'].map(f => fs.readFileSync(d + f + '.js', 'utf8').replace("'use strict';", '').replace(/if \(typeof module.*\n?/, '')).join('\n');
const {guide, readStatus} = new Function(src + ';return {guide: buildGuide(parseRows(ROWS)), readStatus}')();
const feed = () => JSON.parse(fs.readFileSync(__dirname + '/feed.json', 'utf8'));
const run = f => { const r = readStatus(f, guide), by = n => [...new Set([...guide.values()].filter(g => (g.label || g.name) === n).map(g => r.states[g.key]))].join(); return {r, by}; };
const set = (f, title, status, number) => { const o = [...f.lifts, ...f.slopes].find(o => o.popup.title === title && (!number || o.number === number)); assert(o, title); o.status = status; return f; };

let {r, by} = run(feed());
assert.deepEqual([r.lifts, r.runs], [[8, 31], [20, 58]]);
for (const [n, s] of Object.entries({C30: 'open', C38: 'open', C31: 'closed', 'Innerwald I': 'open', 'Innerwald II': 'open', E64: 'closed', 11: 'open', 13: 'closed', 19: 'open', '19a': 'open', '22a': 'open', 70: 'closed', Gaislachalm: 'open', '8/10': 'open', 35: '', '7b': '', Mini: '', Funslope: ''})) assert.equal(by(n), s, n);
// Look-alikes stay apart
({by} = run(set(feed(), 'Piste Nr. 19', 'closed', '19a'))); assert.deepEqual([by('19'), by('19a')], ['open', 'closed']);
({by} = run(set(feed(), 'Piste Nr. 22a', 'closed'))); assert.deepEqual([by('22'), by('22a')], ['open', 'closed']);
({by} = run(set(feed(), 'SL Innerwald II', 'closed'))); assert.deepEqual([by('Innerwald I'), by('Innerwald II')], ['open', 'closed']);
// Shared sections close only with both runs
({by} = run(set(feed(), 'Piste Nr. 8', 'closed'))); assert.equal(by('8/10'), 'open');
({by} = run(set(set(feed(), 'Piste Nr. 8', 'closed'), 'Piste Nr. 10', 'closed'))); assert.equal(by('8/10'), 'closed');
// Words we do not know are not a status
({by} = run(set(feed(), '10EUB Giggijoch', 'preparing'))); assert.equal(by('C30'), '');
const none = [...guide.values()].filter(g => (g.label || /Innerwald/.test(g.name)) && !r.states[g.key]).map(g => g.label);
console.log('without a status:', none.join(', ')); assert.deepEqual([...new Set(none)].sort(), ['35', '7b', 'Abfahrt zur Pension Waldesruh', 'Funslope', 'Mini']);
// Huts: every name in the table exists on the map and in the feed
const {HUTS, PLACES_DATA} = new Function(src + ';return {HUTS, PLACES_DATA}')(), titles = feed().pois[202].map(o => o.popup.title.trim());
for (const [name, list] of Object.entries(HUTS)) { assert(PLACES_DATA.split('\n').some(l => 'FH'.includes(l[0]) && l.split('|')[1] === name), name); for (const t of list) assert(titles.includes(t), t); }
assert.equal(r.huts.Gaislachalm, 'open'); assert.equal(r.huts['Rotkogelhütte'], 'closed'); assert.equal(Object.keys(r.huts).length, Object.keys(HUTS).length); console.log('huts:', Object.keys(HUTS).length);
