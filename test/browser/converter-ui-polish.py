"""Verify shared converter identity, real artwork, native browse/preview, both themes."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os,json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
Thread(target=server.serve_forever,daemon=True).start()
base=os.environ.get('PMD_TEST_BASE',f'http://127.0.0.1:{server.server_port}').rstrip('/')
routes=[
 ('/pdf-to-pagemaker-7-pmd-converter/','pdf'),('/word-doc-and-docx-to-pagemaker-7-pmd-converter/','word'),('/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/','image'),
 *[(f'/{kind}-to-{suffix}/',f'reverse-{part}{output}') for kind,part in [('pmd',''),('pm6','pm6-'),('p65','p65-')] for output,suffix in [('pdf','pdf-converter'),('word','word-doc-docx-converter'),('image','image-jpg-png-svg-converter')]]
]
cases=0
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM','/tmp/chromium'),args=['--no-sandbox'])
  for theme in ['light','dark']:
   ctx=browser.new_context()
   ctx.add_init_script(f'localStorage.setItem("pdf-pmd-theme","{theme}")')
   ctx.route('https://www.googletagmanager.com/**',lambda route:route.abort())
   q=ctx.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   for w in [320,390,768,1440]:
    q.set_viewport_size({'width':w,'height':900})
    for route,art in routes:
     q.goto(base+route)
     expect(q.locator('html')).to_have_attribute('data-theme',theme)
     hero=q.locator('.tool-hero');expect(hero).to_have_attribute('data-hero-art',art)
     expect(hero.locator(f'.hero-eyebrow [data-tool-icon="{art}"]')).to_be_visible()
     assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(route,w,theme)
     assert q.evaluate('''()=>{const hero=document.querySelector('.tool-hero');const copy=hero.querySelector('.hero-copy h1').getBoundingClientRect();const drop=hero.querySelector('.dropzone').getBoundingClientRect();return copy.left>=10&&drop.left>=10&&drop.right<=innerWidth-10}'''),(route,w,theme)
     assert q.evaluate('''async()=>{const css=getComputedStyle(document.querySelector('.tool-hero'),'::before').backgroundImage;const url=css.match(/url\\("?(.*?)"?\\)/)?.[1];if(!url)return false;const img=new Image();img.src=url;await img.decode();return img.naturalWidth>100}'''),(route,w,theme)
     cases+=1
    q.goto(base+'/');expect(q.locator('.toolkit-card')).to_have_count(15)
    assert q.evaluate('''async()=>{let cards=[...document.querySelectorAll('.toolkit-card')];return (await Promise.all(cards.map(async c=>{const css=getComputedStyle(c.querySelector('.toolkit-image')).backgroundImage;const url=css.match(/url\\("?(.*?)"?\\)/)?.[1];const img=new Image();img.src=url;await img.decode();return img.naturalWidth>100&&c.querySelector('[data-tool-icon]').dataset.toolIcon===c.dataset.tool}))).every(Boolean)}''')
    if w>=1024:
     q.locator('#tools-menu-btn').click()
     expect(q.locator('#tools-dropdown-menu [data-tool-icon]')).to_have_count(15)
     assert q.evaluate('''()=>[...document.querySelectorAll('.toolkit-card')].every(c=>[...document.querySelectorAll('#tools-dropdown-menu [data-tool-icon]')].some(i=>i.dataset.toolIcon===c.dataset.tool))''')
    else:
     q.locator('#menu-toggle').click()
     expect(q.locator('#mobile-nav [data-tool-icon]')).to_have_count(15)
     assert q.evaluate('''()=>[...document.querySelectorAll('.toolkit-card')].every(c=>[...document.querySelectorAll('#mobile-nav [data-tool-icon]')].some(i=>i.dataset.toolIcon===c.dataset.tool))''')
   q.set_viewport_size({'width':390,'height':844});q.goto(base+'/pmd-to-pdf-converter/')
   q.locator('#reverse-sample').click();expect(q.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
   assert q.evaluate('''()=>{const p=document.querySelector('.reverse-workbench .workbench-preview').getBoundingClientRect();const c=document.querySelector('.reverse-workbench .workbench-controls').getBoundingClientRect();return p.top<c.top&&p.left>=10&&p.right<=innerWidth-10&&c.left>=10&&c.right<=innerWidth-10}''')
   with q.expect_download(timeout=30000) as d:q.locator('#reverse-export').click()
   assert Path(d.value.path()).read_bytes().startswith(b'%PDF')
   q.locator('#reverse-source').set_input_files({'name':'bad.pmd','mimeType':'application/octet-stream','buffer':b'invalid file'})
   expect(q.locator('#reverse-status')).to_contain_text('Previous preview kept',timeout=30000);expect(q.locator('.reverse-workbench')).to_be_visible()
   q.locator('#reverse-reset').click();expect(q.locator('.reverse-workbench')).to_be_hidden()
   assert not errors,errors
   ctx.close()
  browser.close()
 print(json.dumps({'converter_viewports':cases,'home_and_menu_icons':8,'samples_exported':2,'browser_errors':0}))
finally:server.shutdown();server.server_close()
