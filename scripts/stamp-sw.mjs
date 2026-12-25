// Writes the fingerprint of every file, and a version made from them, into docs/sw.js.   node scripts/stamp-sw.mjs   (--check only compares)
import {readFileSync as rd, writeFileSync as wr} from 'node:fs';
import {createHash} from 'node:crypto';
const at = n => new URL('../docs/' + n, import.meta.url), old = rd(at('sw.js'), 'utf8'), sha = b => createHash('sha256').update(b).digest('hex').slice(0, 16);
const files = Object.keys(JSON.parse(old.match(/const FILES = (\{[\s\S]*?\});/)[1])), now = Object.fromEntries(files.map(f => [f, sha(rd(at(f)))]));
const body = old.replace(/const FILES = \{[\s\S]*?\};/, () => `const FILES = ${JSON.stringify(now, null, 2)};`).replace(/const VERSION = '[^']*'/, `const VERSION = 'app-${sha(JSON.stringify(now) + old.split('// ---')[1])}'`);
if (process.argv[2] === '--check') { if (body !== old) { console.error('docs/ changed: run node scripts/stamp-sw.mjs'); process.exit(1); } console.log('sw.js is up to date'); }
else { wr(at('sw.js'), body); console.log(body.match(/app-\w+/)[0]); }
