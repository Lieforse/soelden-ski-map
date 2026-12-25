from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('build/artifact',8501);errs=[]
with sync_playwright() as p:
  br=launch(p);c=br.new_context(viewport=dict(width=360,height=740),device_scale_factor=3,has_touch=True,is_mobile=True);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8501/');pg.wait_for_timeout(1200)
  cdp=c.new_cdp_session(pg);T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(pts)]))
  v=lambda:pg.evaluate("[view.x,view.y,view.z].map(n=>+n.toFixed(2))")
  def swipe(x,y0,y1,n=8,hold=0):
    T('touchStart',[(x,y0)])
    for i in range(1,n+1): T('touchMove',[(x,y0+(y1-y0)*i/n)]);pg.wait_for_timeout(8)
    pg.wait_for_timeout(hold);T('touchEnd',[])
  print('paint ms while panning',pg.evaluate("(()=>{view.z=14.2;redraw();paint(performance.now());ptr.set(9,[0,0]);const t=performance.now();for(let i=0;i<60;i++){view.x+=.5;paint(performance.now());screen2d.getImageData(0,0,1,1)}ptr.clear();return ((performance.now()-t)/60).toFixed(1)})()"))
  pg.evaluate("goTo(46.96,10.98,14,0)");pg.wait_for_timeout(200);a=v();swipe(180,450,350);b=v();pg.wait_for_timeout(1300);d=v();print('flick: start',a,'release',b,'after glide',d)
  a=v();T('touchStart',[(130,400),(230,400)])
  for i in range(1,9): T('touchMove',[(130-8*i,400),(230+8*i,400)]);pg.wait_for_timeout(10)
  T('touchEnd',[]);pg.wait_for_timeout(500);print('pinch',a,v())
  pg.click('#openSearch');pg.fill('#q','30');pg.click('#results button >> nth=0');pg.wait_for_timeout(1300);h=lambda i:pg.evaluate(f"Math.round(sheets[{i}].height)")
  y=740-h(0)+30;print('card full',h(0));swipe(120,y,y+110,hold=60);pg.wait_for_timeout(500);print('dragged down',h(0));pg.screenshot(path=str(SHOTS)+'/p1.png')
  swipe(120,740-h(0)+100,740-h(0)-150);pg.wait_for_timeout(500);print('dragged up from body',h(0))
  pg.click('[data-act=to]');pg.click('#fromBtn');pg.click('[data-lift=C30]');pg.wait_for_timeout(1500);print('route mid',h(1));pg.screenshot(path=str(SHOTS)+'/p2.png')
  y=740-h(1)+30;swipe(120,y,y+260,hold=60);pg.wait_for_timeout(500);print('route low',h(1));pg.screenshot(path=str(SHOTS)+'/p3.png')
  swipe(120,740-h(1)+30,60);pg.wait_for_timeout(500);print('route full',h(1));pg.screenshot(path=str(SHOTS)+'/p4.png')
  print('steps scroll',pg.evaluate("(()=>{const b=document.querySelector('#route .body');b.scrollTop=9999;return [b.scrollTop,b.scrollHeight,b.clientHeight]})()"))
  pg.click('#route .close');pg.wait_for_timeout(600);print('closed',h(1),pg.is_visible('#openRoute'),'width',pg.evaluate("document.documentElement.scrollWidth"));
  a=v();pg.touchscreen.tap(180,300);pg.wait_for_timeout(700);print('tap card',h(0));print('ERR',errs)
assert not errs
