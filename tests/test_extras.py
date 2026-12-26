"""Home, snowboard routes, shared positions, huts, avalanche note. Faked data and a fixed clock."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
D=Path(__file__).parent;feed=json.loads((D/'feed.json').read_text());wx=json.loads((D/'weather.json').read_text());errs=[]
for o in feed['lifts']+feed['slopes']: o['status']='open'
def give(j): return lambda r:r.fulfill(json=j,headers={'access-control-allow-origin':'*'})
s=serve('docs',8351)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(1280,720)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna',geolocation=dict(latitude=46.9197,longitude=10.9186,accuracy=8),permissions=['geolocation','clipboard-read','clipboard-write'])
    for u,j in (('**/winter.intermaps.com/**',feed),('**/stations.geojson',wx['stations']),('**/api.open-meteo.com/**',wx['forecast']),('**/EUREGIO_en*',wx['bulletin'])): c.route(u,give(j))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));at=lambda t:pg.clock.set_fixed_time(f'2026-12-26T{t}:00+01:00');at('13:00');pg.goto('http://127.0.0.1:8351/');pg.wait_for_function('live&&wx.bulletin');W8=pg.wait_for_timeout;txt=pg.inner_text
    # hut and ski route cards
    pg.click('#openSearch');pg.fill('#q','Rotkogelh');W8(200);assert 'Closed at 13:00' in txt('#results');pg.click('#results button >> nth=0');W8(900);assert 'Closed at 13:00, when last checked' in txt('#cardBody');pg.click('#card .close');W8(500)
    pg.evaluate("select('R70s')");W8(600);t=txt('#cardBody');assert '4 of 5 above 2,000 m, 3 of 5 below 2,000 m' in t,t;pg.click('#card .close');W8(500)
    # home, on the glacier at 13:00
    pg.click('#gps');W8(900);pg.click('#openRoute');W8(500);pg.click('#toBtn');W8(500);assert 'Set your home' in txt('#results');pg.click('[data-quick=sethome]');W8(300);assert txt('#searchTitle')=='Your hotel or lift';pg.click('[data-lift=A10]');W8(900)
    if W<900: pg.evaluate("routeSheet.show(-1)");W8(500)
    t=txt('#routeBody');print(W,t[:190].replace('\n',' '));assert ('Leave by 1' in t and 'last ride' in t and '10 minutes to spare' in t) or 'No lift needed' in t
    pg.screenshot(path=str(SHOTS/f'home_{W}.png'))
    b=pg.locator('#boardBtn').bounding_box();pg.click('#boardBtn');W8(500);assert pg.get_attribute('#boardBtn','aria-pressed')=='true' and pg.locator('#boardBtn').bounding_box()==b,'button moved';t=txt('#routeBody');assert 'flat' in t.lower();pg.click('#boardBtn')
    leave=pg.evaluate('plan.home.leave');by=pg.evaluate('hhmm(plan.home.leave-SPARE)') if leave else None
    if leave:
      assert f'Leave for home by {by}' in txt('#live'),txt('#live');hm=lambda s:f'{int(s//3600):02d}:{int(s//60)%60:02d}'
      at(hm(leave-600-1200));c.set_geolocation(dict(latitude=46.91971,longitude=10.9186,accuracy=8));W8(700);print('  ',txt('#toast'));assert f'Head home by {by}' in txt('#toast')
      at(hm(leave+900));pg.evaluate('updateRoute()');W8(300);assert 'Too late today' in txt('#routeBody')
    at('13:00');pg.click('#route .close');W8(500);pg.reload();W8(700);assert pg.evaluate("home.name").startswith('Gaislachkoglbahn I')
    # a hotel far from every run ends at the nearest lift, and says so
    n=pg.evaluate("home={...toMetres(...project(46.99,11.02)),name:'your hotel'},homePoint().name");print('  ',n);assert 'from your hotel' in n
    # share, then open the link
    pg.evaluate("navigator.share=undefined");pg.click('#gps');W8(900);pg.click('#openInfo');W8(500);pg.click('#shareApp');W8(300);assert txt('#shareApp')=='Link copied' and pg.evaluate('navigator.clipboard.readText()')=='http://127.0.0.1:8351/'
    pg.evaluate("navigator.share=async d=>{window.sent=d};0");pg.click('#shareApp');W8(200);assert pg.evaluate('sent')=={'title':'Sölden ski map','url':'http://127.0.0.1:8351/'}
    pg.evaluate("navigator.share=async()=>{throw new Error('no')};0");pg.click('#shareApp');W8(200);assert txt('#appLink')=='http://127.0.0.1:8351/';pg.evaluate("navigator.share=undefined");pg.click('#share');W8(300);assert txt('#share')=='Link copied';u=pg.evaluate('navigator.clipboard.readText()');print('  ',u);assert '#at=46.919' in u and '?' not in u
    q=c.new_page();q.on('pageerror',lambda e:errs.append(str(e)));q.clock.set_fixed_time('2026-12-26T13:20:00+01:00');q.goto(u);q.wait_for_timeout(900);assert 'Shared position from 13:00' in q.inner_text('#toast');d=q.evaluate("(()=>{const [x,y]=toScreen(...toWorldXY(plan.to));return Math.hypot(x-W/2,y-H/2)})()");assert d<3,d
    q.screenshot(path=str(SHOTS/f'shared_{W}.png'));q.click('#openRoute');q.wait_for_timeout(500);assert 'Shared position, 13:00' in q.inner_text('#toBtn')
    for bad in ('#at=48.10000,11.50000,1798286400','#at=<b>,1,2'): q.goto('about:blank');q.goto('http://127.0.0.1:8351/'+bad);q.wait_for_timeout(400);assert q.evaluate('plan.to')is None
    c.close()
print('ERR',errs);assert not errs
