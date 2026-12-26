"""The card of every run and lift in both areas and both languages: its name, no broken values, a route to it, and it is marked on the map."""
from common import serve, launch, ROOT
from playwright.sync_api import sync_playwright
s=serve('docs',8372);errs=[]
CHECK="""()=>{const bad=[];let n=0;select(null);for(const o of guide.values()){if(!o.label&&!o.name)continue;n++;select(o.key);const t=$('card').innerText,who=(o.label||o.name)+(o.kind||'');
  if(!$('cardHead').innerText.includes(o.lift?(o.name||o.label):o.label))bad.push(who+': name');if(/undefined|NaN|null|Infinity|\\[object/.test(t))bad.push(who+': '+t.match(/.{0,20}(undefined|NaN|null|Infinity|\\[object).{0,20}/)[0]);
  if(selected!==o.key||!lines.some(l=>l.key===o.key))bad.push(who+': not on the map');if(t.length<60)bad.push(who+': empty card');
  if(!(o.lift&&small(o.row))&&!endpoint(o.key,'to'))bad.push(who+': no route end')}select(null);return{n,bad,missing:typeof missing==='undefined'?[]:[...missing]}}"""
with sync_playwright() as p:
    b=launch(p)
    for area,feed in (('soelden','feed.json'),('gurgl','feed-gurgl.json'),('stubai','feed-stubai.json'),('pitztal','feed-pitztal.json'),('hochoetz','feed-hochoetz.json'),('kuehtai','feed-kuehtai.json')):
        for lang in ('en-GB','uk-UA'):
            c=b.new_context(viewport={'width':390,'height':844},locale=lang,service_workers='block');pg=c.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.route('**/winter.intermaps.com/**',lambda r:r.fulfill(body=(ROOT/'tests'/feed).read_text(),content_type='application/json',headers={'access-control-allow-origin':'*'}))
            pg.goto('http://127.0.0.1:8372/#'+area);pg.wait_for_function('live');assert pg.evaluate('PLACE')==area
            r=pg.evaluate(CHECK);print(area,lang,r['n'],'cards',r['bad'],r['missing']);assert r['n']>30 and not r['bad'] and not r['missing'],r;c.close()
print('ERR',errs);assert not errs
