'use strict';
// Open or closed, from the feed behind the resort's own interactive map (winter.intermaps.com/soelden). No DOM here.
// The feed is not documented. Anything it does not list, or calls something other than open or closed, stays unknown.
const FEED = 'https://winter.intermaps.com/soelden/data?lang=en';
// Our places -> names in the feed. Matched by name and by the resort's own coordinates; places without a clear match are left out.
const HUTS = {
  'Alpengasthof Sonneck': ['Alpine guesthouse Sonneck'], 'Bergzauber': ['Bergzauber'], 'Bubis Schi & Almhütte': ['Bubis Schi- & Almhütte'], "Eugen's Obstlerhütte": ["Eugen's Obstlerhütte"],
  'Falcon': ['Falcon Marktrestaurant', 'Falcon A-la-Carte Restaurant'], 'Gaislachalm': ['Alpine guesthouse Gaislach Alm'], 'Gampe': ['Gampe Alm'], 'Gampe Thaya': ['Gampe Thaya'], 'Heide Alm': ['Heidealm'], 'Hühnersteign': ['Hühnersteign'],
  'Ice Q': ['ice Q Gourmetrestaurant at 3048 m'], 'Löple Alm': ['Löple Alm'], 'Panoramaalm': ['Panorama Alm'], 'Restaurant Rettenbach': ['Rettenbach Market Restaurant'], 'Restaurant Schwarzkogel': ['Restaurant Schwarzkogl'], 'Rotkogelhütte': ['Rotkogelhütte'],
  "s'Finale": ["s'Finale"], "'s Pfandl": ["s'Pfandl"], 'Sonnblick': ['Sonnblick'], 'Stabele Alm': ['Stabele Alm'], 'Stabele Schirmbar': ['s`Stabele Bar'], 'Tiefenbachgletscher SB Restaurant': ['Tiefenbach Gletscher Restaurant'], 'Wirtshaus Giggijoch': ['Wirtshaus Giggijoch']
};
function readStatus(feed, guide) {
  const known = list => list.filter(o => o.status === 'open' || o.status === 'closed'), byId = {};
  for (const o of known(feed.lifts)) byId['L' + o.number] = o.status;
  for (const o of known(feed.slopes)) {
    const name = o.popup.title.replace(/^(Piste|Skiroute) Nr\. |^Skirouten /, '');
    // Two runs are titled 19, and only the number tells 19 from 19a. For 22a it is the title that is right.
    byId['R' + (o.number?.startsWith(name) ? o.number : name)] = o.status;
  }
  const states = {};
  for (const g of guide.values()) {
    let s;
    if (g.lift) s = g.label ? byId['L' + g.label] : known(feed.lifts).find(o => o.popup.title === 'SL ' + g.name)?.status;
    else if (g.label) {                                   // 8/10 is shared: closed only when both are
      const parts = g.label.split('/').map(p => byId['R' + p]);
      s = parts.includes('open') ? 'open' : parts.every(p => p === 'closed') ? 'closed' : undefined;
    }
    if (s) states[g.key] = s;
  }
  const food = known(feed.pois?.[202] || []), huts = {};   // 202: food and drink. This one is open or closed at this moment, not for the day.
  for (const [name, titles] of Object.entries(HUTS)) {
    const s = titles.map(t => food.find(o => o.popup.title.trim() === t)?.status);
    if (s.includes('open')) huts[name] = 'open'; else if (s.every(x => x === 'closed')) huts[name] = 'closed';
  }
  const count = list => [list.filter(o => o.status === 'open').length, list.length];
  return {at: feed.lastUpdate, states, huts, lifts: count(feed.lifts), runs: count(feed.slopes)};
}
if (typeof module !== 'undefined') module.exports = {readStatus, HUTS};
