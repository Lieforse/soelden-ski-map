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
if (typeof module !== 'undefined') module.exports = {TIMES, lastRide, latestLeave};
