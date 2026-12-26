// The price page reader, on a made-up page with the layout of the real one
import assert from 'node:assert';
import {createRequire} from 'node:module';
import {readPrices} from '../scripts/fetch-prices.mjs';
const {PASSES, goodPasses} = createRequire(import.meta.url)('../docs/times.js');
const N = {'From 11:00': 'from 11.00 am', 'From 12:00': 'from 12.00 am', 'From 13:00': 'from 01.00 pm', '1.5 days, from 11:00': '1,5 days from 11.00 am', 'Any 5 of 7 days': '5 in 7 days', 'Any 6 of 8 days': '6 in 8 days'}, eur = v => v.toFixed(2).replace('.', ',');
const dates = [['THU, 12.11. - FRI, 04.12.26'], ['SAT, 05.12. - FRI, 18.12.26', 'THU, 07.01. - FRI, 29.01.27', 'SAT, 27.02. - SUN, 18.04.27'], ['SAT, 19.12.26 - WED, 06.01.27', 'SAT, 30.01. - FRI, 26.02.27']];
const page = (prices = PASSES.prices) => '<span>Main season</span>' + ['Pre-season', 'Main season', 'Peak season'].map((n, s) => `<h3 class="x">\n ${n}</h3><ul>${dates[s].map(d => `<li>${d}</li>`).join('')}</ul><table><tr><th>&nbsp;</th><th>ADULTS</th><th>CHILDREN</th><th>YOUTH</th><th>GROUPS</th></tr>${Object.entries(prices).map(([k, p]) => `<tr><td><strong>${N[k] || k}</strong></td>${[p[s][0], p[s][2], p[s][1], 1].map(v => `<td>${eur(v)}</td>`).join('')}</tr>`).join('')}</table>`).join('') + '<li>Snowkids: born 2019 - 2022 (€ 2.00 per day)</li><li>Children: born 2012 - 2018</li><li>Youth: born 2007 - 2011</li>';
assert(goodPasses(PASSES)); assert.deepEqual(readPrices(page(), PASSES.read), PASSES);
for (const [n, h] of [['no table', page().replace(/<table[\s\S]*?<\/table>/, '')], ['a row gone', page().replace(/<tr><td><strong>1 day[\s\S]*?<\/tr>/, '')], ['words for a price', page().replace('86,50', 'soon')], ['no ages', page().replace('Youth: born', 'Youth')], ['no heading', page().replace(/Peak season<\/h3>/, '</h3>')], ['no dates', page().replace(/<li>[A-Z]{3},.*?<\/li>/g, '')], ['empty', '']]) assert.throws(() => readPrices(h, PASSES.read), Error, n);
console.log('ok');
