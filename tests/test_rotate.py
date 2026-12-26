# Turning the map with two fingers or the right mouse button, and back with the compass
from math import cos,sin,pi,hypot
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('docs',8366);errs=[];U='http://127.0.0.1:8366/'
with sync_playwright() as p:
  br=launch(p);c=br.new_context(viewport=dict(width=390,height=844),device_scale_factor=2,has_touch=True,is_mobile=True,locale='en-GB',geolocation=dict(latitude=46.9745,longitude=10.968,accuracy=8),permissions=['geolocation'],service_workers='block');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1200)
  cdp=c.new_cdp_session(pg);T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(pts)]))
  ev=pg.evaluate;W8=pg.wait_for_timeout;deg=lambda:ev("view.r*180/Math.PI");on=lambda:pg.is_visible('#north')
  def two(a0,a1,r0=90,r1=90,n=14,mid=(195,400)):
    P=lambda k:[(mid[0]+q*(r0+(r1-r0)*k)*cos((a0+(a1-a0)*k)*pi/180),mid[1]+q*(r0+(r1-r0)*k)*sin((a0+(a1-a0)*k)*pi/180)) for q in(-1,1)]
    T('touchStart',P(0))
    for i in range(1,n+1): T('touchMove',P(i/n));W8(12)
    T('touchEnd',[]);W8(600)
  north=lambda:ev("select(null);view.r=0;goTo(46.965,10.985,14.2,0)")
  north();W8(200);assert not on();gps=pg.locator('#gps').bounding_box()
  z=ev('view.z');two(0,7,60,120);assert deg()==0 and ev('view.z')>z+.7,('zooming tilted the map',deg())
  # a pinch that wobbles, fingers close together, and a small twist: none of them turns the map
  for g in ((0,33,60,150),(0,-33,150,60),(0,38,40,40),(0,15,90,90)): north();two(*g);assert deg()==0,('turned too early',g,deg())
  north();two(0,75,60,100);assert abs(deg())>20,('a clear twist while zooming',deg())
  north();m=ev("toWorld(195,400)");two(0,80);d=deg();q=ev("m=>toScreen(...m)",m);assert 55<d<80 and on() and hypot(q[0]-195,q[1]-400)<3,(d,q);assert pg.locator('#gps').bounding_box()==gps
  pg.screenshot(path=str(SHOTS)+'/rotate.png')
  e=ev("(()=>{let w=0;for(const p of lines.flatMap(l=>l.pts)){const q=toWorld(...toScreen(...p));w=Math.max(w,Math.hypot(q[0]-p[0],q[1]-p[1]))}return w})()");assert e<1e-6,e
  # dragging follows the finger, a tap finds the run under it, a chosen item and a route fit on the screen
  a=ev("toWorld(200,300)");T('touchStart',[(200,300)])
  for i in range(1,11): T('touchMove',[(200+6*i,300+9*i)]);W8(12)
  W8(150);T('touchEnd',[]);W8(300);q=ev("m=>toScreen(...m)",a);assert hypot(q[0]-260,q[1]-390)<3,q
  ev("(l=>{view.x=l.pts[Math.floor(l.pts.length/2)][0];view.y=l.pts[Math.floor(l.pts.length/2)][1];view.z=16;redraw()})(lines.find(l=>l.label==='30'))");W8(200);pg.touchscreen.tap(195,422);W8(700);assert ev("guide.get(selected).label")=='30',ev('selected')
  box=lambda js:ev(f"(p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))])(({js}).map(q=>toScreen(...q)))")
  ev("fit(lines.filter(l=>l.key===selected).flatMap(l=>l.pts),350)");W8(1200);b=box("lines.filter(l=>l.key===selected).flatMap(l=>l.pts)");assert b[0]>=0 and b[2]<=390 and b[1]>=100 and b[3]<=844-350,b
  assert abs(deg()-d)<.01
  # position: stays above the panel; the compass still finishes when the map is moved meanwhile
  ev("select(null)");W8(500);pg.tap('#gps');W8(1500);q=ev("toScreen(me.x,me.y)");assert hypot(q[0]-195,q[1]-422)<3,q
  pg.tap('#north');W8(80);ev("flyTo({z:15},300)");W8(700);assert deg()==0 and not on(),deg()
  # almost north goes to north; twice round is fine
  two(0,22);assert deg()==0 and not on(),deg()
  two(0,170);two(0,170);assert on();pg.tap('#north');W8(600);assert deg()==0 and not on()
  assert not errs,errs;c.close()
  c=br.new_context(viewport=dict(width=1280,height=800),locale='en-GB',service_workers='block');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(1000);ev=pg.evaluate
  pg.mouse.move(600,400);pg.mouse.down(button='right');pg.mouse.move(700,410,steps=8);pg.mouse.up(button='right');pg.wait_for_timeout(300);assert .8<ev('view.r')<1.1 and pg.is_visible('#north') and ev('selected')is None,ev('view.r')
  ev("select(lines.find(l=>l.label==='30').key,true)");pg.wait_for_timeout(1200);x=ev("Math.min(...lines.filter(l=>l.key===selected).flatMap(l=>l.pts).map(q=>toScreen(...q)[0]))");assert x>=ev("document.querySelector('#card').getBoundingClientRect().right"),x
  pg.screenshot(path=str(SHOTS)+'/rotate_wide.png');pg.click('#north');pg.wait_for_timeout(600);assert ev('view.r')==0
assert not errs,errs;print('ok')
