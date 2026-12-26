# The start guide: a short walk over the real screen, in both languages. Can be skipped, opens once, leaves everything as it was
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
from PIL import Image
s=serve('docs',8367);errs=[];U='http://127.0.0.1:8367/'
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'
AN='Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'
with sync_playwright() as p:
  br=launch(p,guide=True)
  def ctx(w=390,h=844,loc='en-GB',**k):
    c=br.new_context(viewport=dict(width=w,height=h),device_scale_factor=2,has_touch=w<900,is_mobile=w<900,locale=loc,service_workers='block',**k);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(U);pg.wait_for_timeout(700);return c,pg
  opened=lambda pg,i:pg.evaluate(f"$('{i}').open")
  wide=lambda pg,q:pg.evaluate("q=>[...document.querySelectorAll(q+' *')].filter(e=>e.offsetParent&&!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&e.clientWidth).map(e=>e.id+e.textContent.slice(0,30))",q)
  B=lambda pg,q:pg.evaluate("q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]}",q)
  def stop(pg,name,W,H):
    pg.wait_for_function("$('bubble').classList.contains('on')&&+getComputedStyle($('bubble')).opacity===1",timeout=6000);n=pg.evaluate('walk.n+1');pg.screenshot(path=str(SHOTS/f'guide_{name}_{n}.png'))
    b=B(pg,'#bubble');q=B(pg,'#spot');q[3]=min(q[3],H);assert b[0]>=0 and b[1]>=0 and b[2]<=W and b[3]<=H,(name,n,b);assert q[2]-q[0]>40 and q[3]-q[1]>40 and q[2]<=W and q[3]<=H,(name,n,q)
    if pg.evaluate("$('bubble').dataset.at")=='over': q=[q[0],b[3],q[2],q[3]];assert q[3]-q[1]>200
    im=Image.open(SHOTS/f'guide_{name}_{n}.png').convert('RGB')                              # nothing white hangs out of the bubble
    for x,y in ((b[0]+30,b[3]+5),(b[2]-30,b[3]+5),(b[0]-5,(b[1]+b[3])/2),(b[2]+5,(b[1]+b[3])/2)):
      if y>b[3] and abs(x-b[0]-pg.evaluate("parseFloat($('bubble').style.getPropertyValue('--tip'))"))<14: continue   # the bubble's arrow
      if 0<x<W and 0<y<H and not(q[0]<=x<=q[2] and q[1]<=y<=q[3]): assert max(im.getpixel((int(x*2),int(y*2))))<200,(name,n,x,y,im.getpixel((int(x*2),int(y*2))))
    assert b[3]<=q[1] or b[1]>=q[3] or b[2]<=q[0] or b[0]>=q[2],('bubble over the lit part',name,n,b,q);x=wide(pg,'#bubble');assert not x,(name,n,x)
    return b,q
  for w,h,loc in ((360,640,'en-GB'),(390,844,'en-GB'),(1280,800,'en-GB'),(360,640,'uk-UA'),(360,740,'uk-UA')):
    c,pg=ctx(w,h,loc);name=f'{loc[:2]}_{w}_{h}';assert opened(pg,'welcome') and pg.is_hidden('#credit');pg.screenshot(path=str(SHOTS/f'guide_{name}_0.png'));assert not wide(pg,'#welcome');v=pg.evaluate('[view.x,view.y,view.z,view.r]')
    pg.click('#welcomeGo');n=pg.evaluate('walk.stops.length');assert n==6
    for i in range(n):
      b,q=stop(pg,name,w,h);assert pg.evaluate('walk.n')==i
      if i==1: assert pg.evaluate("$('bubble').dataset.at")==('beside' if w>900 else 'above') and h-q[1]>h*.5 and not pg.evaluate("$('card').classList.contains('low')"),(name,q)   # the card is unfolded
      if i%2: pg.click('#coachNext')
      else:
        pg.mouse.click((b[0]+b[2])/2,b[3]-4);assert pg.evaluate('walk.n')==i               # the bubble's own edge does nothing
        pg.mouse.click((q[0]+q[2])/2,(q[1]+q[3])/2)                                         # the lit part goes on, and does not do its own action
      if i==0: assert pg.evaluate("$('card').hidden===false")
    pg.wait_for_timeout(1100);assert pg.is_hidden('#coach') and pg.is_visible('#credit') and not pg.evaluate("$('card').style.maxHeight") and not pg.evaluate("document.body.className||selected||plan.from||[...document.body.children].some(e=>e.inert)");assert all(abs(a-b)<1e-6 for a,b in zip(v,pg.evaluate('[view.x,view.y,view.z,view.r]')))
    assert not opened(pg,'install');m=pg.evaluate('[...missing]');assert not m,m
    pg.click('#openInfo');pg.wait_for_timeout(450);pg.screenshot(path=str(SHOTS/f'guide_{name}_info.png'));assert not wide(pg,'#info .pair')
    for d in ('Features','Install'):
      pg.click(f'#open{d}');pg.wait_for_timeout(450);assert opened(pg,d.lower()) and not opened(pg,'info');pg.screenshot(path=str(SHOTS/f'guide_{name}_{d}.png'));assert not wide(pg,'#'+d.lower());pg.click(f'#{d.lower()} .close');pg.wait_for_timeout(450);pg.click('#openInfo');pg.wait_for_timeout(450)
    assert pg.evaluate("[...document.querySelectorAll('[data-icon]')].every(e=>e.querySelector('svg'))");pg.reload();pg.wait_for_timeout(500);assert not opened(pg,'welcome');c.close()
  # skipping at the welcome, and half way; the language on the welcome
  c,pg=ctx();pg.click('#welcome [data-lang=uk]');pg.wait_for_timeout(900);assert pg.evaluate('LANG')=='uk' and opened(pg,'welcome');pg.click('#welcomeSkip');pg.wait_for_timeout(500);assert pg.is_visible('#credit');pg.reload();pg.wait_for_timeout(500);assert not opened(pg,'welcome')
  # from About this map, with a route planned: it stays, and the walk is one stop shorter
  pg.evaluate("plan.from=endpoint([...guide.keys()].find(k=>guide.get(k).label==='C30'),'from');plan.to=endpoint('R6b','to');plan.level=3;openRoute()");pg.wait_for_timeout(600);k=pg.evaluate("plan.route.steps.length");pg.click('#openInfo');pg.click('#openGuide');assert pg.evaluate('walk.stops.length')==5;stop(pg,'planned',390,844);pg.click('#coachNext');pg.wait_for_timeout(300);pg.keyboard.press('Escape');pg.wait_for_timeout(900);assert pg.is_hidden('#coach') and pg.evaluate("plan.route.steps.length")==k and pg.is_visible('#route');c.close()
  # phones get the install steps at the end, their own ones; not after Skip, and not in the installed app
  for ua,mine,other in ((IP,'div.ios','.android'),(AN,'.android','div.ios')):
    c,pg=ctx(user_agent=ua);pg.click('#welcomeGo')
    for i in range(6): stop(pg,'phone',390,844);pg.click('#coachNext')
    pg.wait_for_timeout(600);assert opened(pg,'install') and pg.is_visible('#install '+mine) and pg.is_hidden('#install '+other) and pg.is_hidden('#credit')
    if ua==AN: pg.evaluate("window.asked=0;{const e=new Event('beforeinstallprompt');e.prompt=async()=>{asked++};dispatchEvent(e)}");pg.click('#installNow');assert pg.evaluate('asked')==1 and pg.is_hidden('#installNow')
    pg.click('#install .close');pg.wait_for_timeout(450);assert pg.is_visible('#credit');c.close()
  c,pg=ctx(user_agent=IP);pg.click('#welcomeGo');stop(pg,'phone',390,844);pg.click('#coachSkip');pg.wait_for_timeout(500);assert not opened(pg,'install') and pg.is_hidden('#coach');pg.reload();pg.wait_for_timeout(500);assert not opened(pg,'welcome');c.close()
  c,pg=ctx(user_agent=IP);pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})");pg.reload();pg.wait_for_timeout(600);assert opened(pg,'welcome');pg.evaluate("$('welcome').close();endWalkTest=0;startWalk()")
  for i in range(6): stop(pg,'phone',390,844);pg.click('#coachNext')
  pg.wait_for_timeout(500);assert not opened(pg,'install');pg.click('#openInfo');assert pg.is_hidden('#openInstall');c.close()
  # a shared position comes first
  c,pg=ctx();pg.goto('about:blank');pg.goto(U+'#at=46.97000,10.99000,1798286400');pg.wait_for_timeout(900);assert not opened(pg,'welcome') and 'Shared position' in pg.inner_text('#toast');pg.reload();pg.wait_for_timeout(600);assert opened(pg,'welcome');c.close()
assert not errs,errs;print('ok')
