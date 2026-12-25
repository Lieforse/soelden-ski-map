'use strict';
// Plain-language run descriptions, worked out from measured gradients. No DOM here.
const COLOURS = {b: 'Blue', r: 'Red', k: 'Black', s: 'Ski route', u: 'Ungraded'};
const TAGS = {
  easy: ['Newbie friendly', 'Blue, steepest 100 m drops at most 35 m, and under 6% of its length is steeper than 30%.'],
  gentle: ['Gentlest', 'Blue, and the steepest 100 m drops 25 m or less.'],
  carve: ['Carving', 'Groomed blue or red, 600 m or longer, with at least half its length at a steady 20–45% and little that is flat or extreme.'],
  steep: ['Steep', 'Steepest 100 m drops 50 m or more, or at least 15% of its length is over 45%.'],
  long: ['Long', 'At least 2.5 km mapped.'],
  board: ['Snowboard', 'Groomed blue, red or black, 600 m or longer, with no flat stretch over 100 m (under 8% gradient) and less than 15% of its length under 10%.'],
  route: ['Ungroomed', 'Official ski routes: marked but not groomed.']
};
// Things that cannot be measured, with who says so
const NOTES = {
  R31k: ['World Cup race slope, and officially the steepest in Sölden.', 'soelden.com'],
  R13b: ['Described as wide and friendly, good for beginners and for carving.', 'snowplaza.nl', ['easy', 'carve']],
  R14k: ['Wide for a black run.', 'Sölden blog'],
  R1r: ['Described as wide and varied, with great views.', 'snowplaza.nl'],
  R30b: ['The long link from the Rettenbach glacier back to the C31 and A17 lifts.', 'ultimate-ski.com'],
  RFunslopeb: ['A fun slope with bumps and banked turns, not a normal run.', ''],
  RMinib: ['Short practice slope at Giggijoch.', '']
};
const official = {};
for (const [c, list] of Object.entries(OFFICIAL)) for (const n of list.split(' ')) official[n] = c;
const sum = a => a.reduce((x, y) => x + y, 0);

// A run is mapped in pieces. Join each piece to the ones that carry on from its end, so a flat across the join counts as one.
const chains = (r, rows, seen = [r]) => { const e = r.pts.at(-1), next = rows.filter(q => !seen.includes(q) && q.pts[0].x === e.x && q.pts[0].y === e.y); return next.length ? next.flatMap(q => chains(q, rows, [...seen, q]).map(c => [...r.pts, ...c.slice(1)])) : [r.pts]; };
function longestFlat(pts) {                              // metres in a row where every 50 m falls less than 4 m (8%)
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const z = d => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; return pts[i - 1].z + (pts[i].z - pts[i - 1].z) * (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); };
  let best = 0, from = null;
  for (let x = 0; x + 50 <= cum.at(-1); x += 10) if (z(x) - z(x + 50) < 4) { from ??= x; best = Math.max(best, x + 50 - from); } else from = null;
  return best;
}
function measure(rows) {                                // for links without a number
  const h = [0, 0, 0, 0, 0]; let len = 0, top = 0, low = 9999, max = 0;
  for (const r of rows) {
    len += r.len; max = Math.max(max, steepest(r.pts));
    r.pts.forEach((p, i) => { top = Math.max(top, p.z); low = Math.min(low, p.z); if (i) { const q = r.pts[i - 1], d = p.d - q.d, s = d ? (q.z - p.z) / d * 100 : 0; h[s < 10 ? 0 : s < 20 ? 1 : s < 30 ? 2 : s < 45 ? 3 : 4] += d; } });
  }
  return {len, top, low, max, h};
}
function buildGuide(rows) {
  const stats = new Map(RUN_STATS.split('\n').map(l => { const f = l.split('|'); return ['R' + f[1] + f[0], {len: +f[2], top: +f[3], low: +f[4], max: +f[5], h: f[6].split(',').map(Number)}]; }));
  const guide = new Map();
  for (const r of rows) {
    if (r.lift) { guide.set(r.key, {key: r.key, lift: true, label: r.label, name: r.name || {magic_carpet: 'Moving carpet', rope_tow: 'Rope tow'}[r.type], row: r, rows: [r], tags: []}); continue; }
    const g = guide.get(r.key) || {key: r.key, kind: r.kind, label: r.label, rows: [], tags: []};
    g.rows.push(r); guide.set(r.key, g);
  }
  for (const g of guide.values()) if (!g.lift) {
    const m = stats.get(g.key) || measure(g.rows), tot = sum(m.h) || 1, f = m.h.map(v => v / tot), k = g.kind, known = !!g.label;
    Object.assign(g, m, {share: f});
    // Steepest-100 m needs 100 m of run; for shorter pieces use the whole drop
    g.max = Math.round(g.max || (g.top - g.low) / g.len * 100);
    if (known && k === 'b' && g.max <= 35 && f[3] + f[4] <= .06) g.tags.push('easy');
    if (known && k === 'b' && g.max <= 25) g.tags.push('gentle');
    if (known && 'br'.includes(k) && g.len >= 600 && f[2] + f[3] >= .5 && f[0] <= .15 && f[4] <= .08 && g.max < 50) g.tags.push('carve');
    if (known && (g.max >= 50 || f[4] >= .15)) g.tags.push('steep');
    if (known && g.len >= 2500) g.tags.push('long');
    g.flat = Math.max(...g.rows.map(r => Math.max(...chains(r, g.rows).map(longestFlat))));
    if (known && 'brk'.includes(k) && g.len >= 600 && f[0] < .15 && g.flat <= 100) g.tags.push('board');
    if (k === 's') g.tags.push('route');
    for (const t of NOTES[g.key]?.[2] || []) if (!g.tags.includes(t)) g.tags.push(t);
    // Which way it faces, weighted by drop
    let x = 0, y = 0, d = 0;
    for (const r of g.rows) for (let i = 1; i < r.pts.length; i++) { const a = r.pts[i - 1], b = r.pts[i], dz = Math.max(0, a.z - b.z), l = Math.hypot(b.x - a.x, b.y - a.y) || 1; x += (b.x - a.x) / l * dz; y += (b.y - a.y) / l * dz; d += dz; }
    g.facing = d > 40 && Math.hypot(x, y) / d > .6 ? ['east', 'northeast', 'north', 'northwest', 'west', 'southwest', 'south', 'southeast'][Math.round(Math.atan2(y, x) / (Math.PI / 4) + 8) % 8] : '';
    g.text = text(g, f);
    const parts = g.label.split('/'), o = parts.every(p => official[p] === official[parts[0]]) ? official[parts[0]] : '';
    g.check = NOTES[g.key] && !o ? '' : !g.label || g.kind === 'u' ? 'This link has no official number.' : !o ? 'Not on the resort’s status list, so check the signs.' : o !== g.kind ? `The resort lists ${g.label} as ${COLOURS[o].toLowerCase()}. This short section is mapped as ${COLOURS[g.kind].toLowerCase()}.` : '';
  }
  return guide;
}
function text(g, f) {
  const out = [], steep = f[3] + f[4];
  if (f[4] >= .3) out.push('Very steep for much of the way.');
  else if (steep >= .5) out.push('Steep for more than half its length.');
  else if (f[0] + f[1] >= .7) out.push('Gentle most of the way.');
  else if (f[2] + f[3] >= .5 && f[4] < .08) out.push('Steady, moderate pitch.');
  else if (f[4] >= .08) out.push('Mixed pitch with some very steep parts.');
  else out.push('Mixed: easy stretches with steeper pitches between.');
  if (g.kind === 'b' && g.max > 30) out.push(`Not flat everywhere: its steepest 100 m drops ${g.max} m.`);
  if (g.flat > 100) out.push(`Longest flat stretch: about ${g.flat} m, so keep your speed, especially on a snowboard.`);
  if (g.facing === 'northeast') out.push('Faces northeast: some early sun, then shade.');
  else if (/east/.test(g.facing)) out.push(`Faces ${g.facing}: morning sun.`);
  else if (/north/.test(g.facing)) out.push(`Faces ${g.facing}: little sun in midwinter.`);
  else if (g.facing) out.push(`Faces ${g.facing}: afternoon sun, softer snow late in the day.`);
  return out.join(' ');
}
if (typeof module !== 'undefined') module.exports = {buildGuide};
