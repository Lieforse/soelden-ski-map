"""Wide screens: every run in view at the start, nothing cut off, panels beside the map and not over what you picked."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
feed=json.loads((Path(__file__).parent/'feed.json').read_text());errs=[];bad=[]
s=serve('docs',8331)
with sync_playwright() as p:
  br=launch(p)
  for W,H in ((1728,874),(1280,720),(1024,768)):
    c=br.new_context(viewport=dict(width=W,height=H),service_workers='block');c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(json=feed,headers={'access-control-allow-origin':'*'}))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8331/');pg.wait_for_function('live');pg.wait_for_timeout(700)
    ck=lambda ok,m:None if ok else bad.append((W,m))
    B=lambda q:pg.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}",q)
    box=lambda f:pg.evaluate("f=>{const p=lines.filter(l=>!f||l.key===f).flatMap(l=>l.pts).map(q=>toScreen(...q));return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]}",f)
    hit=lambda a,b:a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]
    def apart(name,qs):
      for i,a in enumerate(qs):
        for b in qs[i+1:]: ck(not hit(B(a),B(b)),f'{name}: {a} over {b}')
    r=box(None);ck(r[0]>=0 and r[1]>=110 and r[2]<=W and r[3]<=H,('runs out of view',r))
    e=pg.evaluate("[toScreen(relief[0].x0,0)[0],toScreen(relief[3].x1,0)[0]]");print(W,'relief from',round(e[0]),'to',round(e[1]));ck(abs(e[0]-(W-e[1]))<2 or e[0]<=0 or e[1]>=W,('relief off centre',e))
    ck(pg.evaluate("(p=>p.scrollWidth<=p.clientWidth+1)(document.getElementById('pills'))"),'filter row cut off')
    apart('home',['#live','#credit','#openRoute','#gps','.zoom']);pg.screenshot(path=str(SHOTS/f'desktop_{W}_home.png'))
    k=pg.evaluate("lines.find(l=>l.label==='30').key");pg.evaluate("k=>select(k,true)",k);pg.wait_for_timeout(1500)
    r=box(k);ck(r[0]>=B('#card')[2] and r[2]<=W and r[1]>=0 and r[3]<=H,('picked run hidden',r))
    apart('card',['#card','.top','#live','#credit','#openRoute','#gps','.zoom']);pg.screenshot(path=str(SHOTS/f'desktop_{W}_card.png'))
    pg.click('#in');pg.click('#openRoute');pg.wait_for_timeout(500)
    pg.evaluate("plan.from=endpoint(lines.find(l=>l.label==='A10').key,'from');plan.to=endpoint('R6b','to');openRoute()");pg.wait_for_timeout(1500)
    r=pg.evaluate("(p=>[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0]))])(plan.draw.flatMap(s=>s.pts).map(q=>toScreen(...q)))");ck(r[0]>=B('#route')[2] and r[1]<=W,('route hidden',r))
    apart('route',['#route','.top','#live','#credit','#gps','.zoom']);pg.screenshot(path=str(SHOTS/f'desktop_{W}_route.png'))
    pg.click('#closeRoute');pg.wait_for_timeout(500)
    for o,d in (('#openSearch','#search'),('#openFilter','#filter'),('#openInfo','#info')):
      pg.click(o);pg.wait_for_timeout(500);b=B(d);ck(b[0]>=0 and b[1]>=0 and b[3]<=H,(d,b));
      if o=='#openSearch': pg.screenshot(path=str(SHOTS/f'desktop_{W}_search.png'))
      pg.click(d+' .close');pg.wait_for_timeout(450)
    c.close()
print('problems',bad,'ERR',errs);assert not bad and not errs
