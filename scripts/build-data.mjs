// data-src/<resort>/*  ->  docs/<resort>/data.js.   node scripts/build-data.mjs soelden
import {readFileSync as rd, writeFileSync as wr} from 'node:fs';
import {id, src} from './resorts.mjs';
const f = n => rd(src(n), 'utf8').trimEnd(), esc = s => s.replace(/[`\\]|\$\{/g, '\\$&');
const o = Object.entries(JSON.parse(f('official-colours.json'))).map(([k, v]) => `${k}: '${v}'`).join(', ');
wr(new URL(`../docs/${id}/data.js`, import.meta.url), `${f('head.txt')}
const ROWS = \`${esc(f('rows.txt'))}\`;
// F food, H hut, W toilets, P peak
const PLACES_DATA = \`${esc(f('places.txt'))}\`;
// Places to stay: name|x,y|type|address|other names
const STAYS_DATA = \`${esc(f('stays.txt'))}\`;
// Outlines: ice or village|name|rings of x,y, split by ;
const AREAS_DATA = \`${esc(f('areas.txt'))}\`;
// colour|number|mapped metres|top|bottom|metres dropped in the steepest 100 m|metres of run at 0-10,10-20,20-30,30-45,45+ % gradient
const RUN_STATS = \`${f('stats.txt')}\`;
// Colours on the resort's own status page: ${{soelden: 'soelden.com, 25', gurgl: 'gurgl.com, 26', stubai: 'stubaier-gletscher.com, 26', pitztal: 'pitztaler-gletscher.at, 26', hochoetz: 'winter.intermaps.com/kuehtai_hochoetz, 26', kuehtai: 'winter.intermaps.com/kuehtai_hochoetz, 26'}[id]} Dec 2026
const OFFICIAL = {${o}};
`);
console.log(`docs/${id}/data.js written. Now run node scripts/stamp-sw.mjs and the tests.`);
