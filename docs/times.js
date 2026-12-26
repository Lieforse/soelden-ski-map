'use strict';
const secs = t => { const [h, m] = t.split(':'); return h * 3600 + m * 60; };
// Last moment to board, in seconds since midnight. A lift without a listed time counts as not running.
function lastRide(lift, down) {
  const t = TIMES[lift.label || lift.name];
  return !t ? 0 : secs(down && t[2] || t[1]);
}
// The latest moment to leave and still catch every lift. find(leave) gives a route or null.
function latestLeave(find, now, end = 22 * 3600) {
  if (!find(now)) return null;
  if (find(end)) return {any: true};
  let lo = now, hi = end; while (hi - lo > 1) { const m = (lo + hi) / 2; if (find(m)) lo = m; else hi = m; }
  const r = find(lo); let t = lo, tight = null;
  for (const s of r.steps) { if (s.row?.lift) { const last = lastRide(s.row, s.down), slack = last - t - boarding(s.row); if (!tight || slack < tight.slack) tight = {slack, last, lift: s.row, down: s.down}; } t += s.sec; }
  return {leave: lo, ...tight};
}

// The season pass for Tirol, shown with the ski passes of each area on its list. Read by hand on snowcard.tirol.at; gurgl.com gives the same prices
const SNOW_CARD = {read: '2026-12-26', until: '2027-05-15', site: 'https://www.snowcard.tirol.at', price: [1227, 982, 613], youth: '2008–2010', child: '2011–2020'};
// Ski pass prices are in <resort>/resort.js. A newer copy counts only if it is all there, and a child pays less than a youth, and a youth less than an adult
function goodPasses(p) {
  const day = /^20\d\d-\d\d-\d\d$/;
  return day.test(p?.read) && p.seasons?.length > 0 && p.seasons.every(([a, b, s]) => day.test(a) && day.test(b) && a <= b && PASS_SEASON_NAMES[s]) && Object.keys(PASSES.born).every(k => p.born?.[k]?.length === 2 && p.born[k].every(Number.isInteger)) &&
    Object.keys(PASSES.prices).every(n => p.prices?.[n]?.length === PASS_SEASON_NAMES.length && [...p.prices[n]].every(v => v?.length === 3 && v[0] > v[1] && v[1] > v[2] && v[2] > 10 && v[0] < 2000));
}
if (typeof module !== 'undefined') module.exports = {goodPasses};
