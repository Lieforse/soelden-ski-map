"""Lifts to the top of a run, and open runs that nothing open leads to."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
D=Path(__file__).parent;feed=json.loads((D/'feed.json').read_text());errs=[];now=[feed];allopen=json.loads(json.dumps(feed))
for o in allopen['lifts']+allopen['slopes']: o['status']='open'
s=serve('docs',8355)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((390,844),(1280,800)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna');now[0]=feed
    c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(json=now[0],headers={'access-control-allow-origin':'*'}));pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8355/');pg.wait_for_function('live');pg.wait_for_timeout(700)
    pg.screenshot(path=str(SHOTS/f'ways_map_{W}.png'))
    for key,want in (('R3k',['A14','A13']),('R2b',['A14','A13']),('R11r',['C31','C35']),('R15b',['C36']),('R1r',['A11'])):
      ms=pg.evaluate(f"(()=>{{const t=performance.now();select('{key}',true);return Math.round(performance.now()-t)}})()");pg.wait_for_timeout(700);t=pg.inner_text('.ways');assert all(w in t for w in want) and 'closed today' in t,(key,t);print(W,key,ms,'ms |',t.replace('\n',' '),'|',pg.inner_text('#cardBody').count('No open lift leads'))
      assert ('No open lift' in pg.inner_text('#cardBody'))==(key!='R1r');pg.screenshot(path=str(SHOTS/f'ways_{key}_{W}.png'))
    pg.click('#card .close');cut=pg.evaluate("[...new Set(lines.filter(l=>l.cut&&l.label).map(l=>l.label))].join(' ')");print('  cut off:',cut)
    assert pg.evaluate("lines.filter(l=>l.label==='A10'||l.label==='C30'||l.label==='6/3b').every(l=>!l.cut)")
    now[0]=allopen;pg.evaluate('checkStatus()');pg.wait_for_timeout(400);assert pg.evaluate("lines.filter(l=>l.cut).length")==0
    c.close()
print('ERR',errs);assert not errs
