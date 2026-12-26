"""Every ski area added after Gurgl: the first view, texts, menus, start guide, ski passes, a route, the switch, and no text left untranslated or naming another area."""
import re,sys
from common import serve, launch, ROOT, SHOTS
from playwright.sync_api import sync_playwright
AREAS={'stubai':dict(name='Stubai Glacier',route=('3S Eisgrat I','Fernau'),places=2,price='1 day 75.50 49.10 37.80'),
  'pitztal':dict(name='Pitztal Glacier',route=('Rifflseebahn','Mittelbergbahn'),places=2,price='1 day 77.00 65.00 46.00'),
  'hochoetz':dict(name='Hochoetz',route=('Acherkogelbahn','Wetterkreuzbahn'),places=2,price='1 day 66.50 53.00 36.50'),
  'kuehtai':dict(name='Kühtai',route=('KaiserBahn','DreiSeenBahn'),places=4,price='1 day 66.50 53.00 36.50')}
OTHER={'soelden':r'S.lden|007|BIG3|Giggijoch|E64','gurgl':'Gurgl','stubai':'Stubai|Eisgrat|Gamsgarten','pitztal':'Pitztal|Rifflsee|Mandarfen','hochoetz':'Ochsengarten|Acherkogel','kuehtai':'KaiserBahn|DreiSeen'}   # Hochoetz and Kühtai name each other: they share a pass
s=serve('docs',8374);errs=[]
with sync_playwright() as p:
    b=launch(p)
    for k,a in AREAS.items():
        for lang in ('en-GB','uk-UA'):
            c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,locale=lang,service_workers='block');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.route('**/winter.intermaps.com/**',lambda r:r.fulfill(body=(ROOT/f'tests/feed-{k}.json').read_text(),content_type='application/json',headers={'access-control-allow-origin':'*'}));pg.route('**/raw.githubusercontent.com/**',lambda r:r.abort())
            pg.clock.set_fixed_time('2026-12-26T10:00:00+01:00');pg.goto('http://127.0.0.1:8374/#'+k);pg.wait_for_function('live');pg.evaluate("$('welcome').close()");pg.wait_for_timeout(900);shot=lambda n:pg.screenshot(path=str(SHOTS/f'{k}-{lang[:2]}-{n}.png'))
            assert pg.evaluate('PLACE')==k and a['name'] in pg.title() and a['name'] in pg.inner_text('#openSearch');shot('map')
            pg.evaluate("$('credit').style.display='none'")
            for id,n in (('#openSearch','search'),('#openInfo','about'),('#live','status')): pg.click(id);pg.wait_for_timeout(350);shot(n);pg.evaluate("document.querySelector('dialog[open]')?.close()||document.querySelectorAll('.sheet').length")
            text=pg.evaluate("[...document.querySelectorAll('dialog,.sheet')].map(e=>e.textContent).join(' ')");assert not re.search(r'\{\w+\}',text),re.findall(r'.{30}\{\w+\}',text)
            words=pg.evaluate("(()=>{const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),o=[];for(let n;n=w.nextNode();)if(!n.parentElement.closest('script,.resorts,[data-fill],[hidden]'))o.push(n.data.trim());return o.join(' | ')})()")
            for o,rx in OTHER.items(): assert o==k or not re.search(rx,words),(k,o,re.findall('.{40}(?:'+rx+').{20}',words))
            pg.reload();pg.wait_for_function('live');pg.evaluate("$('welcome').close();$('credit').style.display='none'")
            pg.evaluate("select('pass0')");pg.wait_for_timeout(500);pg.evaluate('cardSheet.show(-1)');pg.wait_for_timeout(500);shot('pass');rows=[' '.join(r.split()) for r in pg.locator('#card tr').all_inner_texts()]
            assert pg.evaluate('PASS_PLACES.length')==a['places'] and (lang!='en-GB' or a['price'] in rows),rows;pg.evaluate("select(null)")
            pg.evaluate("([x,y])=>{const f=n=>[...guide.values()].find(g=>g.lift&&(g.label||g.name)===n).key;plan.from=endpoint(f(x),'from');plan.to=endpoint(f(y),'to');openRoute()}",list(a['route']));pg.wait_for_timeout(900);shot('route');assert pg.evaluate('!!plan.route');pg.evaluate("closeRoute()")
            pg.evaluate("startWalk()");n=0
            while pg.is_visible('#coach') and n<8: pg.wait_for_timeout(700);n<2 and shot(f'guide{n}');pg.click('#coachNext');n+=1;pg.wait_for_timeout(150)
            assert n==6,n;m=pg.evaluate('[...missing]');assert not m,m;print(k,lang,'ok');c.close()
print('ERR',errs);assert not errs
