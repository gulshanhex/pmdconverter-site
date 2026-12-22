"""Shared navigation: active ancestors, one top breadcrumb, theme icon and phone drawer."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json,os,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[2];OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/navigation')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start();base=os.environ.get('PMD_TEST_BASE',f'http://127.0.0.1:{server.server_port}')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
routes=[__import__('urllib.parse',fromlist=['urlparse']).urlparse(e.text).path for e in ET.parse(ROOT/'dist/sitemap.xml').findall('.//s:url/s:loc',ns)]+['/404.html']
assert len(routes)==len(set(routes)) and len(routes)>45,len(routes)
report={'routes':len(routes),'cases':0,'errors':[]}
try:
 with sync_playwright() as p:
  for engine in os.environ.get('PMD_TEST_BROWSERS','chromium,webkit').split(','):
   opts={'headless':True}
   if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):opts['executable_path']=binary
   b=getattr(p,engine).launch(**opts);c=b.new_context();q=c.new_page();q.on('pageerror',lambda e:report['errors'].append(str(e)))
   for width in [320,390,768,1440]:
    q.set_viewport_size({'width':width,'height':844})
    for route in routes:
     q.goto(base+route);crumb=q.locator('nav[aria-label="Breadcrumb"]');expect(crumb).to_have_count(1);assert crumb.locator('[aria-current="page"]').inner_text().strip()
     assert q.locator('main > .page-breadcrumbs').count()==1
     assert crumb.bounding_box()['y']<q.locator('h1').first.bounding_box()['y']
     assert not q.locator('.privacy-pill').count() and not q.locator('#theme-label').count()
     assert not q.locator('#theme-toggle').inner_text().strip()
     for scale in [1,1.2]:
      q.evaluate('(s)=>document.documentElement.style.fontSize=(16*s)+"px"',scale)
      assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(engine,width,route,scale)
     if width<1281:
      q.locator('#menu-toggle').click();expect(q.locator('#mobile-nav')).to_have_attribute('data-open','true')
      if width<=768:q.wait_for_function('Math.abs(document.querySelector("#mobile-nav").getBoundingClientRect().height-(innerHeight-64))<1')
      active=q.locator('#mobile-nav a[aria-current]')
      if route not in ('/', '/404.html','/hi/','/hinglish/'):expect(active).to_have_count(1)
      assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
      if route=='/pagemaker-7-blank-templates/' and width==390:
       q.screenshot(path=str(OUT/f'{engine}-phone-menu.png'),animations='disabled')
       assert q.locator('#mobile-nav').bounding_box()['width']==width*.75
      q.locator('#menu-toggle').click()
     else:
      active=q.locator('#topnav > a[aria-current],#tools-menu-btn[data-active="true"]')
      if route.startswith(('/tutorials/','/blog/','/pagemaker-7-blank-templates/')) or route in ['/pdf-to-pagemaker-7-pmd-converter/','/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/','/word-doc-and-docx-to-pagemaker-7-pmd-converter/','/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/','/faq/','/contribute/','/terms/']:expect(active).to_have_count(1)
     if route=='/pagemaker-7-blank-templates/' and width in [390,1440]:
      q.evaluate('document.documentElement.style.fontSize="16px"');q.screenshot(path=str(OUT/f'{engine}-{width}-templates.png'))
     report['cases']+=1
   # Icon remains accessible, updates theme color and persists after navigation.
   q.goto(base+'/word-doc-and-docx-to-pagemaker-7-pmd-converter/');q.locator('#theme-toggle').click();expect(q.locator('html')).to_have_attribute('data-theme','dark');expect(q.locator('#theme-toggle')).to_have_attribute('aria-label','Switch to light theme');q.goto(base+'/faq/');expect(q.locator('html')).to_have_attribute('data-theme','dark');q.screenshot(path=str(OUT/f'{engine}-dark-nav.png'))
   q.evaluate('scrollTo(0,document.body.scrollHeight)');assert abs(q.locator('.topbar').bounding_box()['y'])<1
   b.close();print(engine,'passed',flush=True)
 assert not report['errors'],report['errors']
finally:
 server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
