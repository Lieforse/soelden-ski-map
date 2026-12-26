'use strict';
// Open or closed, from the feed behind the resort's own interactive map (FEED, LIFT_TITLES, runId and HUTS are in <resort>/resort.js). No DOM here.
// The feed is not documented. Anything it does not list, or calls something other than open or closed, stays unknown.
function readStatus(feed, guide) {
  if (typeof RESORT === 'object' && RESORT.own) feed = RESORT.own(feed);   // one feed for two areas: only what is in this one
  const known = list => list.filter(o => o.status === 'open' || o.status === 'closed'), byId = {};
  for (const o of known(feed.lifts)) byId['L' + o.number] = o.status;
  for (const o of known(feed.slopes)) byId['R' + runId(o)] = o.status;
  const states = {};
  for (const g of guide.values()) {
    let s;
    if (g.lift) s = g.label ? byId['L' + g.label] : known(feed.lifts).find(o => o.popup.title === LIFT_TITLES[g.name])?.status;
    else if (g.label) {                                   // 8/10 is shared: closed only when both are
      const parts = g.label.split('/').map(p => byId['R' + p] ?? byId['R' + p + '|' + g.kind]);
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
if (typeof module !== 'undefined') module.exports = {readStatus};
