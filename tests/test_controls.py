from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
import sys
# optional: one screen width, so the three sizes can run side by side
SIZES=[z for z in ((360,640),(390,844),(430,932)) if len(sys.argv)<2 or z[0]==int(sys.argv[1])]
PORT=8900+SIZES[0][0]
s=serve('build/artifact',PORT)
errs=[];bad=[];n=0
with sync_playwright() as p:
 br=launch(p)
 for W,HH in SIZES:
  c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=True,is_mobile=True);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(f'http://127.0.0.1:{PORT}/');pg.wait_for_timeout(700)
  cdp=c.new_cdp_session(pg);T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y,id=0) for x,y in pts]))
  def steady(sel,name,times=2):
    global n
    cnt=pg.locator(sel).count()
    for i in range(cnt):
      l=pg.locator(sel).nth(i)
      J="e=>{const r=e.getBoundingClientRect(),q=e.closest('#pills,.body,#results');return [r.left,r.top,r.width].map(Math.round).concat(q?[Math.round(q.scrollLeft),Math.round(q.scrollTop)]:[])}"
      l.scroll_into_view_if_needed();pg.wait_for_timeout(120)
      for k in range(times):
        a=l.evaluate(J);pg.touchscreen.tap(a[0]+a[2]/2,a[1]+20);pg.wait_for_timeout(520);n+=1
        if pg.locator(sel).count()<=i: bad.append((W,name,i,'gone'));break
        b=pg.locator(sel).nth(i).evaluate(J)
        if a!=b: bad.append((W,name,i,a,b))
  h=lambda i:pg.evaluate(f"Math.round(sheets[{i}].height)")
  ck=lambda ok,msg:None if ok else bad.append((W,msg))
  def inside(name):
    o=pg.evaluate("[...document.querySelectorAll('button,input,h2')].filter(e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&!e.closest('#pills,.sheet .body,#results,#info')).filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.top<innerHeight&&(r.left<0||r.right>innerWidth||r.top<0)}).map(e=>e.id||e.textContent.slice(0,20))")
    if o: bad.append((W,name,'off screen',o))
  inside('home')
  steady('#pills button','pill');pg.evaluate('clearAll()')
  pg.tap('#openFilter');pg.wait_for_timeout(500);inside('filter');steady('#fKinds button','kind');steady('#fTags button','tag',1);pg.tap('#fClear');pg.tap('#filter .close');pg.wait_for_timeout(500)
  pg.tap('#openSearch');pg.wait_for_timeout(500);inside('search');steady('#tabs button','tab',1);pg.tap('[data-tab=runs]');pg.evaluate("results_=document.getElementById('results');results_.scrollTop=400");pg.fill('#q','1');ck(pg.evaluate("document.getElementById('results').scrollTop")==0,'typing keeps old scroll');pg.fill('#q','13');pg.tap('#results button');pg.wait_for_timeout(1300)
  inside('card');steady('#card [data-act=closed]','closed');full=h(0)
  # pull content down closes / lowers; then tap other run keeps low
  def swipe(x,y0,y1,hold=60):
    T('touchStart',[(x,y0)])
    for i in range(1,11): T('touchMove',[(x,y0+(y1-y0)*i/10)]);pg.wait_for_timeout(10)
    pg.wait_for_timeout(hold);T('touchEnd',[]);pg.wait_for_timeout(600)
  swipe(W/2,HH-full+190,HH-full+190+full-190);low=h(0);ck(low<full,f'pull content: {full}->{low}')
  pg.evaluate("select('L1')");pg.wait_for_timeout(500);ck(h(0)==low,f'low kept {low}->{h(0)}')
  swipe(W/2,HH-low+20,HH-low-300);ck(h(0)>low,'raise');pg.tap('#card .close');pg.wait_for_timeout(600);ck(h(0)==0 and not pg.is_visible('#card'),'card closed')
  pg.tap('#openRoute');pg.wait_for_timeout(600);pg.tap('#fromBtn');pg.wait_for_timeout(500);pg.tap('[data-lift=C30]');pg.wait_for_timeout(900);pg.tap('#toBtn');pg.wait_for_timeout(500);pg.tap('[data-lift=A10]');pg.wait_for_timeout(1500)
  inside('route');steady('#levels button','level',1);steady('#swap','swap')
  mid=h(1);swipe(W/2,HH-mid+20,40);f=h(1);ck(f>mid,'route full');pg.tap('[data-l="2"]');pg.wait_for_timeout(600);ck(h(1)==f,f'route size changed {f}->{h(1)}')
  T('touchStart',[(W/2,HH-80)])
  for i in range(1,9): T('touchMove',[(W/2,HH-80-30*i)]);pg.wait_for_timeout(12)
  T('touchEnd',[]);pg.wait_for_timeout(900);st=pg.evaluate("document.querySelector('#route .body').scrollTop");ck(st>0 or pg.evaluate("(b=>b.scrollHeight<=b.clientHeight+2)(document.querySelector('#route .body'))"),'route scrolls')
  ck(h(1)==f,'scroll moved sheet');pg.keyboard.press('Escape');pg.wait_for_timeout(700);ck(h(1)==0,'back closes route');ck(pg.is_visible('#openRoute'),'route button back')
  # double tap must not open a panel
  pg.evaluate("goTo(46.9745,10.968,15,0)");pg.wait_for_timeout(300);z=pg.evaluate('view.z');q=pg.evaluate("toScreen(...lines.find(l=>l.label==='C36').pts[0].map((v,i)=>v*.5+lines.find(l=>l.label==='C36').pts[1][i]*.5))")
  pg.touchscreen.tap(*q);pg.wait_for_timeout(90);pg.touchscreen.tap(*q);pg.wait_for_timeout(700);ck(h(0)==0,'double tap opened card');ck(pg.evaluate('view.z')>z+.8,'double tap zoom')
  # text cut off or overflowing
  for lab in ('13','14','30','C31','9'):
    pg.evaluate(f"select([...guide.values()].find(o=>o.label==='{lab}').key)");pg.wait_for_timeout(450)
    o=pg.evaluate("[...document.querySelectorAll('#card *')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth&&getComputedStyle(e).display!=='inline'&&!e.closest('svg')).map(e=>e.className||e.tagName+':'+e.textContent.slice(0,20))")
    if o: bad.append((W,lab,'overflow',o))
  pg.evaluate("select(null)");ck(pg.evaluate("document.documentElement.scrollWidth")==W,'page width')
print('taps',n);print('problems',len(bad));[print(' ',b) for b in bad[:30]];print('ERR',errs)
assert not bad and not errs
