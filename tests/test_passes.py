"""Ski pass places with hours and prices by date, and the switches that hide things from the map."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
feed=json.loads((Path(__file__).parent/'feed.json').read_text());errs=[]
s=serve('docs',8364)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(1280,720)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna')
    c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(json=feed,headers={'access-control-allow-origin':'*'}))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));day=lambda d:pg.clock.set_fixed_time(d+'T10:00:00+01:00');day('2026-12-26');pg.goto('http://127.0.0.1:8364/');pg.wait_for_function('live');W8=pg.wait_for_timeout;txt=pg.inner_text
    # found by its name in several words, and in the Places list
    pg.click('#openSearch');W8(300)
    for q in ('ski pass','skipass','ticket','скіпас'): pg.fill('#q',q);W8(150);assert txt('#results').count('Ski passes,')==5,q
    pg.fill('#q','');pg.click('[data-tab=places]');W8(200);assert txt('#results').strip().split('\n')[1].startswith('Ski passes')or 'Ski passes' in txt('#results')[:80];pg.fill('#q','skipass');W8(150);pg.click('#results button:has-text("Gaislachkoglbahn")');W8(900)
    row=lambda n:[x.inner_text() for x in pg.locator('#card tr',has=pg.locator(f'td:text-is("{n}")')).locator('td').all()][1:]
    t=txt('#cardBody');assert '08:00 to 16:30' in t and '07:00 to 22:00' in t and 'Peak season, until 6 January' in t and '1,227.00' in t,t;assert row('1 day')==['86.50','69.00','47.50'] and row('6 days')==['478.50','383.00','263.00']
    pg.evaluate('cardSheet.show(-1)');W8(500);pg.screenshot(path=str(SHOTS/f'pass_{W}.png'))
    for d,n,v in (('2027-01-07','Main season, until 29 January','84.50'),('2027-02-26','Peak season, until 26 February','86.50'),('2026-12-04','Pre-season, until 4 December','81.00')): day(d);pg.evaluate("select('pass0')");assert n in txt('#cardBody') and row('1 day')[0]==v,d
    day('2027-04-19');pg.evaluate("select('pass0')");assert 'No prices for today' in txt('#cardBody') and pg.locator('#card table').count()==1 and 'Snow Card' in txt('#cardBody')      # the season pass lasts longer
    day('2027-05-16');pg.evaluate("select('pass0')");assert not pg.locator('#card table').count() and 'Snow Card' not in txt('#cardBody')
    # newer prices from the daily job are used, also without signal; broken or older ones are not
    day('2026-12-27');own=pg.evaluate('PASSES');new=json.loads(json.dumps(own));new['read']='2026-12-27';new['prices']['1 day'][2]=[99.5,70,48]
    def give(j): c.unroute('**/prices.json') if W and served else None;served.append(1);c.route('**/prices.json',lambda r:r.fulfill(json=j,headers={'access-control-allow-origin':'*'}));pg.evaluate("priced=0;checkPrices()")
    served=[];pg.evaluate("select('pass0')");assert row('1 day')[0]=='86.50';give(new);W8(200);assert row('1 day')==['99.50','70.00','48.00'] and 'Prices as of 27 December' in txt('#cardBody'),txt('#cardBody')
    bad=json.loads(json.dumps(new));bad['read']='2026-12-28';bad['prices']['1 day'][2]=[0,None,48];give(bad);W8(200);assert row('1 day')[0]=='99.50'
    c.unroute('**/prices.json');pg.reload();pg.wait_for_function('live');pg.evaluate("select('pass0')");assert row('1 day')[0]=='99.50';pg.evaluate("store.set('passes',{...PASSES,read:'2026-12-01',prices:{}});select('pass0')");assert row('1 day')[0]=='86.50'
    day('2026-12-26');assert pg.evaluate("pois.filter(p=>p.pass).every(p=>{const e=endpoint(p.key,'to');return !!findRoute(graph,endpoint(p.key,'from'),endpoint(lines.find(l=>l.label==='A11').key,'to'),{level:3})})")
    pg.evaluate("select(null)");W8(500)
    # hiding: the picture changes, a tap no longer finds it, and it is kept
    pg.evaluate("(p=>flyTo({x:p.x,y:p.y,z:14.5},0))(pois.find(p=>p.key==='pass0'))");W8(500);at=lambda k:pg.evaluate("k=>{const p=pois.find(p=>p.key===k);return toScreen(p.x,p.y)}",k)
    x,y=at('pass0');ink=lambda:pg.evaluate("([x,y])=>[...screen2d.getImageData((x-9)*dpr,(y-7)*dpr,1,1).data].slice(0,3).join()",[x,y]);assert ink()=='16,32,43',ink();pg.screenshot(path=str(SHOTS/f'pass_map_{W}.png'));pg.mouse.click(x,y);W8(600);assert 'Ski passes' in txt('#cardHead');pg.evaluate("select(null)");W8(500)
    pg.click('#openFilter');W8(400);assert pg.locator('#fHide [aria-pressed=true]').count()==0
    for k in ('pass','L','off','far','area','peak','poi','wc','see','s'): pg.click(f'#fHide [data-h={k}]')
    assert txt('#filterCount')=='10' and pg.is_enabled('#fClear') and txt('#fShow')=='Show the map';pg.screenshot(path=str(SHOTS/f'hide_{W}.png'));pg.click('#filter .close');W8(500)
    pg.evaluate("(p=>flyTo({x:p.x,y:p.y,z:14.5},0))(pois.find(p=>p.key==='pass0'))");W8(400);assert ink()!='16,32,43';pg.screenshot(path=str(SHOTS/f'hidden_{W}.png'))
    assert pg.evaluate("lines.filter(seen).every(l=>!l.r.lift&&l.kind!=='s'&&!closed.has(l.key)&&l.cut!==Infinity)&&lines.filter(seen).length>5&&!pois.some(poiSeen)")
    # a route still shows its lifts, and an opened lift is drawn
    assert pg.evaluate("(()=>{const k=lines.find(l=>l.label==='C30').key;select(k);const a=lines.some(l=>l.key===k&&seen(l));select(null);return a})()");W8(400)
    pg.reload();pg.wait_for_function('live');W8(400);assert txt('#filterCount')=='10';pg.click('#openFilter');W8(400);pg.click('#fClear');assert txt('#filterCount')=='' and pg.evaluate('hidden.size===0&&lines.every(seen)');pg.click('#filter .close');pg.reload();pg.wait_for_function('live');assert pg.evaluate('hidden.size')==0
    c.close()
print('ERR',errs);assert not errs
