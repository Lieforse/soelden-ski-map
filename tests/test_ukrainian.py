"""Ukrainian: every text has a translation, nothing overflows, and the choice is kept."""
import json,re
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
D=Path(__file__).parent;feed=(D/'feed.json').read_text();wx=json.loads((D/'weather.json').read_text());errs=[]
# Keys written in the code: T('...') and T`...`, also when nested
def keys(t):
  out=set(re.findall(r"T\('((?:[^'\\]|\\.)*)'\)",t))
  for m in re.finditer(r'T`',t):
    i=m.end();k='';n=0
    while t[i]!='`':
      if t[i:i+2]=='${':
        depth=1;i+=2;tick=0
        while depth: depth+=(t[i]=='{')-(t[i]=='}');i+=1
        k+='{%d}'%n;n+=1
      else: k+=t[i];i+=1
    out.add(k)
  return out
code=set().union(*(keys((D.parent/'docs'/f).read_text()) for f in ('app.js','guide.js')))
s=serve('docs',8356)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,740),(1280,800)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna')
    c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(body=feed,content_type='application/json',headers={'access-control-allow-origin':'*'}));c.route('**/*avalanche.report/**',lambda r:r.abort());c.route('**/api.open-meteo.com/**',lambda r:r.abort())
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8356/');pg.wait_for_function('live')
    assert pg.evaluate('LANG')=='en';pg.click('#openInfo');pg.screenshot(path=str(SHOTS/f'uk_{W}_info_en.png'));pg.click('[data-lang=uk]');pg.wait_for_function("window.LANG!==1&&document.documentElement.lang==='uk'");pg.wait_for_function('live');pg.reload();pg.wait_for_function('live')
    assert pg.evaluate('LANG')=='uk'
    gone=pg.evaluate('ks=>ks.filter(k=>!(k in UK))',sorted(code));assert not gone,gone
    pg.evaluate("[...Object.values(TAGS).flat(),...Object.values(NOTES).map(n=>n[0]),...STOPS.flatMap(s=>[s.name,s.text]),...SKY.map(s=>s[1]),...STATIONS.map(s=>s[2]),...Object.keys(LEVEL).map(l=>l.replace('_',' '))].forEach(t=>T(t));0")
    wide="[...document.querySelectorAll('button,h2,.seg button')].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1&&!b.closest('.ends,#live')).map(b=>b.id+':'+b.textContent.trim().slice(0,40))"
    def look(n):
      pg.wait_for_timeout(450);pg.screenshot(path=str(SHOTS/f'uk_{W}_{n}.png'));w=pg.evaluate(wide);assert not w,(W,n,w)
      left=pg.evaluate(r"""[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&!e.closest('#lang,#credit,a')).flatMap(e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.data)).filter(t=>/\b(the|and|run|lift|lifts|open|closed|min|with|from|to|of|here|show|map|stop|snow|not)\b/i.test(t)&&!/[а-яіїє]/i.test(t))""");assert not left,(W,n,left)
    look('map')
    for k in ('R3k','R13b','C30','see-elements'): pg.evaluate(f"select([...guide.keys()].find(k=>guide.get(k).label==='{k}')||'{k}',true)");look('card_'+k)
    pg.evaluate("guide.forEach((o,k)=>select(k));pois.slice(0,60).forEach(o=>select(o.key));select(null)")
    pg.evaluate("select('pass0',true)");pg.evaluate('cardSheet.show(-1)');look('pass');pg.click('#card .close');pg.wait_for_timeout(400);pg.click('#openInfo');look('info');pg.click('#info .close');pg.click('#openFilter');look('filter');pg.evaluate("document.querySelector('#filter .body').scrollTop=9999");look('hide');pg.click('#filter .close')
    pg.click('#openSearch');look('search');pg.click('#search .close')
    pg.evaluate("wx.bulletin={from:0,to:4e12,ratings:[{level:4,word:'high',above:'2000',part:'all_day'}]};wx.stations=[{id:'g',name:'Giggijoch',z:2000,at:Date.now(),temp:-7,depth:80,change:12}];wx.forecast=[0,1].map(i=>({z:2500+i*700,hours:[...Array(24)].map((_,h)=>({t:Date.now()+h*36e5,temp:-5,sky:'Snow',gust:40,snow:.4}))}));showStatus();renderWeather()");pg.evaluate("$('live').onclick()");look('weather');pg.click('#weather .close')
    pg.evaluate("plan.from=endpoint([...guide.keys()].find(k=>guide.get(k).label==='C30'),'from');plan.to=endpoint('R6b','to');plan.level=3;openRoute()");look('route');print(W,pg.inner_text('#routeTitle').replace('\n',' | '));pg.click('#route .close');pg.wait_for_timeout(400)
    pg.evaluate("tourTime=secs('08:30');live=null;closed.clear();openTour()");look('tour');print(W,pg.inner_text('#tourTitle').replace('\n',' | '));pg.click('[data-tab=stops]');look('stops');pg.click('[data-tab=plan]');pg.click('#tourGo');look('leg')
    m=pg.evaluate('[...missing]');assert not m,m
    c.close()
print('ERR',errs);assert not errs
