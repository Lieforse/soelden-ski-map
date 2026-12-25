"""Real touches: lists scroll in every panel and menu, titles and close buttons stay put, a pressed row does not stick."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('docs',8357);errs=[];feed=(Path(__file__).parent/'feed.json').read_text()
with sync_playwright() as p:
  br=launch(p);c=br.new_context(viewport=dict(width=390,height=760),device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
  c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(body=feed,content_type='application/json',headers={'access-control-allow-origin':'*'}))
  pg.goto('http://127.0.0.1:8357/');pg.wait_for_function('live');cdp=c.new_cdp_session(pg);W8=pg.wait_for_timeout
  T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y) for x,y in pts]))
  def swipe(x,y0,y1,n=10):
    T('touchStart',[(x,y0)]);W8(60)
    for i in range(1,n+1): T('touchMove',[(x,y0+(y1-y0)*i/n)]);W8(12)
    held=pg.evaluate("[...document.querySelectorAll('button:active')].filter(b=>getComputedStyle(b).transform!=='none').map(b=>b.id||b.textContent)");T('touchEnd',[]);W8(500);return held
  def scrolls(name,box,scroller=None):
    scroller=scroller or box+' .body';head=box+(' .bar' if pg.evaluate(f"document.querySelector('{box}').matches('dialog')") else ' .grab')
    r=lambda:pg.evaluate(f"(()=>{{const h=document.querySelector('{head}').getBoundingClientRect(),b=document.querySelector('{scroller}');return [Math.round(h.top),Math.round(b.scrollTop),b.scrollHeight-b.clientHeight]}})()")
    a=r();held=swipe(195,690,600);b=r();print(name,'head',a[0],b[0],'scroll',a[1],b[1],'of',a[2]);assert a[2]>20,(name,'nothing to scroll');assert b[0]==a[0] and b[1]>a[1]+40 and not held,(name,a,b,held)
    pg.evaluate(f"document.querySelector('{scroller}').scrollTop=1e5");W8(150);pg.evaluate(f"document.querySelector('{scroller}').scrollTop=1e5");W8(150);last=pg.evaluate(f"(()=>{{const b=[...document.querySelectorAll('{scroller} :is(p,li,button)')].filter(e=>e.offsetParent).at(-1);return b.getBoundingClientRect().bottom}})()");assert last<=761,(name,'end is cut off',last)
  pg.evaluate("tourTime=secs('08:30');live=null;closed.clear();openTour()");W8(600);scrolls('tour, half open','#tour');pg.screenshot(path=str(SHOTS/'scroll_tour.png'))
  pg.evaluate("document.querySelector('#tour .body').scrollTop=0");pg.tap('[data-tab=stops]');W8(200);n=pg.evaluate('skip.size');scrolls('stops, half open','#tour');assert pg.evaluate('skip.size')==n
  top=pg.evaluate("document.querySelector('#tour .grab').getBoundingClientRect().top");swipe(195,top+30,60);pg.evaluate("document.querySelector('#tour .body').scrollTop=0");scrolls('stops, full','#tour')
  pg.evaluate("document.querySelector('#tour .body').scrollTop=0");h=pg.evaluate('tourSheet.height');swipe(195,400,650);print('pulled down from',h,'to',pg.evaluate('tourSheet.height'));assert pg.evaluate('tourSheet.height')<h and pg.evaluate('skip.size')==n
  pg.tap('#tour .close');W8(500)
  pg.evaluate("plan.level=1;plan.from=endpoint([...guide.keys()].find(k=>guide.get(k).label==='C30'),'from');plan.to=endpoint('R6b','to');openRoute()");W8(600);scrolls('route, half open','#route');pg.tap('#route .close');W8(500)
  pg.evaluate("wx.forecast=[0,1].map(i=>({z:2500,hours:[...Array(24)].map((_,h)=>({t:Date.now()+h*36e5,temp:-5,sky:'Snow',gust:40,snow:.4}))}));wx.stations=['g','e','v'].map(id=>({id,name:'Giggijoch',z:2000,at:Date.now(),temp:-7,depth:80,change:12}));$('live').onclick()");W8(500);scrolls('weather','#weather');pg.screenshot(path=str(SHOTS/'scroll_weather.png'));pg.tap('#weather .close');W8(500)
  for b,d,sc in (('#openInfo','#info',None),('#openSearch','#search','#results')): pg.tap(b);W8(500);scrolls(d,d,sc);pg.screenshot(path=str(SHOTS/f'scroll_{d[1:]}.png'));pg.tap(d+' .close');W8(500)
  # the close button has the same size and the same place in the corner of every panel and menu
  at={}
  for name,op in (('card',"select('R3k',true)"),('route','openRoute()'),('tour','openTour()'),('weather',"$('weather').showModal()"),('info',"$('info').showModal()"),('filter',"$('filter').showModal()"),('search','openSearch()')):
    pg.evaluate(op);W8(650);at[name]=tuple(pg.evaluate(f"(()=>{{const p=document.getElementById('{name}'),a=p.getBoundingClientRect(),c=p.querySelector('.close'),b=c.getBoundingClientRect(),s=getComputedStyle(c);return [b.top-a.top,a.right-b.right,b.width,b.height].map(Math.round).concat(s.backgroundColor,s.outlineStyle)}})()"));pg.tap(f'#{name} .close');W8(550);assert not pg.is_visible('#'+name),name
  print(at);assert len(set(at.values()))==1,at
print('ERR',errs);assert not errs
