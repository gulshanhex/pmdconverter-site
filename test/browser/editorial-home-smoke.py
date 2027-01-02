"""Verify sixth homepage card, exact Editorial gallery route and current real captures."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright, expect
import os,json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def copyfile(self,source,output):
        try: super().copyfile(source,output)
        except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}';cases=0
STUDIO='/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  q=b.new_page(viewport={'width':1280,'height':900});errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  for w in [320,390,768,1024,1440]:
   for theme in ['light','dark']:
    q.set_viewport_size({'width':w,'height':900});q.goto(base+'/');q.evaluate("(t)=>document.documentElement.dataset.theme=t",theme)
    expect(q.locator('.toolkit-card')).to_have_count(15)
    assert q.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth+1 && [...document.querySelectorAll('.toolkit-card')].every(c=>{const b=c.getBoundingClientRect(),s=c.querySelector('.toolkit-action').getBoundingClientRect();return s.left>=b.left&&s.right<=b.right&&s.bottom<=b.bottom})"""),(w,theme)
    art=q.locator('[data-tool=editorial] .toolkit-image').evaluate("e=>getComputedStyle(e).backgroundImage")
    assert ('editorial-dark.webp' if theme=='dark' else 'editorial.webp') in art
    cases+=1
  if os.environ.get('PMD_CAPTURE_EDITORIAL_HOME')=='1':
   for name,w,h,theme in [('site-home-editorial',1440,900,'light'),('site-home-editorial-phone',390,844,'dark')]:
    q.set_viewport_size({'width':w,'height':h});q.goto(base+'/');q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
    if w<500:q.locator('[data-tool=editorial]').scroll_into_view_if_needed()
    q.wait_for_timeout(300)
    im=Image.open(BytesIO(q.screenshot(animations='disabled'))).convert('RGB')
    im.save(ROOT/'public/media/docs'/f'{name}.webp',quality=88,method=6)
  q.set_viewport_size({'width':1280,'height':900});q.goto(base+'/');q.locator('[data-tool=editorial]').click()
  q.wait_for_url('**/editorial-templates/')
  q.locator('a[href$="#purpose-Editorial"]').click()
  q.wait_for_url('**/#purpose-Editorial')
  expect(q.locator('#studio-design-purpose')).to_have_value('Editorial')
  expect(q.locator('.studio-design-card').first).to_be_visible()
  details=q.locator('.studio-design-card p').all_text_contents();assert details and all('Editorial' in x for x in details),details
  count=len(details)
  q.locator('.studio-design-card button').first.click();expect(q.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=30000)
  q.go_back();expect(q.locator('#studio-design-purpose')).to_have_value('Editorial')
  expect(q.locator('.studio-design-card')).to_have_count(count)
  q.goto(base+STUDIO+'#purpose-invalid');expect(q.locator('.studio-design-card').first).to_be_visible();expect(q.locator('#studio-design-purpose')).to_have_value('all')
  assert not errors,errors
  print(json.dumps({'homepage_cases':cases,'editorial_families':count,'direct_filter':True,'new_draft_and_back':True,'errors':errors}))
  b.close()
finally:server.shutdown();server.server_close()
