"""docs/ -> build/artifact/: the copy for claude.ai artifacts, which block GPS and offline storage."""
import re
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
d=str(ROOT/'docs')+'/';h=open(d+'index.html').read()
# artifact build
import os,shutil
o=str(ROOT/'build/artifact')+'/';os.makedirs(o,exist_ok=True)
m='<meta name="claude:search" content="Interactive ski map of Sölden and Hochsölden in Austria. Pan and zoom over mountain relief with numbered blue, red and black runs, lifts, huts, restaurants, toilets and peaks. Plan the fastest route over runs and lifts by difficulty, filter runs for beginners, carving or steepness, and read measured gradients. A digital piste map or trail map.">'
g=h.replace('<html lang="en">','<html lang="en" data-host="artifact">').replace('</title>','</title>\n'+m,1)
g=re.sub(r'<link rel="(manifest|icon|apple-touch-icon)"[^>]*>\n','',g);g=re.sub(r'<meta name="apple[^>]*>\n','',g)
g=g.replace('<p id="offline">Checking…</p>','<p id="offline">This hosted copy needs a connection and can’t show your position. The GitHub Pages version does both.</p>').replace('  <p id="coords">Turn on your position to see coordinates to read out.</p>\n','')
open(o+'index.html','w').write(g)
for p in [x.parent.name for x in Path(d).glob('*/data.js')]: shutil.copytree(d+p,o+p,dirs_exist_ok=True)
for f in ['app.js','resorts.js','i18n.js','router.js','guide.js','status.js','weather.js','times.js','tour.js','style.css']: shutil.copy(d+f,o+f)
