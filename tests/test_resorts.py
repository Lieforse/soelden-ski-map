"""Two ski areas: switching, what is kept apart, links, the GPS offer, offline, and no Sölden texts in Gurgl."""
import json,sys
from common import serve, launch, ROOT, SHOTS
from playwright.sync_api import sync_playwright
s=serve('docs',8371);U='http://127.0.0.1:8371/';feed=(ROOT/'tests/feed-gurgl.json').read_text();errs=[]
G={'latitude':46.8860,'longitude':11.0700,'accuracy':10}
def page(b,**k):
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2,permissions=['geolocation'],**k);pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));return c,pg
place=lambda pg:pg.evaluate("[PLACE,document.title,document.querySelector('#openSearch').innerText.trim()]")
with sync_playwright() as p:
    b=launch(p);c,pg=page(b,geolocation=G);pg.route('**/obergurgl_hochgurgl/data*',lambda r:r.fulfill(body=feed,content_type='application/json',headers={'access-control-allow-origin':'*'}))
    pg.goto(U);pg.wait_for_timeout(1500);assert place(pg)==['soelden','Sölden ski map','Search Sölden'],place(pg)
    pg.evaluate("store.set('home',{x:1,y:2,name:'A'});store.set('marks',{day:today(),keys:{X:true}});store.set('level',2)")
    # Switch in Search
    pg.click('#openSearch');pg.wait_for_timeout(400);pg.screenshot(path=str(SHOTS/'resorts-search.png'));pg.click('#search [data-place=gurgl]');pg.wait_for_timeout(1800)
    assert place(pg)==['gurgl','Gurgl ski map','Search Gurgl'],place(pg);pg.screenshot(path=str(SHOTS/'gurgl.png'))
    assert pg.evaluate("[store.get('home'),store.get('marks'),store.get('level')]")==[None,None,2]      # home and marks belong to a resort, the level to the user
    assert '18 of 26' in pg.inner_text('#live'),pg.inner_text('#live')
    assert 'gurgl.com' in pg.evaluate("RESORT.site") and pg.evaluate("[STOPS.length,PASS_PLACES.length,$('fHide').querySelectorAll('[data-h=see],[data-h=pass]').length]")==[0,5,1]
    # No text about Sölden, except where both areas are named
    words=pg.evaluate("(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=[];for(let n;n=w.nextNode();)if(/S.lden|007|BIG3|must-see|Giggijoch|glacier|E64/i.test(n.data)&&!n.parentElement.closest('script,.resorts,[hidden]'))o.push(n.data.trim());return o})()")
    print(words);assert all('each with its own map' in w or 'There is no must-see tour' in w or 'glacier melt' in w for w in words),words
    # Run 24 goes on over a piece of 22b, which is closed in this feed
    assert pg.evaluate("[lines.filter(l=>l.key==='R24b').length,lines.filter(l=>l.key==='R24b'&&l.cut).length,closed.has('R22bb')]")==[4,0,True]
    # Ski passes: the lowest prices are named as such
    pg.clock.set_fixed_time('2026-12-26T10:00:00+01:00');pg.click('#openSearch');pg.fill('#q','skipass');pg.wait_for_timeout(200);assert pg.inner_text('#results').count('Ski passes,')==5;pg.click('#results button:has-text("Festkoglbahn")');pg.wait_for_timeout(900);t=pg.inner_text('#cardBody')
    rows=[' '.join(r.split()) for r in pg.locator('#card tr').all_inner_texts()];print(rows)
    assert '08:30 to 16:00' in t and 'bought online' in t and 'Peak season, until 6 January' in t and 'lowest prices' in t and 'gurgl.com' in t,t
    assert rows[1]=='Obergurgl-Hochgurgl only, lowest prices' and rows.index('Every ski area in the Ötztal')==rows.index('2 days 147.00 117.50 82.00')+1 and '1 day 75.50 60.50 42.50' in rows and '3 days 251.50 201.00 138.50' in rows,rows
    assert '1,227.00' in t and 'Snow Card Tirol' in t and 'until 15 May' in t,t
    pg.evaluate('cardSheet.show(-1)');pg.wait_for_timeout(500);pg.screenshot(path=str(SHOTS/'gurgl-pass.png'));pg.evaluate("document.querySelector('#cardBody a[href*=snowcard]').scrollIntoView({block:'end'})");pg.wait_for_timeout(300);pg.screenshot(path=str(SHOTS/'gurgl-snowcard.png'));pg.evaluate("select(null)")
    assert pg.evaluate("pois.filter(p=>p.pass).every(p=>!!findRoute(graph,endpoint(p.key,'from'),endpoint([...guide.values()].find(g=>g.name==='Top Wurmkoglbahn II').key,'to'),{level:2}))")
    pg.evaluate("(([x,y])=>flyTo({x,y,z:13.2},0))(project(46.884,11.088))");pg.wait_for_timeout(700);pg.screenshot(path=str(SHOTS/'gurgl-border.png'))
    # A run, a lift, a route
    pg.click('#openSearch');pg.fill('#q','37');pg.click('#results button >> nth=0');pg.wait_for_timeout(1200);assert 'Run 37' in pg.inner_text('#card');pg.screenshot(path=str(SHOTS/'gurgl-run.png'));pg.evaluate("select(null)")
    pg.evaluate("plan.from=endpoint([...guide.values()].find(g=>g.name==='Festkoglbahn').key,'from');plan.to=endpoint([...guide.values()].find(g=>g.name==='Top Wurmkoglbahn II').key,'to');openRoute()");pg.wait_for_timeout(1500);t=pg.inner_text('#route');print(t[:300].replace('\n',' / '));assert 'Topexpress' in t and not pg.is_visible('#openTour');pg.screenshot(path=str(SHOTS/'gurgl-route.png'));pg.evaluate("closeRoute()");pg.wait_for_timeout(400)
    assert not pg.is_visible('#openTour');pg.click('#openRoute');pg.wait_for_timeout(600);assert pg.is_visible('#openHome') and not pg.is_visible('#openTour');pg.screenshot(path=str(SHOTS/'gurgl-plan.png'));pg.evaluate("closeRoute()")
    # Back in About, and Sölden is as it was
    pg.click('#openInfo');pg.wait_for_timeout(500);pg.screenshot(path=str(SHOTS/'resorts-about.png'));pg.click('#info [data-place=soelden]');pg.wait_for_timeout(1500)
    assert place(pg)[0]=='soelden' and pg.evaluate("[store.get('home').name,store.get('marks').keys.X]")==['A',True]
    # Standing in the other area: an offer, not a switch
    pg.click('#gps');pg.wait_for_timeout(900);t=pg.inner_text('#toast');assert 'You are in Gurgl' in t and place(pg)[0]=='soelden',t;pg.screenshot(path=str(SHOTS/'resorts-offer.png'))
    pg.click('#toast');pg.wait_for_timeout(2500);assert place(pg)[0]=='gurgl' and pg.evaluate("!!me?.inside")
    # Found by name from the other area
    pg.click('#openSearch');pg.fill('#q','sölden');pg.click('#results [data-place=soelden]');pg.wait_for_timeout(1200);assert place(pg)[0]=='soelden'
    # Links: a shared position opens the right map, also while the app is open; #gurgl opens Gurgl
    pg.goto(U+'#at=46.88600,11.07000,1798300000');pg.wait_for_timeout(2500);assert place(pg)[0]=='gurgl' and 'Shared position' in pg.inner_text('#toast') and '#' not in pg.url,(place(pg),pg.url)
    pg.evaluate("openResort('soelden')");pg.wait_for_timeout(1200);pg.evaluate("location.hash='#gurgl'");pg.wait_for_timeout(1500);assert place(pg)[0]=='gurgl' and '#' not in pg.url,pg.url
    pg.goto(U+'#at=47.50000,11.07000,1798300000');pg.wait_for_timeout(1500);assert 'outside this map' in pg.inner_text('#toast')
    # Offline both work
    pg.wait_for_timeout(1500);s.shutdown();s.server_close();c.set_offline(True);pg.reload();pg.wait_for_timeout(1000);assert place(pg)[0]=='gurgl' and pg.evaluate("relief.every(r=>r.img.naturalWidth>0)");pg.click('#openInfo');pg.wait_for_timeout(300);assert 'Saved on this phone' in pg.inner_text('#offline');pg.evaluate("openResort('soelden')");pg.wait_for_timeout(1200);assert place(pg)[0]=='soelden' and pg.evaluate("relief.every(r=>r.img.naturalWidth>0)")
    # Ukrainian: every text translated, and the start guide runs through
    s=serve('docs',8371);c,pg=page(b,locale='uk-UA');pg.goto(U+'#gurgl');pg.wait_for_timeout(1500);assert place(pg)[1]=='Лижна карта Gurgl',place(pg)
    for q in ('#openSearch','#openInfo','#openFilter','#live'): pg.click(q);pg.wait_for_timeout(300);assert q!='#openSearch' or 'Карвінг' in pg.inner_text('#results') and 'Carving' not in pg.inner_text('#results');pg.screenshot(path=str(SHOTS/f'gurgl-uk{q[1:]}.png'));pg.evaluate("document.querySelector('dialog[open]').close()")
    pg.clock.set_fixed_time('2026-12-26T10:00:00+01:00');pg.evaluate("select('pass0')");pg.wait_for_timeout(600);pg.evaluate('cardSheet.show(-1)');pg.wait_for_timeout(500);pg.screenshot(path=str(SHOTS/'gurgl-uk-pass.png'));pg.evaluate("select(null)");pg.wait_for_timeout(400)
    pg.evaluate("openSearch('from')");pg.wait_for_timeout(200);pg.screenshot(path=str(SHOTS/'gurgl-uk-from.png'));pg.evaluate("$('search').close();startWalk()");n=0
    while pg.is_visible('#coach') and n<8: pg.wait_for_timeout(1300);n==0 and pg.screenshot(path=str(SHOTS/'gurgl-uk-guide.png'));pg.click('#coachNext');n+=1;pg.wait_for_timeout(200)
    assert n==6,n;m=pg.evaluate("[...missing]");assert not m,m
print('ERR',errs);assert not errs
