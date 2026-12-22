"""Capture real Studio guide illustrations in isolated sample browser contexts.

Run after npm run build. All images are produced by the working browser UI,
with optional rectangles around controls; no user data or mockups are used.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from io import BytesIO
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright,expect
import os

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'public'/'media'/'docs';OUT.mkdir(exist_ok=True)
STUDIO='/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def copyfile(self,source,output):
        try:super().copyfile(source,output)
        except (BrokenPipeError,ConnectionResetError):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'

def focus(q, selector, top=78):
    q.locator(selector).first.evaluate("(e,t)=>{scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-t));}",top)
    q.wait_for_timeout(150)

def grab(q,name,highlights=()):
    q.evaluate('document.fonts.ready');q.wait_for_timeout(180)
    boxes=[q.locator(s).first.bounding_box() for s in highlights]
    image=Image.open(BytesIO(q.screenshot(animations='disabled',caret='hide'))).convert('RGB')
    draw=ImageDraw.Draw(image)
    for box in boxes:
        if box and box['y']>=64 and box['x']>=2 and box['x']+box['width']<image.width-2 and box['y']+box['height']<image.height-2:
            x,y,w,h=(box[k] for k in ('x','y','width','height'))
            draw.rounded_rectangle((x-2,y-2,x+w+2,y+h+2),radius=6,outline='#6840BB',width=3)
    image.save(OUT/f'studio-guide-{name}.webp',format='WEBP',quality=88,method=6)
    print(name, image.size, (OUT/f'studio-guide-{name}.webp').stat().st_size,flush=True)

def saved(q):
    expect(q.locator('#studio-save-state')).to_have_text('Saved on this device', timeout=15000)

def choose(q,name):
    # Exact layer name, selected through the visible layer list.
    q.locator('.studio-layer-button').filter(has_text=name).first.click()

def panel(q, key, phone):
    if phone:q.locator(f'[data-studio-panel="{key}"]').click()

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
        for kind,width,height in [('phone',390,844),('desktop',1440,900)]:
            phone=kind=='phone'
            context=browser.new_context(viewport={'width':width,'height':height},is_mobile=phone,has_touch=phone,device_scale_factor=1)
            q=context.new_page();q.set_default_timeout(15000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
            q.goto(base+STUDIO,wait_until='domcontentloaded')
            expect(q.locator('.studio-design-card').first).to_be_visible()
            focus(q,'.studio-welcome')
            grab(q,f'{kind}-start',('#studio-sheet-picker','#studio-custom-size'))
            if not phone:
                q.locator('#studio-design-purpose').select_option('Editorial')
                focus(q,'.studio-design-heading')
                grab(q,'editorial',('#studio-design-purpose',))
                q.locator('#studio-design-purpose').select_option('all')
            q.locator('#studio-design-search').fill('Summer Market')
            q.get_by_role('button',name='Use Summer Market design',exact=True).click()
            saved(q)
            if q.locator('#studio-guides').is_checked():q.locator('#studio-guides').uncheck()
            panel(q,'canvas',phone)
            q.locator('.studio-tool-strip').evaluate('e=>e.scrollLeft=0')
            focus(q,'.studio-toolbar',70 if phone else 85)
            grab(q,f'{kind}-canvas' if phone else f'{kind}-editor',('.studio-toolbar-primary','.studio-mobile-panels') if phone else ('.studio-toolbar-primary',))
            panel(q,'layers',phone)
            choose(q,'SUMMER MARKET')
            if phone:
                q.locator('#studio-layer-panel').evaluate('e=>e.scrollTop=0')
                focus(q,'.studio-mobile-panels',68)
                grab(q,'phone-layers',('[data-studio-panel="layers"]',))
            panel(q,'properties',phone)
            if phone:focus(q,'.studio-mobile-panels',68)
            else:focus(q,'.studio-toolbar',72)
            grab(q,f'{kind}-properties',('#studio-font-size',))
            if not phone:
                choose(q,'Paper colour')
                q.locator('#studio-properties-panel').evaluate('e=>e.scrollTop=0')
                focus(q,'.studio-toolbar',72)
                grab(q,'desktop-shape',('#studio-fill-hex','#studio-stroke-hex'))
            panel(q,'layers',phone);choose(q,'Market morning')
            q.locator('#studio-multi-toggle').click()
            choose(q,'SUMMER MARKET');choose(q,'Fresh sourdough')
            q.locator('#studio-multi-toggle').click()
            panel(q,'properties',phone)
            expect(q.locator('#studio-batch-count')).to_have_text('3 objects selected')
            if phone:focus(q,'.studio-mobile-panels',68)
            else:focus(q,'.studio-toolbar',72)
            grab(q,f'{kind}-multi',('#studio-batch-count','[data-batch-layout="left"]') if phone else ('#studio-batch-count','[data-batch-layout="vertical"]'))
            q.locator('#studio-batch-clear').click()
            panel(q,'layers',phone);choose(q,'Fresh sourdough')
            panel(q,'properties',phone)
            q.locator('#studio-crop-photo').click()
            expect(q.locator('#studio-crop-dialog')).to_be_visible()
            q.locator('[data-crop-preset="square"]').click()
            q.locator('#studio-crop-dialog h2').click()
            grab(q,f'{kind}-crop',('[data-crop-preset="square"]','#studio-crop-apply'))
            q.locator('#studio-crop-cancel').click()
            if not phone:
                q.locator('#studio-preview').click()
                expect(q.locator('#studio-preview-dialog')).to_be_visible()
                grab(q,'desktop-preview',('#studio-export-dimensions',))
            assert not errors,errors
            context.close()
        browser.close()
finally:
    server.shutdown();server.server_close()
