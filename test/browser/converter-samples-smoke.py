"""Verify sample user journeys through real converter engines and native-format downloads."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  for phone,w,h in [(True,390,844),(False,1280,900)]:
   for kind,route in [('pdf','pdf-to-pagemaker-7-pmd-converter'),('word','word-doc-and-docx-to-pagemaker-7-pmd-converter'),('image','jpg-png-jpeg-image-to-pagemaker-7-pmd-converter')]:
    context=b.new_context(viewport={'width':w,'height':h},is_mobile=phone,has_touch=phone,accept_downloads=True)
    q=context.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.set_default_timeout(60000)
    q.goto(base+'/'+route+'/')
    if kind=='image':
     if q.locator('.preset-block').get_attribute('open') is None:q.locator('.preset-summary').click()
     q.locator('[data-img-preset="compact"]').click()
     expect(q.locator('#img-dpi-preset')).to_have_value('96')
     expect(q.locator('#img-jpeg-quality')).to_have_value('82')
    q.locator('[data-try-sample]').click()
    pref='img-' if kind=='image' else ''
    expect(q.locator('#'+pref+'status-text')).to_contain_text('Ready:',timeout=90000)
    expect(q.locator('[data-try-sample]')).to_be_hidden()
    q.locator('#'+pref+'convert-btn').click()
    q.wait_for_function("(id)=>document.querySelector('#'+id+' a[download]')!==null",arg=pref+'results-list',timeout=120000)
    with q.expect_download() as dl:q.locator('#'+pref+'results-list a[download]').first.click()
    assert Path(dl.value.path()).read_bytes()[:8]==bytes.fromhex('d0cf11e0a1b11ae1')
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    q.locator('[data-convert-another]').click()
    expect(q.locator('[data-try-sample]')).to_be_visible()
    assert not errors,errors
    print(('phone' if phone else 'desktop'),kind,'sample, export, reset passed',flush=True)
    context.close()
  b.close()
finally:
 server.shutdown();server.server_close()
