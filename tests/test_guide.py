# The start guide: opens once, can be skipped, in both languages, and nothing in its foot moves
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('docs',8367);errs=[];U='http://127.0.0.1:8367/'
IP='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as p:
  br=launch(p,guide=True)
  def ctx(w=390,h=844,loc='en-GB',**k):
    c=br.new_context(viewport=dict(width=w,height=h),device_scale_factor=2,has_touch=w<900,is_mobile=w<900,locale=loc,service_workers='block',**k);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));return c,pg
  opened=lambda pg:pg.evaluate("$('guide').open")
  def walk(pg,name):
    n=pg.evaluate('guideSteps.length');foot=None
    for i in range(n):
      pg.wait_for_timeout(450 if not i else 80);pg.screenshot(path=str(SHOTS/f'guide_{name}_{i+1}.png'))
      f=pg.evaluate("['guideSkip','guideBack','guideNext'].map(i=>{const r=$(i).getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(Math.round)})");foot=foot or f;assert f==foot,(name,i,f,foot);assert f[2][3]<=pg.evaluate('innerHeight')
      wide=pg.evaluate("[...document.querySelectorAll('#guide *')].filter(e=>e.offsetParent&&!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&e.clientWidth).map(e=>e.id+e.textContent.slice(0,30))");assert not wide,(name,i,wide)
      assert pg.evaluate("[...document.querySelectorAll('#guide [data-icon]')].every(e=>e.querySelector('svg'))")
      pg.click('#guideNext')
    pg.wait_for_timeout(500);assert not opened(pg);return n
  for w,h in ((360,740),(390,844),(1280,800)):
    c,pg=ctx(w,h);pg.goto(U);pg.wait_for_timeout(700);assert opened(pg) and pg.is_hidden('#credit');assert walk(pg,f'en_{w}')==5
    assert pg.is_visible('#credit');pg.reload();pg.wait_for_timeout(500);assert not opened(pg);c.close()
  # the phone's language, a change of language on the first step, going back, skipping, opening again
  c,pg=ctx(360,740,'uk-UA');pg.goto(U);pg.wait_for_timeout(600);assert pg.evaluate('LANG')=='uk';walk(pg,'uk_360');m=pg.evaluate('[...missing]');assert not m,m;c.close()
  c,pg=ctx();pg.goto(U);pg.wait_for_timeout(600);pg.click('#guide [data-lang=uk]');pg.wait_for_timeout(900);assert pg.evaluate('LANG')=='uk' and opened(pg)
  pg.click('#guideNext');pg.click('#guideNext');pg.click('#guideBack');assert pg.evaluate('guideAt')==1;pg.click('#guideSkip');pg.wait_for_timeout(500);assert not opened(pg)
  pg.reload();pg.wait_for_timeout(500);assert not opened(pg);pg.click('#openInfo');pg.wait_for_timeout(500);pg.screenshot(path=str(SHOTS/'guide_info.png'));pg.click('#openGuide');pg.wait_for_timeout(500);assert opened(pg) and not pg.evaluate("$('info').open") and pg.evaluate('guideAt')==0;c.close()
  # each phone sees its own steps; the installed app does not see them; a shared position comes first
  c,pg=ctx(user_agent=IP);pg.goto(U);pg.wait_for_timeout(600);pg.click('#guideNext');assert pg.is_visible('#install div.ios') and pg.is_visible('#install li.ios') and pg.is_hidden('#install .android');pg.screenshot(path=str(SHOTS/'guide_iphone.png'));c.close()
  c,pg=ctx(360,640);pg.goto(U);pg.wait_for_timeout(600);cdp=c.new_cdp_session(pg);T=lambda t,pts:cdp.send('Input.dispatchTouchEvent',dict(type=t,touchPoints=[dict(x=x,y=y) for x,y in pts]))
  for i in range(5):
    for _ in range(4):
      T('touchStart',[(150,480)])
      for k in range(1,9): T('touchMove',[(150,480-40*k)]);pg.wait_for_timeout(10)
      T('touchEnd',[]);pg.wait_for_timeout(250)
    a,b=pg.evaluate("[guideSteps[guideAt].lastElementChild.getBoundingClientRect().bottom,document.querySelector('#guide .foot').getBoundingClientRect().top]");assert a<=b+1,(i,a,b);pg.click('#guideNext')
  c.close()
  c,pg=ctx(user_agent='Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36');pg.goto(U);pg.wait_for_timeout(600);pg.click('#guideNext');assert pg.is_hidden('#install div.ios') and pg.is_visible('#install .android')
  pg.evaluate("window.asked=0;{const e=new Event('beforeinstallprompt');e.prompt=async()=>{asked++};dispatchEvent(e)}");pg.click('#installNow');assert pg.evaluate('asked')==1 and pg.is_hidden('#installNow');c.close()
  c,pg=ctx(user_agent=IP);pg.add_init_script("Object.defineProperty(navigator,'standalone',{value:true})");pg.goto(U);pg.wait_for_timeout(600);assert opened(pg) and pg.evaluate('guideSteps.length')==4;c.close()
  c,pg=ctx();pg.goto(U+'#at=46.97000,10.99000,1798286400');pg.wait_for_timeout(900);assert not opened(pg) and 'Shared position' in pg.inner_text('#toast');pg.reload();pg.wait_for_timeout(600);assert opened(pg);c.close()
assert not errs,errs;print('ok')
