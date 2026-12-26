import functools, http.server, os, shutil, subprocess, sys, threading
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'build/shots'; SHOTS.mkdir(parents=True, exist_ok=True)
if not os.environ.get('SKIP_BUILD'): subprocess.run([sys.executable, str(ROOT / 'scripts/build-artifact.py')], check=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve(folder, port):
    s = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=str(ROOT / folder)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s
def launch(p):
    return p.chromium.launch(channel='chrome' if shutil.which('google-chrome') or sys.platform == 'darwin' else None, args=['--host-resolver-rules=MAP winter.intermaps.com 127.0.0.1:1, MAP static.avalanche.report 127.0.0.1:1, MAP api.open-meteo.com 127.0.0.1:1, MAP raw.githubusercontent.com 127.0.0.1:1'])   # never the real feeds
