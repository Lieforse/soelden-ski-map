from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
a=serve('build/artifact',8301);b=serve('.',8302);errs=[];n=[0]
with sync_playwright() as p:
  br=launch(p)
  def shot(pg): n[0]+=1;pg.wait_for_timeout(1100);pg.screenshot(path=str(SHOTS/f's{n[0]}.png'))
  c=br.new_context(viewport=dict(width=390,height=800),device_scale_factor=2,has_touch=True,is_mobile=True)
  pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
  pg.goto('http://127.0.0.1:8301/');shot(pg)
  pg.click('#openFilter');pg.click('#fTags [data-t=carve]');shot(pg);print(pg.inner_text('#fShow'));pg.click('#fShow');pg.wait_for_timeout(900);shot(pg);pg.click('#openFilter');pg.click('#fClear');pg.click('#filter .close');pg.wait_for_timeout(400)
  pg.click('#openSearch');pg.fill('#q','13');pg.click('#results button >> nth=0');shot(pg)
  pg.click('[data-act=to]');pg.click('#fromBtn');shot(pg);pg.click('[data-lift=A10]');shot(pg);print(pg.inner_text('#routeBody'))
  shot(pg)
  pg.click('[data-l="0"]');pg.click('#toBtn');pg.fill('#q','Roßkirpl');pg.click('#results button >> nth=0');pg.click('#swap');pg.click('#swap')
  pg.click('#toBtn');pg.fill('#q','14');pg.click('#results button >> nth=0');shot(pg);print(pg.inner_text('#routeBody')[:300])
  pg.click('#route .close');pg.click('#openRoute');pg.click('#fromBtn');pg.click('[data-quick=tap]');pg.evaluate('goTo(46.9745,10.968,15,0)');pg.wait_for_timeout(300);pg.mouse.click(195,400);pg.wait_for_timeout(500);print('from',pg.inner_text('#fromBtn'));pg.click('#toBtn');pg.click('[data-lift=C30]');print(pg.inner_text('#routeTitle'))
  over=pg.evaluate("document.documentElement.scrollWidth");print('width',over)
  # offline + gps along a route, served from a subpath like GitHub Pages
  c=br.new_context(viewport=dict(width=390,height=800),device_scale_factor=2,has_touch=True,is_mobile=True,geolocation=dict(latitude=46.9735,longitude=10.9655,accuracy=8),permissions=['geolocation'])
  pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8302/docs/');pg.wait_for_timeout(2500)
  b.shutdown();b.server_close();pg.close();c.set_offline(True);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8302/docs/');pg.wait_for_timeout(1000)
  pg.click('#openRoute');pg.click('#fromBtn');pg.click('[data-quick=gps]');pg.wait_for_timeout(1200);pg.click('#toBtn');pg.click('[data-lift=C30]');pg.wait_for_timeout(500);print('offline route',pg.inner_text('#routeTitle'),'|',pg.inner_text('#fromBtn'))
  q=pg.evaluate("(()=>{const s=plan.route.steps.find(s=>s.row&&!s.row.lift&&s.len>300),m=s.pts[s.pts.length>>1];return [46.905+m.y/GY/5e4,10.875+m.x/GX/5e4]})()")
  c.set_geolocation(dict(latitude=q[0],longitude=q[1],accuracy=8));pg.wait_for_timeout(1200);print('track:',pg.inner_text('#toast'));shot(pg)
  for d in (.004,.0042,.0044): c.set_geolocation(dict(latitude=q[0]-d,longitude=q[1],accuracy=8));pg.wait_for_timeout(700)
  print('off:',pg.inner_text('#toast'))
  pg.click('#route .close');pg.click('#openSearch');pg.fill('#q','C36');pg.click('#results button >> nth=0');pg.click('[data-act=closed]');shot(pg);pg.reload();pg.wait_for_timeout(600);print('closed kept',pg.evaluate('[...closed].length'))
  pg.click('#card .close') if pg.is_visible('#card .close') else None;pg.click('#openInfo');shot(pg);print(pg.inner_text('#offline'));assert 'Saved' in pg.inner_text('#offline')
errs=[e for e in errs if '404' not in e]
print('ERR',errs);assert not errs
