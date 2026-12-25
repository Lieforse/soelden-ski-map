// data-src/*  ->  docs/data.js.   node scripts/build-data.mjs
import {readFileSync as rd, writeFileSync as wr} from 'node:fs';
const f = n => rd(new URL('../data-src/' + n, import.meta.url), 'utf8').trimEnd(), esc = s => s.replace(/[`\\]|\$\{/g, '\\$&');
const o = Object.entries(JSON.parse(f('official-colours.json'))).map(([k, v]) => `${k}: '${v}'`).join(', ');
wr(new URL('../docs/data.js', import.meta.url), `${f('head.txt')}
const ROWS = \`${esc(f('rows.txt'))}\`;
// F food, H hut, W toilets, P peak
const PLACES_DATA = \`${esc(f('places.txt'))}\`;
// Places to stay: name|x,y|type|address|other names
const STAYS_DATA = \`${esc(f('stays.txt'))}\`;
// Outlines: ice or village|name|rings of x,y, split by ;
const AREAS_DATA = \`${esc(f('areas.txt'))}\`;
// colour|number|mapped metres|top|bottom|metres dropped in the steepest 100 m|metres of run at 0-10,10-20,20-30,30-45,45+ % gradient
const RUN_STATS = \`${f('stats.txt')}\`;
// Colours on the resort's own status page, soelden.com, 25 Dec 2026
const OFFICIAL = {${o}};
`);
console.log('docs/data.js written. Now run node scripts/stamp-sw.mjs and the tests.');
