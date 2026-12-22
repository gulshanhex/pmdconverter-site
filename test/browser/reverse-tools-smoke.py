"""Real static-site recovery flows; use generated blank (and optional native PM6/P65).
Capture actual screenshots when PMD_CAPTURE_REVERSE=1; never fabricated UI.
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright,expect
import os,json,zipfile
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/browser-results/reverse')))
OUT.mkdir(parents=True,exist_ok=True)
SAMPLE=Path(os.environ.get('PMD_TEST_REVERSE_SAMPLE',str(ROOT/'public/assets/templates/01-blank-a4-portrait.pmd')))
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
routes=['/pmd-to-pdf-converter/','/pmd-to-word-doc-docx-converter/','/pmd-to-image-jpg-png-svg-converter/','/pagemaker-6-pm6-file-converter/','/pagemaker-6-5-p65-file-converter/']
formats=[['pdf'],['docx','rtf'],['png','jpg','jpeg','svg','webp','bmp','tiff','tif']]
signatures={'pdf':b'%PDF','docx':b'PK','rtf':b'{\\rtf','png':b'\x89PNG','jpg':b'\xff\xd8','jpeg':b'\xff\xd8','svg':b'<','webp':b'RIFF','bmp':b'BM','tiff':b'II*\x00','tif':b'II*\x00'}
def capture(q,name,selector,markers):
 if os.environ.get('PMD_CAPTURE_REVERSE')!='1': return
 q.evaluate("scrollTo(0,0)")
 root=q.locator(selector);box=root.bounding_box()
 im=Image.open(BytesIO(q.screenshot(full_page=True,animations='disabled'))).convert('RGB')
 im=im.crop((round(box['x']),round(box['y']),round(box['x']+box['width']),round(box['y']+box['height'])))
 d=ImageDraw.Draw(im)
 for index,locator in enumerate(markers,1):
  point=q.locator(locator).bounding_box()
  tx=round(point['x']-box['x']+point['width']);ty=round(point['y']-box['y']+point['height']*.5)
  x=min(im.width-12,tx+12);y=ty
  if y>=im.height-14:continue
  d.line((x,y,tx,ty),fill='#7432b3',width=2)
  d.ellipse((x-12,y-12,x+12,y+12),fill='#7432b3',outline='white',width=2)
  d.text((x,y),str(index),fill='white',anchor='mm')
 dest=ROOT/'public/media/docs'/name;im.save(dest,quality=80,method=6)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  q=browser.new_page(accept_downloads=True);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  tests=[]
  for width in [320,390,768,1440]:
   for theme in ['light','dark']:
    q.set_viewport_size({'width':width,'height':900});q.goto(base+'/')
    q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
    expect(q.locator('.toolkit-card')).to_have_count(15)
    assert q.locator('.toolkit-card').all()[-6].get_attribute('data-tool')=='reverse-pm6-pdf'
    assert q.locator('.toolkit-card').all()[-1].get_attribute('data-tool')=='reverse-p65-image'
    for route in routes:
     q.goto(base+route);q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
     assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(route,width,theme)
  for route,choices in zip(routes,formats):
   q.set_viewport_size({'width':1440,'height':900});q.goto(base+route)
   q.locator('#reverse-source').set_input_files(SAMPLE)
   expect(q.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
   q.wait_for_function("document.querySelector('#reverse-preview').naturalWidth>0")
   expect(q.locator('#reverse-page')).to_have_text('1 / 1')
   for fmt in choices:
    q.locator('#reverse-format').select_option(fmt)
    with q.expect_download(timeout=60000) as d:q.locator('#reverse-export').click()
    artifact=OUT/d.value.suggested_filename;d.value.save_as(artifact)
    data=artifact.read_bytes();assert data.startswith(signatures[fmt]),(fmt,artifact,data[:100])
    tests.append(fmt)
   if route==routes[0]:
    capture(q,'reverse-desktop-preview.webp','.reverse-workbench',['#reverse-preview','#reverse-page','#reverse-format','#reverse-dpi','#reverse-export'])
    q.set_viewport_size({'width':390,'height':844});q.goto(base+route);q.locator('#reverse-source').set_input_files(SAMPLE)
    expect(q.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
    capture(q,'reverse-phone-preview.webp','.reverse-workbench',['#reverse-preview','#reverse-page','#reverse-format','#reverse-dpi','#reverse-export'])
   q.locator('#reverse-source').set_input_files({'name':'invalid.pmd','mimeType':'application/octet-stream','buffer':b'not a PageMaker publication'})
   expect(q.locator('#reverse-status')).to_contain_text('Unable to recover')
  if os.environ.get('PMD_TEST_NATIVE'):
   for i,fmt in [(0,'pdf'),(1,'docx-text')]:
    q.goto(base+routes[i]);q.locator('#reverse-source').set_input_files(os.environ['PMD_TEST_NATIVE'])
    expect(q.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
    q.locator('#reverse-format').select_option(fmt)
    with q.expect_download(timeout=60000) as d:q.locator('#reverse-export').click()
    artifact=Path(d.value.path())
    if fmt=='pdf':assert artifact.read_bytes().startswith(b'%PDF')
    else:
     with zipfile.ZipFile(artifact) as zipped:assert b'Hello' in zipped.read('word/document.xml')
    tests.append('native-'+fmt)
  for i,env in [(3,'PMD_TEST_PM6'),(4,'PMD_TEST_P65')]:
   if os.environ.get(env):
    q.goto(base+routes[i]);q.locator('#reverse-source').set_input_files(os.environ[env]);expect(q.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
    with q.expect_download(timeout=60000) as d:q.locator('#reverse-export').click()
    assert Path(d.value.path()).read_bytes().startswith(b'%PDF')
    tests.append(env)
  assert not errors,errors
  print(json.dumps({'layout_checks':40,'exports':tests,'errors':errors}))
  browser.close()
finally: server.shutdown();server.server_close()
