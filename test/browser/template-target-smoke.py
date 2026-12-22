"""Verify labels, route preselection, actual fitted PDF preview and output geometry."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from threading import Thread
from io import BytesIO
from tempfile import TemporaryDirectory
from reportlab.pdfgen.canvas import Canvas
from playwright.sync_api import sync_playwright,expect
import os,subprocess,json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
buf=BytesIO();pdf=Canvas(buf,pagesize=(612,360));pdf.setFillColorRGB(1,0,0);pdf.rect(0,0,612,360,fill=1,stroke=0);pdf.showPage();pdf.save()
try:
 with sync_playwright() as p,TemporaryDirectory() as tmp:
  browser=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  c=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,accept_downloads=True)
  q=c.new_page();q.set_default_timeout(30000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(base+'/pagemaker-7-blank-templates/')
  expect(q.locator('.template-card-footer .tpl-dl-icon-btn')).to_have_count(22)
  assert all('Download' in s for s in q.locator('.template-card-footer .tpl-dl-icon-btn').all_text_contents())
  assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  q.goto(base+'/templates/a4-portrait/');q.get_by_role('link',name='Convert a PDF to A4 Portrait').click()
  target=q.locator('#pdf-target-preset');expect(target).to_have_value('a4-portrait')
  q.locator('#pdf-input').set_input_files({'name':'sample-landscape.pdf','mimeType':'application/pdf','buffer':buf.getvalue()})
  expect(q.locator('#status-text')).to_contain_text('Ready:',timeout=60000)
  expect(target).to_be_disabled()
  q.wait_for_function("""()=>{const c=document.querySelector('#preview-canvas'); if(!c.width||!c.height)return false;const p=c.getContext('2d').getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;return p[0]>200&&p[1]<30&&p[2]<30}""",timeout=30000)
  assert q.locator('#preview-canvas').evaluate("""c=>{const p=c.getContext('2d').getImageData(c.width/2,2,1,1).data;return p[0]>245&&p[1]>245&&p[2]>245}"""),"landscape is letterboxed rather than stretched"
  q.locator('#convert-btn').click()
  q.wait_for_function("()=>document.querySelector('#results-list a[download]')!==null",timeout=90000)
  with q.expect_download() as dl:q.locator('#results-list a[download]').first.click()
  dest=Path(tmp)/'actual.pmd';dl.value.save_as(dest)
  info=json.loads(subprocess.check_output(['node',str(ROOT/'node_modules/pmd-converter/cli/pmd-converter.mjs'),'inspect',str(dest),'--json'],text=True))
  assert info['width']==11906 and info['height']==16838,info
  q.locator('#clear-btn').click();expect(target).to_be_enabled()
  assert not errors,errors
  print(json.dumps({'download_labels':22,'a4_output_twips':[info['width'],info['height']],'letterbox_preview':True,'errors':errors}))
  browser.close()
finally:
 server.shutdown();server.server_close()
