from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('build/artifact',8601)
with sync_playwright() as p:
  br=launch(p);pg=br.new_page();pg.goto('http://127.0.0.1:8601/');pg.wait_for_timeout(600)
  print(pg.evaluate("""()=>{const out=[];let none=[];plan.level=2;const C=endpoint(lines.find(l=>l.label==='C30').key,'from');for(const o of guide.values()){if(o.lift||!/^\\d/.test(o.label))continue;plan.from=C;plan.to=endpoint(o.key,'to');compute(true);if(!plan.route)none.push(o.kind+o.label);if(['30','32','13','2','31'].includes(o.label)&&plan.route)out.push(o.label+': '+mins(plan.route.sec)+' '+plan.route.steps.map(s=>s.walk?'walk'+Math.round(s.len):s.row.label).join('>'))}return out.concat('unreachable at black level: '+none.join(','))}"""))
  pg.set_viewport_size(dict(width=1200,height=760));pg.evaluate("closeRoute()");pg.wait_for_timeout(600);pg.click('#openSearch');pg.fill('#q','14');pg.click('#results button >> nth=0');pg.wait_for_timeout(1400);pg.screenshot(path=str(SHOTS/'desktop.png'))
