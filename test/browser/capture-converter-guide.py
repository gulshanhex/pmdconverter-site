"""Capture real sample image converter and Studio Hindi font controls for guides."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from io import BytesIO
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright,expect
import os
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'public/media/docs'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def copyfile(self,source,output):
        try:super().copyfile(source,output)
        except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
def grab(q,name,selector,markers):
    q.locator(selector).evaluate("e=>scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-90))")
    q.wait_for_timeout(400)
    im=Image.open(BytesIO(q.screenshot(animations='disabled'))).convert('RGB');draw=ImageDraw.Draw(im)
    for marker in markers:
        r=q.locator(marker).first.bounding_box()
        if r and r['y']>=70 and r['y']+r['height']<=im.height-4:
            draw.rectangle((r['x']-2,r['y']-2,r['x']+r['width']+2,r['y']+r['height']+2),outline='#7135be',width=3)
    im.save(OUT/(name+'.webp'),quality=88,method=6)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  for phone,w,h in [(True,390,844),(False,1280,900)]:
   q=b.new_page(viewport={'width':w,'height':h},is_mobile=phone,has_touch=phone)
   q.goto(base+'/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/')
   q.locator('[data-try-sample]').click();expect(q.locator('#img-status-text')).to_contain_text('Ready:',timeout=60000)
   q.locator('#img-page-preset').select_option('a4-portrait')
   grab(q,'image-guide-'+('phone' if phone else 'desktop'),'#img-page-preset' if phone else '#img-workbench',['#img-page-preset','#img-placement-mode'])
   q.close()
  q=b.new_page(viewport={'width':1280,'height':900})
  q.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?template=a4-portrait')
  q.locator('#studio-create button[type=submit]').click();q.locator('#studio-add-text').click()
  q.locator('#studio-inline-text').fill('नमस्ते भारत');q.locator('#studio-inline-text').press('Escape')
  q.locator('#studio-font').select_option('Noto Sans Devanagari')
  q.locator('#studio-font-size').fill('36');q.locator('#studio-font-size').press('Tab')
  if q.locator('#studio-guides').is_checked():q.locator('#studio-guides').uncheck()
  expect(q.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=15000)
  q.evaluate("document.fonts.ready")
  grab(q,'studio-guide-hindi-font','.studio-toolbar',['#studio-font'])
  q.close();b.close()
finally:
 server.shutdown();server.server_close()
