from common import SHOTS, serve, launch
from playwright.sync_api import sync_playwright
s=serve('build/artifact',8921);e=[]
with sync_playwright() as p:
  pg=launch(p).new_context(viewport=dict(width=390,height=800),has_touch=True,is_mobile=True).new_page();pg.on('pageerror',lambda x:e.append(str(x)));pg.goto('http://127.0.0.1:8921/');pg.wait_for_timeout(500)
  R="plan.route&&plan.route.steps.map(s=>s.walk?'walk':s.row.label).join('>')"
  pg.evaluate("plan.from=endpoint(lines.find(l=>l.label==='C30').key,'from');plan.to=endpoint('R11r','to');openRoute()");pg.wait_for_timeout(900);print('before',pg.evaluate(R))
  pg.evaluate("select(lines.find(l=>l.label==='C34').key)");pg.wait_for_timeout(600);pg.tap('[data-act=closed]');pg.wait_for_timeout(600);print('C34 closed',pg.evaluate(R));pg.tap('[data-act=closed]');pg.wait_for_timeout(400);print('reopened',pg.evaluate(R));H='sheets.map(s=>s.height>0)';print('open panels with card',pg.evaluate(H));pg.tap('#card .close');pg.wait_for_timeout(600);print('after closing card',pg.evaluate(H));pg.tap('#route .close');pg.wait_for_timeout(600);print('after ending route',pg.evaluate(H),pg.is_visible('#openRoute'),e)
assert not e
