'use strict';
// Open or closed, from the feed behind the resort's own interactive map (winter.intermaps.com/soelden). No DOM here.
// The feed is not documented. Anything it does not list, or calls something other than open or closed, stays unknown.
const FEED = 'https://winter.intermaps.com/soelden/data?lang=en';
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
  const count = list => [list.filter(o => o.status === 'open').length, list.length];
  return {at: feed.lastUpdate, states, lifts: count(feed.lifts), runs: count(feed.slopes)};
}
if (typeof module !== 'undefined') module.exports = {readStatus};
