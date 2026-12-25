"""Resort status in the app. The feed is faked from feed.json, so the real one is never called."""
import json
from pathlib import Path
from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
feed=json.loads((Path(__file__).parent/'feed.json').read_text());up=[True];errs=[]
def answer(r): r.fulfill(json=feed,headers={'access-control-allow-origin':'*'}) if up[0] else r.fulfill(status=200,body='')
def put(num,s): next(o for o in feed['lifts']+feed['slopes'] if o['number']==num)['status']=s
s=serve('docs',8321)
with sync_playwright() as p:
  br=launch(p)
  for W,HH in ((360,640),(390,844)):
    c=br.new_context(viewport=dict(width=W,height=HH),device_scale_factor=2,has_touch=True,is_mobile=True,service_workers='block',timezone_id='Europe/Vienna');c.route('**/winter.intermaps.com/**',answer)
    pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto('http://127.0.0.1:8321/');pg.wait_for_function('live');pg.wait_for_timeout(500)
    K=lambda n:pg.evaluate(f"lines.find(l=>l.label==='{n}').key");shut=lambda n:pg.evaluate(f"closed.has('{K(n)}')")
    ask=lambda:(pg.evaluate('checkStatus()'),pg.wait_for_timeout(100))
    t=pg.inner_text('#live');print(W,t.replace('\n',' | '));assert '8 of 31 lifts open' in t and '20 of 58 runs open' in t
    assert not shut('C30') and shut('C31') and not shut('11') and shut('13')
    clash=pg.evaluate("(()=>{const a=document.getElementById('live').getBoundingClientRect();return ['openRoute','gps','credit'].filter(i=>{const b=document.getElementById(i).getBoundingClientRect();return a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom})})()");assert not clash,clash
    pg.screenshot(path=str(SHOTS/f'status_{W}_map.png'))
    # closed things carry no run or lift colour, and lists show them grey
    ink='''()=>{const d=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,hit={red:[213,32,42],purple:[106,43,176],blue:[0,103,197]},n={red:0,purple:0,blue:0};for(let i=0;i<d.length;i+=4)for(const k in hit)if(Math.abs(d[i]-hit[k][0])+Math.abs(d[i+1]-hit[k][1])+Math.abs(d[i+2]-hit[k][2])<12)n[k]++;return n}'''
    some=pg.evaluate(ink);pg.evaluate("window.keep=[...closed];for(const l of lines)closed.add(l.key);redraw()");pg.wait_for_timeout(500);none=pg.evaluate(ink);pg.evaluate("closed.clear();keep.forEach(k=>closed.add(k));redraw()");pg.wait_for_timeout(300)
    print('   colour pixels now',some,'with all closed',none);assert min(some.values())>200 and max(none.values())<20
    pg.tap('#openSearch');pg.fill('#q','langegg');pg.wait_for_timeout(200);assert pg.locator('#results button.off .badge.off').count()==1;pg.fill('#q','giggijochbahn');pg.wait_for_timeout(200);assert pg.locator('#results .off').count()==0;pg.fill('#q','');pg.wait_for_timeout(200);pg.screenshot(path=str(SHOTS/f'status_{W}_list.png'));pg.tap('#search .close');pg.wait_for_timeout(400)
    v=pg.evaluate("({...view})");pg.evaluate("goTo(46.968,10.985,14.3)");pg.wait_for_timeout(1300);pg.screenshot(path=str(SHOTS/f'status_{W}_near.png'));pg.evaluate("v=>{Object.assign(view,v);redraw()}",v);pg.wait_for_timeout(300)
    # your mark wins over the resort, survives a new check and a reload, and nothing moves when tapped
    J="[...document.querySelectorAll('#card .acts button')].map(b=>{const r=b.getBoundingClientRect();return [r.left,r.top,r.width].map(Math.round)}).join()"
    for n,first in (('C31',True),('C30',False),('7b',False)):
      pg.evaluate(f"select('{K(n)}')");pg.wait_for_timeout(600);assert shut(n)==first;a=pg.evaluate(J);print('  ',n,pg.inner_text('#cardStatus'))
      pg.tap('[data-act=closed]');pg.wait_for_timeout(250);print('  ',n,pg.inner_text('#cardStatus'));assert shut(n)!=first and pg.evaluate(J)==a,(n,'moved')
      if n=='C31': pg.screenshot(path=str(SHOTS/f'status_{W}_card.png'));ask();assert not shut(n);pg.reload();pg.wait_for_function('live');assert not shut(n);pg.evaluate(f"select('{K(n)}')");pg.wait_for_timeout(600)
      pg.tap('[data-act=closed]');pg.wait_for_timeout(250);assert shut(n)==first
    assert pg.evaluate('Object.keys(marks).length')==0
    pg.tap('#card .close');pg.wait_for_timeout(500)
    # routes keep off closed things, and are planned again when one closes
    go="plan.from=endpoint('%s','from');plan.to=endpoint('%s','to');plan.level=3;openRoute()"
    pg.evaluate(go%(K('A10'),K('6')));pg.wait_for_timeout(700)
    R="plan.route&&plan.route.steps.filter(s=>s.row).map(s=>s.row.key)";r=pg.evaluate(R);print('   route',r);assert r and not pg.evaluate('plan.route.steps.some(s=>s.row&&closed.has(s.row.key))');assert 'avoids what the resort listed' in pg.inner_text('#routeBody')
    pg.screenshot(path=str(SHOTS/f'status_{W}_route.png'))
    put('A10','closed');ask();r2=pg.evaluate(R);print('   A10 closed:',r2,'|',pg.inner_text('#toast'));assert r2!=r and K('A10') not in (r2 or []) and ('planned again' if r2 else 'no route avoids') in pg.inner_text('#toast')
    assert 'Closed today' in pg.inner_text('#routeBody') or 'avoids the closed' in pg.inner_text('#routeBody')
    put('A10','open');ask();assert pg.evaluate(R)==r
    # an empty answer, which the real feed does give, keeps the last status. Yesterday's is dropped.
    up[0]=False;ask();assert shut('C31') and '8 of 31' in pg.inner_text('#live');pg.reload();pg.wait_for_timeout(600);assert shut('C31')
    pg.evaluate("store.set('live',{...store.get('live'),day:'2026-1-1'})");pg.reload();pg.wait_for_timeout(600);assert pg.evaluate('closed.size')==0 and 'not loaded' in pg.inner_text('#live')
    up[0]=True;pg.tap('#openInfo');pg.wait_for_timeout(500);assert 'Not loaded today' in pg.inner_text('#liveInfo');c.close()
print('ERR',errs);assert not errs
