"""Language filters are optional; all published links remain crawlable."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  for w in [390,1280]:
   q=b.new_page(viewport={'width':w,'height':844})
   for section in ['tutorials','blog']:
    q.goto(f'http://127.0.0.1:{server.server_port}/{section}/')
    buttons=q.locator('[data-article-language-filter]');expect(buttons.first).to_be_visible()
    count=q.locator('[data-article-language]').count()
    for button in buttons.all():
     lang=button.get_attribute('data-article-language-filter');button.click()
     visible=q.locator('[data-article-language]:visible')
     assert visible.count()==(count if lang=='all' else q.locator(f'[data-article-language="{lang}"]').count())
     if lang!='all': assert all(c.get_attribute('data-article-language')==lang for c in visible.all())
     assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    print(w,section,count,'language filters passed')
   q.close()
  b.close()
finally:
 server.shutdown();server.server_close()
