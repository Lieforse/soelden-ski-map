// Ski pass prices on a resort's page -> a JSON file.   node scripts/fetch-prices.mjs soelden out/prices.json [saved-page.html]
// Run every day by .github/workflows/prices.yml. Stops with an error if anything on the page is not as expected.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {inflateSync} from 'node:zlib';
// The app's own copy and its check, from docs/<name>/resort.js and docs/times.js
export const load = name => new Function([`${name}/resort`, 'times'].map(f => readFileSync(new URL(`../docs/${f}.js`, import.meta.url), 'utf8').replace(/if \(typeof module.*/, '')).join('\n') + ';return {PASSES, PASS_LIST, PASS_FROM, PASS_SEASON_NAMES, goodPasses}')();
const ROWS = {'from 11.00 am': 'From 11:00', 'from 12.00 am': 'From 12:00', 'from 12.00 noon': 'From 12:00', 'from 01.00 pm': 'From 13:00', 'from 1.00 pm': 'From 13:00', 'from 2.00 pm': 'From 14:00', '1 day': '1 day', '1,5 days from 11.00 am': '1.5 days, from 11:00', '2 days': '2 days', '3 days': '3 days', '4 days': '4 days', '5 days': '5 days', '5 in 7 days': 'Any 5 of 7 days', '6 days': '6 days', '6 in 8 days': 'Any 6 of 8 days', '7 days': '7 days'};
const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
// Stubai: one table row per pass, columns adult, child, teenager, senior; the winter part comes first, then the spring part
const STUBAI = {'valid from 8.00/8.30 a.m.': '1 day', 'valid from 11.00 a.m.': 'From 11:00', 'valid from 12.00 p.m.': 'From 12:00', 'valid from 1 p.m.': 'From 13:00', '1 1/2-day ski pass': '1.5 days, from 12:00', '2-day ski pass': '2 days', '2 1/2-day ski pass': '2.5 days, from 12:00', '3-day ski pass': '3 days', '4-day ski pass': '4 days', '5-day ski pass': '5 days', '5 days (out of 6)': 'Any 5 of 6 days', '6-day ski pass': '6 days', '7-day ski pass': '7 days'};
function readStubai(html) {
  const at = ['titlewinter', 'titlespring', 'titlewintersingle'].map((n, i) => html.search(new RegExp(`id="accordionItemHeader-${n}${i < 2 ? '\\d' : ''}`))), prices = {}, seasons = [], text = plain(html);
  if (at.some((p, i) => p < 0 || p < at[i - 1])) throw new Error('Season headings not found');
  for (const s of [0, 1]) {
    const part = html.slice(at[s], at[s + 1]), m = plain(part.slice(part.indexOf('>') + 1)).match(/(\d\d)\.(\d\d)\.(\d{4}) - (\d\d)\.(\d\d)\.(\d{4})/); if (!m) throw new Error('Season dates not found');
    seasons.push([`${m[3]}-${m[2]}-${m[1]}`, `${m[6]}-${m[5]}-${m[4]}`, s]);
    for (const [table] of part.matchAll(/<table[\s\S]*?<\/table>/g)) {
      const rows = [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => [...r[0].matchAll(/<t[dh][\s\S]*?<\/t[dh]>/g)].map(c => plain(c[0]))), head = rows[0], cols = [/adult/i, /teen/i, /child/i].map(n => head.findIndex(c => n.test(c)));
      for (const r of rows) { const n = STUBAI[r[0]] || STUBAI[r[0]?.replace(/ ?\(1st day.*/, '')]; if (n) (prices[n] ||= [])[s] ||= cols.map(c => { const v = r[c]?.match(/^(\d+,\d\d) €$/); return v ? +v[1].replace(',', '.') : NaN; }); }
    }
  }
  const born = {}; for (const [k, n] of [['youth', 'youths'], ['child', 'children']]) born[k] = text.match(new RegExp(`rate for ${n} born between (\\d{4}) - (\\d{4})`))?.slice(1).map(Number);
  return {seasons, prices, born};
}
// Pitztal: a PDF made with Excel, one for each winter. A line of the table is the text at one height, in the order from left to right
const PITZTAL = {'from 2.00 pm': 'From 14:00', 'from 1.00 pm': 'From 13:00', 'from 11.00 am': 'From 11:00', 1: '1 day'};
export function pdfLines(buf) {
  const rows = {}; let page = 0;
  for (let i = 0; (i = buf.indexOf('stream', i)) >= 0; i += 6) {
    if (buf.toString('latin1', i - 3, i) === 'end') continue;
    let s; try { s = inflateSync(buf.subarray(buf.indexOf('\n', i) + 1)).toString('latin1'); } catch { continue; }
    if (!/\bBT\b/.test(s)) continue; page++;
    for (const [, x, y, body] of s.matchAll(/1 0 0 1 ([\d.]+) ([\d.]+) Tm([\s\S]*?)\bET\b/g)) (rows[`${page} ${y}`] ||= []).push([+x, [...body.matchAll(/\(((?:\\.|[^\\)])*)\)/g)].map(m => m[1].replace(/\\(.)/g, '$1')).join('')]);
  }
  return Object.values(rows).map(r => r.sort((a, b) => a[0] - b[0]).map(c => c[1].trim()).filter(Boolean));
}
function readPitztal(buf) {
  const lines = pdfLines(buf), text = lines.map(l => l.join(' ')).join(' | '), prices = {}, born = {}, day = d => d.split('.').reverse().join('-');
  const head = lines.find(l => l[0] === 'Ski pass days'), when = text.match(/Pitztal Glacier \/\/ ([\d.]{10}) - ([\d.]{10})/); if (head?.join() !== 'Ski pass days,Adult,Youth,Children' || !when) throw new Error('Price table or season not found');
  for (const l of lines) { const n = l[0]?.replace('*', ''), m = n?.match(/^(\d+) in (\d+)$/), k = m ? `Any ${m[1]} of ${m[2]} days` : PITZTAL[n]; if (k && l.length === 4) prices[k] ||= [l.slice(1).map(v => /^\d+,\d\d$/.test(v) ? +v.replace(',', '.') : NaN)]; }
  for (const [k, n] of [['youth', 'YOUTH'], ['child', 'CHILD']]) born[k] = text.match(new RegExp(`${n} RATE: born between (\\d{4}) and (\\d{4})`))?.slice(1).map(Number);
  return {seasons: [[day(when[1]), day(when[2]), 0]], prices, born};
}
// Hochoetz and Kühtai have the same prices and each its own page. A table with a one-day pass starts the next season; its dates stand before it, on Kühtai’s page with “bis”
const KH = [[/^(Morning|Vormittagsk)/, 'Morning, until 12:30'], [/^(from|ab) 11/, 'From 11:00'], [/^(from|ab) 12/, 'From 12:00'], [/^(from 1[: ]|ab 13)/, 'From 13:00'], [/^(from 2[: ]|ab 14)/, 'From 14:00'], [/^1-(day|Tages)/, '1 day'], [/^(\d+)-(day|Tages)/, 0]];
function readHochoetzKuehtai(html, order) {
  const prices = {}, ranges = [], text = plain(html), born = {}; let n = -1, end = 0;
  for (const m of html.matchAll(/<table[\s\S]*?<\/table>/g)) {
    const rows = [...m[0].matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => [...r[0].matchAll(/<t[dh][\s\S]*?<\/t[dh]>/g)].map(c => plain(c[0])).filter(Boolean)), found = rows.flatMap(r => { const k = KH.find(k => k[0].test(r[0])); return k && r.length >= 4 ? [[k[1] || r[0].match(/^\d+/)[0] + ' days', r.slice(1, 4).map(v => /^(€ )?\d+[,.]\d+( €)?$/.test(v) ? +v.replace(/[€ ]/g, '').replace(',', '.') : NaN)]] : []; });
    if (n >= order.length - 1 && found.some(f => f[0] === '1 day') || !found.length) continue;      // group prices follow
    if (found.some(f => f[0] === '1 day')) { n++; for (const [, d, mo, y, d2, m2, y2] of plain(html.slice(end, m.index)).matchAll(/(?<!Vom )(\d\d)\.(\d\d)\.(?:20)?(\d\d)?\s*(?:-|bis)\s*(?:[A-Z][a-z]+, )?(\d\d)\.(\d\d)\.(?:20)?(\d\d)/g)) ranges.push([`20${y || (mo > m2 ? y2 - 1 : y2)}-${mo}-${d}`, `20${y2}-${m2}-${d2}`, order[n]]); }
    if (n >= 0) for (const [k, v] of found) (prices[k] ||= [])[order[n]] ||= v;
    end = m.index + m[0].length;
  }
  // The dates must follow one another without a gap. One start on Hochoetz's page is after its own end (13.04. - 11.04.2027 on 26 Dec 2026), so it is the day after the season before
  const next = d => new Date(Date.parse(d) + 864e5).toISOString().slice(0, 10); ranges.sort((a, b) => a[1] < b[1] ? -1 : 1);
  ranges.forEach((r, i) => { if (!i) return; const day = next(ranges[i - 1][1]); if (r[0] > r[1]) r[0] = day; if (r[0] !== day) throw new Error('Seasons do not follow one another: ' + JSON.stringify(ranges)); });
  for (const [k, w] of [['youth', '(?:Youth|Jugend\\w*)'], ['child', '(?:Children|Kind\\w*)']]) born[k] = text.match(new RegExp(w + '[^\\d]{0,25}(\\d{4}) ?[-–] ?(\\d{4})'))?.slice(1).map(Number);
  return {seasons: ranges, prices, born};
}
export {readHochoetzKuehtai};
export function readPrices(html, read, own) {
  if (Buffer.isBuffer(html)) { const out = {read, ...readPitztal(html)}; for (const n in out.prices) if (!own.PASSES.prices[n]) delete out.prices[n]; if (!own.goodPasses(out)) throw new Error('The list changed, check it by hand: ' + JSON.stringify(out)); return out; }
  const order = own.PASS_LIST.includes('hochoetz') ? [0, 2, 1] : own.PASS_LIST.includes('kuehtai') && [0, 1, 2];
  if (order) { const out = {read, ...readHochoetzKuehtai(html, order)}; for (const n in out.prices) if (!own.PASSES.prices[n]) delete out.prices[n]; if (!own.goodPasses(out)) throw new Error('The page changed, check it by hand: ' + JSON.stringify(out)); return out; }
  if (!own.PASS_LIST.includes('stubaier-gletscher')) return readOetztal(html, read, own);
  const out = {read, ...readStubai(html)}; if (!own.goodPasses(out)) throw new Error('The page changed, check it by hand: ' + JSON.stringify(out)); return out;
}
function readOetztal(html, read, {PASS_FROM, PASS_SEASON_NAMES, goodPasses}) {
  const at = PASS_SEASON_NAMES.map(n => html.search(new RegExp(`<h3[^>]*>\\s*${n}\\s*</h3>`))), iso = (d, m, y) => `20${y}-${m}-${d}`;
  if (at.some((p, i) => p < 0 || p < at[i - 1])) throw new Error('Season headings not found');
  const seasons = [], prices = {}, born = {};
  at.forEach((from, s) => {
    const part = html.slice(from, at[s + 1]);
    for (const [, d, m, y, d2, m2, y2] of part.slice(0, part.indexOf('<table')).matchAll(/(\d\d)\.(\d\d)\.(?:20)?(\d\d)?\s*-\s*(?:[A-Z]{3},\s*)?(\d\d)\.(\d\d)\.(?:20)?(\d\d)/g)) seasons.push([iso(d, m, y || (m > m2 ? y2 - 1 : y2)), iso(d2, m2, y2), s]);
    for (const [table] of part.matchAll(/<table[\s\S]*?<\/table>/g)) {
      const rows = [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => [...r[0].matchAll(/<t[dh][\s\S]*?<\/t[dh]>/g)].map(c => plain(c[0]))), head = rows.find(r => r.some(c => /adult/i.test(c)));
      if (!head) continue;
      const cols = [/adult/i, /youth/i, /child/i].map(n => head.findIndex(c => n.test(c)));
      for (const r of rows) if (ROWS[r[0]]) (prices[ROWS[r[0]]] ||= [])[s] ||= cols.map(c => { const [, from, n] = r[c]?.match(/^(from )?(?:€ )?(\d+,\d\d)$/) || []; return n && !!from === PASS_FROM.includes(ROWS[r[0]]) ? +n.replace(',', '.') : NaN; });   // the first table of a season counts: group prices follow
    }
  });
  const text = plain(html); for (const [k, n] of [['youth', 'Youth'], ['child', 'Children'], ['small', 'Snowkids']]) born[k] = text.match(new RegExp(n + '\\*?: born (\\d{4}) - (\\d{4})'))?.slice(1).map(Number);
  const out = {read, seasons: seasons.sort((a, b) => a[0] < b[0] ? -1 : 1), prices, born};
  if (!goodPasses(out)) throw new Error('The page changed, check it by hand: ' + JSON.stringify(out));
  return out;
}
if (process.argv[2]) {
  let html; const [, , name, file, saved] = process.argv, own = load(name), {PASSES, PASS_LIST} = own;
  if (saved) html = readFileSync(saved, saved.endsWith('.pdf') ? null : 'utf8'); else { const r = await fetch(PASS_LIST, {headers: {'User-Agent': 'ski-map-data-refresh'}, signal: AbortSignal.timeout(60000)}); if (!r.ok) throw new Error(`${PASS_LIST}: ${r.status}`); html = await r.text(); const pdf = html.match(/href="([^"]*price_winter[^"]*\.pdf)"/); if (name === 'pitztal') { if (!pdf) throw new Error('No price list on the page'); const f = await fetch(new URL(pdf[1], PASS_LIST), {headers: {'User-Agent': 'ski-map-data-refresh'}, signal: AbortSignal.timeout(60000)}); if (!f.ok) throw new Error(`${pdf[1]}: ${f.status}`); html = Buffer.from(await f.arrayBuffer()); } }
  const out = readPrices(html, new Date().toLocaleDateString('sv', {timeZone: 'Europe/Vienna'}), own);
  mkdirSync(dirname(file), {recursive: true}); writeFileSync(file, JSON.stringify(out) + '\n');
  const same = k => JSON.stringify(Object.entries(out[k]).sort()) === JSON.stringify(Object.entries(PASSES[k]).sort());
  console.log(out.seasons.length, 'price periods,', Object.keys(out.prices).length, 'passes.', ['seasons', 'prices', 'born'].every(same) ? 'The same as in the app.' : 'Different from the app’s own copy.');
}
