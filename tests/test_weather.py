"""Weather panel and snowboard filter. All answers are faked from saved ones, at a fixed time."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
D=Path(__file__).parent;feed=json.loads((D/'feed.json').read_text());wx=json.loads((D/'weather.json').read_text());down=set();errs=[]
def give(k,j): return lambda r:r.fulfill(status=503,body='') if k in down else r.fulfill(json=j,headers={'access-control-allow-origin':'*'})
s=serve('docs',8341)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(390,844),(1280,720)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna')
    for u,k,j in (('**/winter.intermaps.com/**','feed',feed),('**/stations.geojson','stations',wx['stations']),('**/api.open-meteo.com/**','forecast',wx['forecast']),('**/EUREGIO_en*','bulletin',wx['bulletin'])): c.route(u,give(k,j))
    down.clear();pg=c.new_page();pg.clock.set_fixed_time('2026-12-25T18:45:00+01:00');pg.on('pageerror',lambda e:errs.append(str(e)));go=lambda:(pg.goto('http://127.0.0.1:8341/'),pg.wait_for_timeout(900));go()
    t=pg.inner_text('#live');print(W,t.replace('\n',' | '));assert '0°, avalanche level 4' in t and '8 of 31' in t
    hit=pg.evaluate("(()=>{const a=document.getElementById('live').getBoundingClientRect();return ['openRoute','gps','credit'].filter(i=>{const b=document.getElementById(i).getBoundingClientRect();return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom})})()");assert not hit,hit
    pg.click('#live');pg.wait_for_timeout(600);t=pg.inner_text('#weather');assert '20 of 58 runs open. Checked 18:45' in t,t;
    for w in ('Level 4 of 5 (high) above 2,000 m','Level 3 of 5 (considerable) below 2,000 m','Valid until Sat 17:00','Giggijoch','+10 cm','172 cm','Gusts','On the glacier at 3,250 m'): assert w in t,w
    assert pg.evaluate("(e=>e.scrollWidth<=e.clientWidth)(document.getElementById('weather'))"),'panel too wide'
    pg.screenshot(path=str(SHOTS/f'weather_{W}.png'));pg.click('#weather .close');pg.wait_for_timeout(450)
    # one source down: the others still work, and the last good answer stays
    down.add('bulletin');go();assert 'level 4' in pg.inner_text('#live')
    pg.evaluate("localStorage.removeItem('soelden.wx')");go();t=pg.inner_text('#live');assert '0°' in t and 'valanche' not in t,t
    pg.clock.set_fixed_time('2026-12-26T09:00:00+01:00');down.update(('stations','forecast','feed'));go();t=pg.inner_text('#live');assert '°' not in t,t;pg.click('#live');pg.wait_for_timeout(500);assert pg.inner_text('#weather').count('too old to show')==2,pg.inner_text('#weather');pg.click('#weather .close');pg.wait_for_timeout(450)
    # snowboard, alone and with each colour
    n=lambda:pg.evaluate("[...new Set(lines.filter(l=>!l.r.lift&&passes(guide.get(l.key))).map(l=>l.kind+l.label))].sort().join(' ')")
    pg.evaluate("toggleTag('board')");al=n();print('  ',al);assert '8' not in al.split() and 'b8' not in al.split() and {x[0] for x in al.split()}==set('brk');pg.wait_for_timeout(300);pg.screenshot(path=str(SHOTS/f'board_{W}.png'))
    for k in 'brk': pg.evaluate(f"setWhat('{k}')");assert n()==' '.join(x for x in al.split() if x[0]==k),k
    c.close()
print('ERR',errs);assert not errs
