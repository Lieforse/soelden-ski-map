"""Hotels: found by name (also second names, no accents, offline), set as home, reachable, and never crowding the map or the food list."""
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
errs=[];s=serve('docs',8352)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(1280,720)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8352/');W8=pg.wait_for_timeout;W8(700)
    def find(q): pg.fill('#q',q);W8(150);return pg.inner_text('#results')
    pg.click('#openSearch');W8(300);assert 'hotel' in pg.get_attribute('#q','placeholder')
    for q in ('hotel central','Central Hotel','das central'): assert 'Das Central' in find(q),q
    assert 'Söldner' not in find('solderhof') and 'Sölderhof' in find('solderhof');t=find('haus romana');assert 'Plattestraße 9' in t and 'Wohlfahrtstraße 14' in t
    assert 'Run 13' in find('13').split('\n')[1] or 'Run 13' in find('13').split('\n')[0];assert 'hotel' in find('zzzz')
    pg.click('#q');pg.fill('#q','');pg.click('[data-tab=places]');W8(200);assert 'Das Central' not in pg.inner_text('#results');assert 'Das Central' in find('central');pg.click('#results button:has-text("Das Central")');W8(900);assert 'Auweg 3' in pg.inner_text('#card');assert 'Opening hours' not in pg.inner_text('#card');pg.screenshot(path=str(SHOTS/f'hotel_card_{W}.png'));pg.click('#card .close');W8(500)
    # as home, the way the owner tried it
    pg.click('#openRoute');W8(500);pg.click('#fromBtn');W8(400);pg.click('[data-lift=C30]');W8(500)
    assert 'Set your home' in pg.inner_text('#openHome');pg.click('#openHome');W8(400);assert 'Your hotel' in pg.inner_text('#searchTitle');pg.click('#search .close');W8(500);pg.click('#toBtn');W8(400);pg.click('[data-quick=sethome]');W8(200);assert 'hotel' in pg.get_attribute('#q','placeholder');find('central');pg.screenshot(path=str(SHOTS/f'hotel_search_{W}.png'));pg.click('#results button:has-text("Das Central")');W8(700)
    assert pg.evaluate('home.name')=='Das Central';print(W,pg.inner_text('#toBtn'));pg.reload();W8(600);assert pg.evaluate('home.name')=='Das Central'
    # the home marker is on the map, and a tap on it plans the way home
    pg.evaluate("(p=>flyTo({x:p[0],y:p[1]-60/2**(14.5-16),z:14.5},0))(toWorldXY(home))");W8(500);x,y=pg.evaluate("toScreen(...toWorldXY(home))");px=pg.evaluate("([x,y])=>[...screen2d.getImageData((x-11)*dpr,y*dpr,1,1).data].slice(0,3)",[x,y]);assert px==[16,32,43],px;pg.screenshot(path=str(SHOTS/f'home_{W}.png'));pg.mouse.click(x,y);W8(900);assert pg.is_visible('#route') and 'Das Central' in pg.inner_text('#toBtn');pg.click('#route .close');W8(500)
    if W==360:
      r=pg.evaluate("""(()=>{const S=pois.filter(p=>p.stay),from=graph.lifts.find(l=>l.label==='A11').pts[1];let near=0,bad=[];for(const s of S){const t=endpoint(s.key,'to');if(t.name===s.name)near++;if(!findRoute(graph,from,t,{level:1})||!findRoute(graph,endpoint(s.key,'from'),from,{level:3}))bad.push(s.name)}
        return {n:S.length,near,bad,ends:Object.entries(S.map(s=>endpoint(s.key,'to').name.split(',')[0]).reduce((a,n)=>(a[n]=(a[n]||0)+1,a),{})).filter(e=>e[1]>1)}})()""");print(r);assert r['n']>300 and not r['bad']
    c.close()
print('ERR',errs);assert not errs
