const fs=require('fs');const src=fs.readFileSync(__dirname+'/../docs/soelden/data.js','utf8');const D=new Function(src+';return {ROWS,PLACES_DATA}')();
global.RESORT={};const R=require('../docs/router.js');const rows=R.parseRows(D.ROWS);let t=Date.now();const g=R.buildGraph(rows);console.log('nodes',g.nodes.length,'edges',g.adj.flat().length,'build ms',Date.now()-t);
const L=r=>rows.find(x=>x.lift&&x.label===r);const bot=r=>L(r).pts[0],top=r=>L(r).pts[1];
const show=(n,a,b,level,closed)=>{t=Date.now();const r=R.findRoute(g,a,b,{level,closed});console.log(`\n${n} [${level}] ${r?Math.round(r.sec/60)+' min lifts '+r.lifts+' ski '+Math.round(r.ski)+' drop '+Math.round(r.drop)+' walk '+Math.round(r.walk)+' lvl '+r.level:'NO ROUTE'} (${Date.now()-t}ms)`);if(r)console.log('  '+r.steps.map(s=>s.walk?`walk ${Math.round(s.len)}m`:s.row.lift?`${s.row.label||s.row.name}${s.down?'↓':'↑'}${Math.round(s.up||s.drop)}`:`${s.row.kind}${s.row.label||'?'} ${Math.round(s.len)}m`).join(' > '));return r};
show('Giggijoch valley → Gaislachkogl top',bot('C30'),top('A11'),1);
show('Giggijoch top → Tiefenbach top',top('C30'),top('E66'),0);
show('Schwarze Schneid top → Gaislachkogl valley',top('E62'),bot('A10'),1);
show('same blue',top('E62'),bot('A10'),0);
show('Gaislachkogl top → village',top('A11'),bot('A10'),0);show('Gaislachkogl top → village',top('A11'),bot('A10'),1);
show('Hochsölden → Giggijoch valley',top('C38'),bot('C30'),1);
show('Tiefenbach valley → Giggijoch',bot('E66'),top('C30'),0);show('Giggijoch→Stabele',top('C30'),bot('A17'),0);show('Giggijoch→Stabele',top('C30'),bot('A17'),1);
show('Innerwald',bot('B20'),bot('C30'),1);show('C30 closed',bot('C30'),top('C36'),1,new Set([L('C30').key]));
// all-pairs between lifts, and which stations are cut off
for(const lv of [0,1,2]){const S=g.lifts.filter(l=>!['magic_carpet','rope_tow'].includes(l.type));let ok=0,n=0;const badF={},badT={};for(const a of S)for(const b of S){if(a===b)continue;n++;const r=R.findRoute(g,a.pts[1],b.pts[0],{level:lv});if(r)ok++;else{badF[a.label||a.name]=(badF[a.label||a.name]||0)+1;badT[b.label||b.name]=(badT[b.label||b.name]||0)+1}}console.log('\nlevel',lv,ok+'/'+n,'from',JSON.stringify(badF),'to',JSON.stringify(badT))}
// dead ends
const walkOnly=[];for(const r of g.runs){const e=r.pts[r.pts.length-1];const b=R.findRoute(g,e,bot('C30'),{level:3});if(!b)walkOnly.push(r.kind+r.label+'#'+r.id+' z'+e.z)}console.log('runs whose end cannot reach C30 valley:',walkOnly.join(', ')||'none');
show('C30 valley → Schwarze Schneid top',bot('C30'),top('E62'),0);show('C30 valley → Schwarze Schneid top',bot('C30'),top('E62'),1);
show('→ E64 bottom',top('E62'),bot('E64'),1);show('A10 valley → Giggijoch',bot('A10'),bot('C36'),0);show('Gaislachkogl mid→Giggijoch',top('A10'),bot('C36'),0);show('BIG3',top('A11'),top('E66'),1);
// invariants over many random-ish pairs
let bad=0,cnt=0;const S=g.lifts.filter(l=>!['magic_carpet','rope_tow'].includes(l.type));for(const lv of [0,1,2,3])for(const a of S)for(const b of S){const r=R.findRoute(g,a.pts[1],b.pts[1],{level:lv});if(!r)continue;cnt++;
 if(r.level>lv){bad++;console.log('level broken',a.label,b.label,lv,r.level)}
 for(let i=0;i<r.steps.length;i++){const s=r.steps[i];if(i){const p=r.steps[i-1].pts.at(-1),q=s.pts[0];if(Math.hypot(p.x-q.x,p.y-q.y)>36){bad++;console.log('gap',a.label,b.label,Math.hypot(p.x-q.x,p.y-q.y))}}
  if(s.walk&&s.len>330){bad++;console.log('long walk',a.label,b.label,s.len)}
  if(s.row&&!s.row.lift&&!s.row.twoWay&&s.pts.at(-1).z>s.pts[0].z+12){bad++;console.log('uphill ski',s.row.key,s.pts.at(-1).z-s.pts[0].z)}
  if(!isFinite(s.sec)||s.sec<0){bad++}}}
console.log('checked',cnt,'routes, problems',bad);
if(bad)process.exit(1);
