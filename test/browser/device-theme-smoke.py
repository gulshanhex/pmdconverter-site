from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
from PIL import Image,ImageChops
import os,json,io
ROOT=Path(__file__).resolve().parents[2];OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/device-theme')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
report={}
try:
 with sync_playwright() as p:
  for engine,device in [('chromium','Pixel 7'),('chromium','Galaxy S III'),('webkit','iPhone 13'),('webkit','iPad Mini')]:
   options={'headless':True}
   if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):options['executable_path']=binary
   browser=getattr(p,engine).launch(**options);settings=dict(p.devices[device]);settings['color_scheme']='dark';context=browser.new_context(**settings);q=context.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   for route in ['/','/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/','/word-doc-and-docx-to-pagemaker-7-pmd-converter/','/pagemaker-7-blank-templates/','/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/']:
    q.goto(base+route);q.evaluate('document.fonts.ready');expect(q.locator('html')).to_have_attribute('data-theme','light');assert q.evaluate('getComputedStyle(document.body).backgroundColor')=='rgb(255, 255, 255)'
    q.locator('#theme-toggle').tap();expect(q.locator('html')).to_have_attribute('data-theme','dark');q.reload();expect(q.locator('html')).to_have_attribute('data-theme','dark');assert q.locator('meta[name="theme-color"]').get_attribute('content')=='#0c1117'
    q.locator('#theme-toggle').tap();q.reload();expect(q.locator('html')).to_have_attribute('data-theme','light');assert q.locator('meta[name="theme-color"]').get_attribute('content')=='#ffffff';assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    name=route.strip('/').replace('/','--') or 'home';q.screenshot(path=str(OUT/f'{engine}-{device.replace(" ","-")}-{name}.png'),full_page=True)
   q.locator('#menu-toggle').tap();nav=q.locator('#mobile-nav').bounding_box();assert abs(nav['width']-q.viewport_size['width']*.75)<2,nav;q.locator('#menu-toggle').tap();assert errors==[],errors;report[device]={'theme_reload_navigation':True,'menu_75_percent':True,'page_errors':errors};browser.close()
  # Real Chromium auto-dark override, not only an emulated OS preference.
  opts={'headless':True}
  if binary:=os.environ.get('PMD_TEST_CHROMIUM'):opts['executable_path']=binary
  b=p.chromium.launch(**opts);c=b.new_context(viewport={'width':390,'height':844});q=c.new_page();q.goto(base+'/about/',wait_until='networkidle');q.evaluate('document.fonts.ready');q.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important}')
  before=Image.open(io.BytesIO(q.screenshot())).convert('RGB');session=c.new_cdp_session(q);session.send('Emulation.setAutoDarkModeOverride',{'enabled':True});q.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');after=Image.open(io.BytesIO(q.screenshot())).convert('RGB');delta=ImageChops.difference(before,after);assert delta.getbbox() is None,'Automatic darkening changed light-theme pixels';report['chromium_auto_dark_override']={'light_pixels_identical':True};b.close()
finally:
 server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
