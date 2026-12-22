"""Capture current browser-local PMD workflow with numbered callouts.
The sample button creates a real image-based PMD and then opens it.
Run after npm run build; no synthetic preview or private input is used.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from io import BytesIO
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright,expect
import os, json, math
ROOT=Path(__file__).resolve().parents[2]
DEST=ROOT/'public/media/docs'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def capture(page,region,name,selectors):
 page.evaluate('window.scrollTo(0,0)')
 page.wait_for_timeout(400)
 root=page.locator(region)
 box=root.bounding_box()
 x,y=round(box['x']),round(box['y'])
 image=Image.open(BytesIO(page.screenshot(full_page=True,animations='disabled'))).convert('RGB').crop((x,y,x+round(box['width']),y+round(box['height'])))
 # Use a small outer annotation margin so callouts do not obscure UI controls.
 pad_x,pad_y=16,28
 canvas=Image.new('RGB',(image.width+2*pad_x,image.height+pad_y+12),'#ffffff')
 canvas.paste(image,(pad_x,pad_y));image=canvas
 draw=ImageDraw.Draw(image)
 for i,selector in enumerate(selectors,1):
  b=page.locator(selector).bounding_box()
  x0=round(b['x']-x)+pad_x;y0=round(b['y']-y)+pad_y
  x1=round(b['x']+b['width']-x)+pad_x;y1=round(b['y']+b['height']-y)+pad_y
  if selector in ('.hero-eyebrow [data-tool-icon]','#reverse-page'):
   tx,ty=(x0+x1)//2,y0;mx,my=tx,ty-20
  elif selector in ('#reverse-sample','#reverse-export'):
   tx,ty=x0,(y0+y1)//2;mx,my=tx-19,ty
  else:
   tx,ty=x1,(y0+y1)//2;mx,my=tx+19,ty
  mx=max(14,min(image.width-14,mx));my=max(14,min(image.height-14,my))
  color='#7636a6';draw.line((mx,my,tx,ty),fill=color,width=3)
  dx,dy=tx-mx,ty-my;length=max(1,math.hypot(dx,dy));dx/=length;dy/=length
  draw.polygon([(tx,ty),(round(tx-8*dx+4*dy),round(ty-8*dy-4*dx)),(round(tx-8*dx-4*dy),round(ty-8*dy+4*dx))],fill=color)
  draw.ellipse((mx-12,my-12,mx+12,my+12),fill=color,outline='white',width=2)
  draw.text((mx,my),str(i),font=font,fill='white',anchor='mm')
 target=DEST/name
 image.save(target,quality=82,method=6)
 if target.stat().st_size>100*1024:
  image.save(target,quality=72,method=6)
 print(json.dumps({'file':name,'width':image.width,'height':image.height,'bytes':target.stat().st_size}),flush=True)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM','/tmp/chromium'),args=['--no-sandbox'])
  for device,w,h in [('desktop',1440,900),('phone',390,844)]:
   page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,accept_downloads=True)
   page.route('https://www.googletagmanager.com/**',lambda r:r.abort())
   page.goto(base+'/pmd-to-pdf-converter/')
   capture(page,'.hero-layout',f'reverse-{device}-browse.webp',['.hero-eyebrow [data-tool-icon]','.reverse-drop .pill-cta','#reverse-sample'])
   page.locator('#reverse-sample').click()
   expect(page.locator('#reverse-status')).to_contain_text('Preview ready',timeout=30000)
   page.wait_for_function("document.querySelector('#reverse-preview').naturalWidth > 0")
   capture(page,'.reverse-workbench',f'reverse-{device}-preview.webp',['#reverse-preview','#reverse-page','#reverse-format','#reverse-dpi','#reverse-export'])
   page.close()
  browser.close()
finally:server.shutdown();server.server_close()
