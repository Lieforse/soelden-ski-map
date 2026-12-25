"""Must-see tour: plan, choose stops, go stop by stop to the end, area names and film places on the map. Fixed clock, faked status."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
D=Path(__file__).parent;feed=json.loads((D/'feed.json').read_text());shut=json.loads((D/'feed.json').read_text());errs=[]
for o in feed['lifts']+feed['slopes']: o['status']='open'
s=serve('docs',8353)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(1280,720)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=W<900,is_mobile=W<900,service_workers='block',timezone_id='Europe/Vienna')
    now=[feed];c.route('**/winter.intermaps.com/**',lambda r:r.fulfill(json=now[0],headers={'access-control-allow-origin':'*'}))
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.clock.set_fixed_time('2026-12-28T08:30:00+01:00');pg.goto('http://127.0.0.1:8353/');pg.wait_for_function('live');W8=pg.wait_for_timeout;W8(900);txt=pg.inner_text
    pg.screenshot(path=str(SHOTS/f'areas_{W}.png'))
    over=pg.evaluate("(()=>{const ids=['live','credit','openRoute','gps'],r=ids.map(i=>document.getElementById(i).getBoundingClientRect()),o=[];for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(r[i].left<r[j].right&&r[j].left<r[i].right&&r[i].top<r[j].bottom&&r[j].top<r[i].bottom)o.push(ids[i]+' on '+ids[j]);return o})()");assert not over,over
    # film places in search and on a card
    pg.click('#openSearch');pg.fill('#q','bond');W8(200);t=txt('#results');assert all(x in t for x in('007 Elements','ice Q','Glacier road tunnel')),t;pg.click('#results button:has-text("007 Elements")');W8(900);assert '15:30' in txt('#cardBody') and 'Source: soelden.com' in txt('#cardBody');pg.screenshot(path=str(SHOTS/f'bond_{W}.png'));pg.click('#card .close');W8(500)
    # plan
    (pg.click('#openRoute'),W8(500),pg.click('#openTour'));W8(900);t=txt('#tourTitle');print(W,t.replace('\n',' | '));assert '10 stops' in t and '08:30' in t;pg.screenshot(path=str(SHOTS/f'tour_{W}.png'))
    if W<900: pg.evaluate('tourSheet.show(-1)');W8(500)
    assert 'Needs a harder run level: World Cup slope' in txt('#tourBody');pg.screenshot(path=str(SHOTS/f'tour_full_{W}.png'))
    pg.click('#tourLevels [data-l="2"]');W8(200);assert '12 stops' in txt('#tourTitle');pg.click('#tourLevels [data-l="1"]')
    # choose stops: nothing moves when tapped
    pg.click('#tourTabs [data-tab=stops]');W8(200);J="[...document.querySelectorAll('#tourStops button')].map(b=>{const r=b.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round)}).join()+document.querySelector('#tour .body').scrollTop"
    a=pg.evaluate(J);pg.click('[data-id=elements]');W8(200);assert pg.evaluate(J)==a,'moved';assert '9 stops' in txt('#tourTitle');pg.screenshot(path=str(SHOTS/f'tour_stops_{W}.png'));pg.click('[data-id=elements]');pg.click('#tourTabs [data-tab=plan]')
    # another starting point: a lift, then a hotel far from the runs, kept after a reload
    assert 'Starts at Giggijochbahn' in txt('#tourFrom');pg.click('#tourFrom');W8(400);assert 'Tour starts from' in txt('#searchTitle');pg.click('#results [data-lift=A10]');W8(700);assert 'Gaislachkogl' in txt('#tourFrom') and pg.is_visible('#tour') and not pg.is_visible('#route');assert pg.evaluate("(l=>Math.hypot(plan.tour.start.x-l.x,plan.tour.start.y-l.y)<1&&plan.tour.items[0].way.steps[0].row.label==='A10')(lines.find(l=>l.label==='A10').r.pts[0])");print('  from A10:',txt('#tourTitle').replace('\n',' | '))
    pg.click('#tourFrom');W8(400);pg.fill('#q','central');W8(200);pg.click('#results button:has-text("Das Central")');W8(700);assert 'Central' in txt('#tourFrom') and not pg.evaluate('home') and pg.evaluate('plan.tour.items.length>0');kept=txt('#tourFrom')
    pg.reload();pg.wait_for_function('live');W8(500);pg.click('#openRoute');W8(500);pg.click('#openTour');W8(700);assert txt('#tourFrom')==kept;pg.evaluate("tourTime=secs('08:30')");pg.click('#tourFrom');W8(400);pg.click('#results [data-lift=C30]');W8(700);assert '10 stops' in txt('#tourTitle');pg.click('#tourLevels [data-l="1"]')
    # start in the afternoon: fewer stops, home by 16:30
    pg.fill('#tourTime','13:00');pg.dispatch_event('#tourTime','change');W8(200);b=pg.evaluate('plan.tour.back');assert b<=16.5*3600;print('  13:00:',txt('#tourTitle').replace('\n',' | '));pg.fill('#tourTime','08:30');pg.dispatch_event('#tourTime','change');W8(200)
    # go through every leg
    want=pg.evaluate("plan.tour.items.flatMap(i=>[i.stop.id,...(i.stop.covers||[])])");pg.click('#tourGo');W8(900);assert txt('#tourNow').startswith('Stop 1 of 10');pg.screenshot(path=str(SHOTS/f'tour_leg_{W}.png'));n=0;seen=[];assert pg.is_disabled('#tourPrev')
    while pg.evaluate('!!trip') and n<40:
      assert pg.evaluate('!!plan.route'),txt('#tourNow');assert pg.is_visible('#tourNext');k=pg.evaluate("({run:!!plan.to.leg.run,lifts:plan.route.lifts,end:plan.route.offEnd})");assert not(k['run'] and k['lifts']),k;seen=pg.evaluate('trip.done')
      if n==3: pg.reload();pg.wait_for_function('live');W8(600);(pg.click('#openRoute'),W8(500),pg.click('#openTour'));W8(600);assert 'Continue' in txt('#tourGo') and set(seen)==set(pg.evaluate('trip.done'));pg.click('#tourGo');W8(500);assert pg.is_enabled('#tourPrev')
      last=txt('#tourNow').split('\n')[0];note=txt('#tourNow').split('\n')[1]
      if note.startswith('First'): assert 'top of lift' in note or 'start of run 31' in note,note;print('   ',last,'|',note,'|',txt('#toBtn'))
      if n==4: 
        if W<900: print('   ',last)
      S="JSON.stringify([trip.i,trip.done,trip.legs,trip.at,trip.past.length])";was=pg.evaluate(S);box=pg.locator('#tourNext').bounding_box();pg.click('#tourNext');W8(120);n+=1
      if n in (1,2,5) and pg.evaluate('!!trip'):      # back is the same step again, and the stop is not done any more
        after=txt('#tourNow');pg.click('#tourPrev');W8(150);assert pg.evaluate(S)==was and txt('#tourNow').split('\n')[0]==last and pg.is_disabled('#tourPrev')==(n==1);assert pg.locator('#tourNext').bounding_box()==box;pg.click('#tourNext');W8(150);assert txt('#tourNow')==after
        if n==2: pg.screenshot(path=str(SHOTS/f'tour_back_{W}.png'))
    print('   legs',n,'last:',last);assert last.startswith('Stop 10 of 10') and n>=8;assert set(want)-set(seen)<= {want[-1],*want[-2:]} and not pg.evaluate('!!trip');W8(500)
    # today in a storm, tomorrow ignores it, and a home changes where it ends
    now[0]=shut;pg.evaluate('checkStatus()');W8(500);pg.evaluate("tourTime=null");(pg.click('#openRoute'),W8(500),pg.click('#openTour'));W8(700);t=txt('#tourBody');assert 'Cannot be reached' in t and pg.evaluate("plan.tour.items.every(i=>[...i.way.steps,...(i.run?.steps||[])].every(s=>!s.row||!closed.has(s.row.key)))");print('   storm:',txt('#tourTitle').replace('\n',' | '))
    pg.clock.set_fixed_time('2026-12-28T19:00:00+01:00');pg.evaluate('renderTour()');assert 'another day' in txt('#tourBody') and '10 stops' in txt('#tourTitle')
    if W<900: pg.evaluate('tourSheet.show(-1)');W8(500)
    pg.click('#tourHome');W8(400);pg.fill('#q','central');W8(200);pg.click('#results button:has-text("Das Central")');W8(700);assert 'Ends at Das Central' in txt('#tourHome');assert pg.is_visible('#tour') and not pg.is_visible('#route');pg.click('#tour .close');W8(500);assert pg.is_visible('#openRoute')
    c.close()
print('ERR',errs);assert not errs
