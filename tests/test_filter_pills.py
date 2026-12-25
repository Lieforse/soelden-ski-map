from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('build/artifact',8801);errs=[]
with sync_playwright() as p:
  br=launch(p);pg=br.new_context(viewport=dict(width=390,height=800),device_scale_factor=2,has_touch=True,is_mobile=True).new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8801/');pg.wait_for_timeout(600)
  st=lambda:pg.evaluate("[pills.scrollLeft,...[...pills.children].map(b=>Math.round(b.offsetLeft))].join()")
  for x in (0,120,9999):
    pg.evaluate(f"pills.scrollLeft={x}");base=st();moved=0
    for i in range(6):
      vis=pg.evaluate(f"(()=>{{const r=pills.children[{i}].getBoundingClientRect(),q=pills.getBoundingClientRect();return r.left>=q.left+5&&r.right<=q.right?[r.left+r.width/2,r.top+22]:0}})()")
      if not vis: continue
      for k in range(2):
        pg.touchscreen.tap(*vis);pg.wait_for_timeout(60);moved+=st()!=base
    assert not moved;print('scroll',base.split(',')[0],'taps that moved the row:',moved)
  pg.evaluate("pills.scrollLeft=120;clearAll()");pg.click('#pills [data-k=r]');pg.wait_for_timeout(500);pg.screenshot(path=str(SHOTS/'pills.png'),clip=dict(x=0,y=0,width=390,height=320));print('ERR',errs)
assert not errs
