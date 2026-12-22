"""Capture real sample image converter and Studio Hindi font controls for guides."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from threading import Thread
from io import BytesIO
from PIL import Image,ImageDraw,ImageFont
import math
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
    font=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",15 if im.width<500 else 17)
    for number,marker in enumerate(markers,1):
        r=q.locator(marker).first.bounding_box()
        if not r or r['y']<65 or r['y']+r['height']>im.height-4:
            raise AssertionError((name,marker,r))
        x,y,w,h=r['x'],r['y'],r['width'],r['height']
        color='#6d28d9';draw.rounded_rectangle((x-2,y-2,x+w+2,y+h+2),radius=5,outline=color,width=3)
        # Position a high-contrast number just above the right side of the control,
        # then point down at its border; don't cover labels or input values.
        cx=max(14,min(im.width-15,x+w-16));cy=max(14,y-16)
        draw.line((cx,cy+10,cx,y-1),fill=color,width=3)
        draw.polygon([(cx-4,y-6),(cx+4,y-6),(cx,y+1)],fill=color)
        draw.ellipse((cx-11,cy-11,cx+11,cy+11),fill=color,outline='white',width=2)
        draw.text((cx,cy),str(number),font=font,fill='white',anchor='mm')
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
  for kind,route in [('pdf','pdf-to-pagemaker-7-pmd-converter'),('word','word-doc-and-docx-to-pagemaker-7-pmd-converter')]:
   for phone,w,h in [(True,390,844),(False,1280,900)]:
    q=b.new_page(viewport={'width':w,'height':h},is_mobile=phone,has_touch=phone)
    q.goto(base+'/'+route+'/')
    if kind=='pdf':q.locator('#pdf-target-preset').select_option('a4-portrait')
    grab(q,kind+'-guide-'+('phone-picker' if phone else 'desktop-picker'),'[data-try-sample]',['[data-try-sample]']+(['#pdf-target-preset'] if kind=='pdf' else []))
    q.locator('[data-try-sample]').click()
    expect(q.locator('#status-text')).to_contain_text('Ready:',timeout=90000)
    if phone:
     grab(q,kind+'-guide-phone-settings','#placement-mode',['#placement-mode','#dpi-preset','#jpeg-quality'])
    else:
     grab(q,kind+'-guide-desktop-workspace','#workbench',['#page-thumbs','#preview-paper'])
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
