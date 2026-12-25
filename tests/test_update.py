"""An update that arrives half old, half new must not be saved. The working copy stays, and the full update follows later."""
import shutil,subprocess,tempfile
from pathlib import Path
from common import serve, launch
from playwright.sync_api import sync_playwright
R=Path(__file__).resolve().parent.parent;T=Path(tempfile.mkdtemp());shutil.copytree(R/'docs',T/'docs');(T/'scripts').mkdir();shutil.copy(R/'scripts/stamp-sw.mjs',T/'scripts')
s=serve(str(T/'docs'),8354);app=T/'docs/app.js';html=T/'docs/index.html';old=app.read_text()
with sync_playwright() as p:
  br=launch(p);c=br.new_context();pg=c.new_page();go=lambda:(pg.goto('http://127.0.0.1:8354/'),pg.wait_for_timeout(1500));V="caches.keys().then(k=>k.join())";seen=lambda:pg.evaluate("[document.title,window.newApp||'old']")
  go();go();first=pg.evaluate(V);t0=pg.title();print('first',first,seen())
  html.write_text(html.read_text().replace('<title>','<title>New '));app.write_text(old+'\nwindow.newApp="new";\n');subprocess.run(['node',str(T/'scripts/stamp-sw.mjs')],check=True,stdout=subprocess.DEVNULL);new=app.read_text()
  app.write_text(old);go();go();print('half',pg.evaluate(V),seen());assert seen()==[t0,'old'];c.set_offline(True);go();assert seen()==[t0,'old'];c.set_offline(False)
  app.write_text(new);go();go();go();print('full',pg.evaluate(V),seen());assert seen()==['New '+t0,'new'] and pg.evaluate(V).split(',')!=[first]
print('ERR []')
