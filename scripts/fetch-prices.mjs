// Ski pass prices on a resort's page -> a JSON file.   node scripts/fetch-prices.mjs soelden out/prices.json [saved-page.html]
// Run every day by .github/workflows/prices.yml. Stops with an error if anything on the page is not as expected.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
// The app's own copy and its check, from docs/<name>/resort.js and docs/times.js
export const load = name => new Function([`${name}/resort`, 'times'].map(f => readFileSync(new URL(`../docs/${f}.js`, import.meta.url), 'utf8').replace(/if \(typeof module.*/, '')).join('\n') + ';return {PASSES, PASS_LIST, PASS_FROM, PASS_SEASON_NAMES, goodPasses}')();
const ROWS = {'from 11.00 am': 'From 11:00', 'from 12.00 am': 'From 12:00', 'from 12.00 noon': 'From 12:00', 'from 01.00 pm': 'From 13:00', 'from 1.00 pm': 'From 13:00', 'from 2.00 pm': 'From 14:00', '1 day': '1 day', '1,5 days from 11.00 am': '1.5 days, from 11:00', '2 days': '2 days', '3 days': '3 days', '4 days': '4 days', '5 days': '5 days', '5 in 7 days': 'Any 5 of 7 days', '6 days': '6 days', '6 in 8 days': 'Any 6 of 8 days', '7 days': '7 days'};
const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ').trim();
export function readPrices(html, read, {PASS_FROM, PASS_SEASON_NAMES, goodPasses}) {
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
  if (saved) html = readFileSync(saved, 'utf8'); else { const r = await fetch(PASS_LIST, {headers: {'User-Agent': 'ski-map-data-refresh'}, signal: AbortSignal.timeout(60000)}); if (!r.ok) throw new Error(`${PASS_LIST}: ${r.status}`); html = await r.text(); }
  const out = readPrices(html, new Date().toLocaleDateString('sv', {timeZone: 'Europe/Vienna'}), own);
  mkdirSync(dirname(file), {recursive: true}); writeFileSync(file, JSON.stringify(out) + '\n');
  const same = k => JSON.stringify(Object.entries(out[k]).sort()) === JSON.stringify(Object.entries(PASSES[k]).sort());
  console.log(out.seasons.length, 'price periods,', Object.keys(out.prices).length, 'passes.', ['seasons', 'prices', 'born'].every(same) ? 'The same as in the app.' : 'Different from the app’s own copy.');
}
