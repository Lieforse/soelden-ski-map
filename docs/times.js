'use strict';
// Lift times from the status page on soelden.com, read on TIMES_READ: first ride, last ride up, last ride down where the page gives one.
// They change during the season. Read them again and change the date with them.
const TIMES_READ = '25 Dec 2026';
const TIMES = {
  "A10": ["08:00", "16:00", "16:30"],
  "A11": ["08:15", "15:30", "16:00"],
  "A12": ["09:00", "16:00"],
  "A13": ["09:00", "16:00"],
  "A14": ["09:00", "16:00"],
  "A16": ["09:00", "16:00"],
  "A17": ["09:00", "16:00"],
  "B20": ["08:30", "22:00", "22:00"],
  "B21": ["09:00", "16:00"],
  "B22": ["09:00", "16:00"],
  "C30": ["08:00", "16:00", "16:30"],
  "C31": ["08:15", "16:00"],
  "C33": ["08:45", "16:00"],
  "C34": ["08:45", "16:00"],
  "C35": ["08:15", "16:00"],
  "C36": ["08:45", "16:00"],
  "C37": ["08:45", "16:00"],
  "C38": ["08:45", "16:00", "16:00"],
  "D50": ["09:00", "16:00"],
  "D51": ["08:30", "15:45"],
  "D52": ["09:15", "15:45"],
  "D53": ["08:45", "16:00", "16:00"],
  "E60": ["09:00", "16:00"],
  "E61": ["09:00", "15:45", "15:45"],
  "E62": ["09:00", "15:45", "15:45"],
  "E63": ["09:00", "15:45"],
  "E64": ["09:00", "16:00"],
  "E65": ["09:00", "16:00"],
  "E66": ["09:00", "15:45"],
  "E67": ["09:00", "15:45"],
  "E69": ["09:00", "16:00"],
};
const secs = t => { const [h, m] = t.split(':'); return h * 3600 + m * 60; };
// Last moment to board, in seconds since midnight. A lift without a listed time counts as not running.
function lastRide(lift, down) {
  const t = TIMES[lift.label || {'Innerwald I': 'B21', 'Innerwald II': 'B22'}[lift.name]];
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

// Where ski passes are sold, from soelden.com (points of sale), read on PASS_READ. Positions: OpenStreetMap.
// desk and machine: hours, every day. only: when the desk is open at all.
const PASS_READ = '2026-12-26', PASS_LIST = 'https://www.soelden.com/en/activities/winter/skiing-snowboarding/skipasses-prices/winter';
const PASS_PLACES = [
  {name: 'Ski passes, Gaislachkoglbahn valley station', pos: [46.959759, 11.009165], desk: ['08:00', '16:30'], machine: ['07:00', '22:00']},
  {name: 'Ski passes, Giggijochbahn valley station', pos: [46.972394, 11.008999], desk: ['08:00', '16:30'], machine: ['00:00', '24:00'], only: 'The desk opens only when the Giggijochbahn runs.'},
  {name: 'Ski passes, tourist office Sölden', pos: [46.969244, 11.009169], machine: ['00:00', '24:00']},
  {name: 'Ski passes, Hochsölden-Rotkogl middle station', pos: [46.976292, 10.982679], desk: ['09:00', '16:00'], only: 'The desk opens only when the Hochsölden lift runs.'},
  {name: 'Ski passes, glacier road toll station', pos: [46.963447, 10.979358], desk: ['07:30', '16:30'], only: 'The desk opens only when the glacier road is open.'}
];
// Cash desk prices in euros, as read on that day from PASS_LIST (the resort's PDF of 5 Feb 2026 says the same). The app uses this copy
// until it has a newer one from PASS_LIVE, which a daily job on GitHub writes with scripts/fetch-prices.mjs.
// seasons: first day, last day, place in PASS_SEASON_NAMES. prices: name: [adult, youth, child] for each season. born: years
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices/prices.json';
const PASS_SEASON_NAMES = ['Pre-season', 'Main season', 'Peak season'];
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018], small: [2019, 2022]},
  seasons: [['2026-11-12', '2026-12-04', 0], ['2026-12-05', '2026-12-18', 1], ['2026-12-19', '2027-01-06', 2], ['2027-01-07', '2027-01-29', 1], ['2027-01-30', '2027-02-26', 2], ['2027-02-27', '2027-04-18', 1]],
  prices: {
    'From 11:00': [[75.5, 60, 41.5], [78.5, 63, 43], [80, 64, 44]],
    'From 12:00': [[69.5, 55.5, 38], [72.5, 58, 40], [74, 59, 40.5]],
    'From 13:00': [[63.5, 51, 35], [66, 53, 36.5], [67.5, 54, 37]],
    '1 day': [[81, 65, 44.5], [84.5, 67.5, 46.5], [86.5, 69, 47.5]],
    '1.5 days, from 11:00': [[148, 118.5, 81.5], [154.5, 123.5, 85], [157.5, 126, 86.5]],
    '2 days': [[161, 129, 88.5], [168, 134.5, 92.5], [171.5, 137, 94]],
    '3 days': [[236.5, 189, 130], [246.5, 197, 135.5], [251.5, 201, 138.5]],
    '4 days': [[309, 247.5, 170], [322, 258, 177], [329, 263, 181]],
    '5 days': [[384.5, 307.5, 211.5], [400.5, 320.5, 220.5], [409, 327, 225]],
    'Any 5 of 7 days': [[405.5, 324.5, 223], [422.5, 338, 232.5], [431.5, 345, 237]],
    '6 days': [[450, 360, 247.5], [469, 375, 258], [478.5, 383, 263]],
    'Any 6 of 8 days': [[480.5, 384.5, 264], [501, 400.5, 275.5], [511, 409, 281]],
    '7 days': [[498.5, 398.5, 274], [519.5, 415.5, 285.5], [530, 424, 291.5]]
  }};
// All there, and a child pays less than a youth, and a youth less than an adult
function goodPasses(p) {
  const day = /^20\d\d-\d\d-\d\d$/;
  return day.test(p?.read) && p.seasons?.length > 0 && p.seasons.every(([a, b, s]) => day.test(a) && day.test(b) && a <= b && PASS_SEASON_NAMES[s]) && ['youth', 'child', 'small'].every(k => p.born?.[k]?.length === 2 && p.born[k].every(Number.isInteger)) &&
    Object.keys(PASSES.prices).every(n => p.prices?.[n]?.length === 3 && [...p.prices[n]].every(v => v?.length === 3 && v[0] > v[1] && v[1] > v[2] && v[2] > 10 && v[0] < 2000));
}
if (typeof module !== 'undefined') module.exports = {TIMES, lastRide, latestLeave, PASSES, PASS_LIST, goodPasses};
