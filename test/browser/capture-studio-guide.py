"""Capture real Studio screens and add numbered arrows to observed controls.

Run after npm run build. A separate disposable browser context is used for each
device; no real user draft is touched. Every numbered callout is tied to a real
visible element, then recorded in a manifest used by the documentation check.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright, expect
import os, math, json

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'public'/'media'/'docs'; OUT.mkdir(exist_ok=True)
MANIFEST=ROOT/'test/browser/studio-guide-markers.json'
STUDIO='/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
device_filter=os.environ.get("PMD_GUIDE_DEVICE")
M=json.loads(MANIFEST.read_text()) if device_filter and MANIFEST.exists() else {}

class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def copyfile(self,source,output):
        try:super().copyfile(source,output)
        except (BrokenPipeError,ConnectionResetError):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'

def focus(q, selector, top=78):
    q.locator(selector).first.evaluate("(e,t)=>{scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-t));}",top)
    q.wait_for_timeout(150)

def panel_focus(q, selector, panel):
    q.locator(selector).first.evaluate("(el,p)=>{const box=document.querySelector(p);box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-16;}",panel)
    q.wait_for_timeout(120)

def visible_box(loc):
    # Clip against real overflow ancestors, not just the viewport; a marker
    # must not point through a clipped panel or horizontally scrolled strip.
    return loc.evaluate("""e=>{const b=e.getBoundingClientRect();let x=Math.max(1,b.left),y=Math.max(1,b.top),r=Math.min(innerWidth-1,b.right),d=Math.min(innerHeight-1,b.bottom);
      for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p),v=p.getBoundingClientRect();
        if(['hidden','auto','scroll','clip'].includes(s.overflowX)){x=Math.max(x,v.left);r=Math.min(r,v.right)}
        if(['hidden','auto','scroll','clip'].includes(s.overflowY)){y=Math.max(y,v.top);d=Math.min(d,v.bottom)}
      }return {x,y,w:r-x,h:d-y,rawW:b.width,rawH:b.height};}""")

def arrow(draw,start,end,color,weight):
    x,y=start;tx,ty=end
    draw.line((x,y,tx,ty),fill='white',width=weight+3)
    draw.line((x,y,tx,ty),fill=color,width=weight)
    a=math.atan2(ty-y,tx-x);size=9+weight
    pts=[(tx,ty),(tx-size*math.cos(a-.52),ty-size*math.sin(a-.52)),(tx-size*math.cos(a+.52),ty-size*math.sin(a+.52))]
    draw.polygon(pts,fill=color)

def annotated(image,boxes,controls=()):
    draw=ImageDraw.Draw(image); W,H=image.size
    rad=13 if W<600 else 17; font=ImageFont.truetype(FONT,15 if W<600 else 18); color='#632BC4'
    used=[]
    def collision(x,y):
        return any(abs(x-u)<2*rad+5 and abs(y-v)<2*rad+5 for u,v in used)
    for n,box in enumerate(boxes,1):
        x,y,w,h=(box[k] for k in ('x','y','w','h'))
        left=x;right=x+w;top=y;bottom=y+h;cx=x+w/2;cy=y+h/2
        candidates=[(left-rad-15,cy,left,cy),(right+rad+15,cy,right,cy),(cx,top-rad-15,cx,top),(cx,bottom+rad+15,cx,bottom),
                    (left-rad-15,top-rad-15,left,top),(right+rad+15,top-rad-15,right,top),(left-rad-15,bottom+rad+15,left,bottom),(right+rad+15,bottom+rad+15,right,bottom)]
        def score(c):
            bx,by,_,_=c
            if bx<rad+3 or by<rad+3 or bx>W-rad-3 or by>H-rad-3 or collision(bx,by):return 1e7
            # Avoid covering any marked control. Prefer the shortest arrow.
            cover=sum(1 for b in boxes if b['x']-rad<bx<b['x']+b['w']+rad and b['y']-rad<by<b['y']+b['h']+rad)
            obscure=sum(1 for b in controls if b['x']-rad<bx<b['x']+b['w']+rad and b['y']-rad<by<b['y']+b['h']+rad)
            return cover*100+obscure*35+math.hypot(bx-c[2],by-c[3])
        bx,by,tx,ty=min(candidates,key=score)
        if score((bx,by,tx,ty))>=1e7:
            # Fall back to the boundary but keep the number visible.
            bx=max(rad+3,min(W-rad-3,bx));by=max(rad+3,min(H-rad-3,by))
            if collision(bx,by):
                bx=max(rad+3,min(W-rad-3,cx));by=max(rad+3,min(H-rad-3,cy-rad-5))
        used.append((bx,by))
        draw.rounded_rectangle((left-1,top-1,right+1,bottom+1),radius=5,outline='white',width=5)
        draw.rounded_rectangle((left-1,top-1,right+1,bottom+1),radius=5,outline=color,width=3)
        arrow(draw,(bx,by),(tx,ty),color,3)
        draw.ellipse((bx-rad-1,by-rad-1,bx+rad+1,by+rad+1),fill='white')
        draw.ellipse((bx-rad,by-rad,bx+rad,by+rad),fill=color,outline='white',width=2)
        draw.text((bx,by),str(n),font=font,fill='white',anchor='mm',stroke_width=0)
    return image

def grab(q,name,markers):
    q.evaluate('document.fonts.ready');q.wait_for_timeout(200)
    boxes=[]
    for selector,label in markers:
        targets=selector if isinstance(selector,tuple) else (selector,)
        parts=[]
        for target in targets:
            loc=q.locator(target).first
            expect(loc).to_be_visible()
            b=visible_box(loc)
            if b['w']<8 or b['h']<8 or b['w']<b['rawW']*.55 or b['h']<b['rawH']*.55:
                raise AssertionError(f'{name}: {selector} clipped: {b}')
            parts.append(b)
        x=min(b['x'] for b in parts);y=min(b['y'] for b in parts)
        boxes.append({'x':x,'y':y,'w':max(b['x']+b['w'] for b in parts)-x,'h':max(b['y']+b['h'] for b in parts)-y})
    im=Image.open(BytesIO(q.screenshot(animations='disabled',caret='hide'))).convert('RGB')
    controls=q.evaluate("()=>[...document.querySelectorAll('button,input,select,textarea,a,summary')].map(e=>{let b=e.getBoundingClientRect();return{x:b.left,y:b.top,w:b.width,h:b.height}}).filter(b=>b.w>6&&b.h>6&&b.x>=0&&b.y>=0&&b.x+b.w<=innerWidth&&b.y+b.h<=innerHeight)")
    annotated(im,boxes,controls).save(OUT/f'studio-guide-{name}.webp',format='WEBP',quality=81,method=6)
    M[name]={'width':im.width,'height':im.height,'steps':[label for _,label in markers]}
    MANIFEST.write_text(json.dumps(M,indent=2,ensure_ascii=False)+'\n')
    print(name,im.size,(OUT/f'studio-guide-{name}.webp').stat().st_size,flush=True)

def saved(q): expect(q.locator('#studio-save-state')).to_have_text('Saved on this device', timeout=15000)
def choose(q,name): q.locator('.studio-layer-button').filter(has_text=name).first.click()
def panel(q,key,phone):
    if phone:
        q.locator(f'[data-studio-panel="{key}"]').click()
        focus(q,'.studio-mobile-panels',68)
def props(q,phone,selector=None):
    panel(q,'properties',phone)
    if not phone:focus(q,'.studio-toolbar',72)
    if selector:panel_focus(q,selector,'#studio-properties-panel')
def menu(q,name,selector,markers):
    target=q.locator(selector).first
    target.scroll_into_view_if_needed();q.wait_for_timeout(300)
    for i in range(3):
        b=target.bounding_box();q.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2,button='right');q.wait_for_timeout(300)
        if q.locator('#studio-quick-menu').is_visible():break
    expect(q.locator('#studio-quick-menu')).to_be_visible()
    grab(q,name,markers)
    q.locator('#studio-quick-menu .studio-quick-close').click()

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.environ.get('PMD_TEST_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
        for kind,width,height in [('phone',390,844),('desktop',1440,900)]:
            if device_filter and kind!=device_filter:continue
            phone=kind=='phone'
            context=browser.new_context(viewport={'width':width,'height':height},is_mobile=phone,has_touch=phone,device_scale_factor=1,accept_downloads=True)
            q=context.new_page();q.set_default_timeout(15000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
            q.goto(base+STUDIO,wait_until='domcontentloaded')
            expect(q.locator('.studio-design-card').first).to_be_visible()
            focus(q,'.studio-welcome')
            grab(q,f'{kind}-start',(
                ('#studio-sheet-picker summary','Choose Blank templates for a preset sheet.'),
                ('#studio-see-sheets','Choose See all to browse the 22 blank sizes.'),
                ('#studio-custom-size','Choose Custom page size for your own dimensions.'),
                ('.studio-welcome .studio-import','Choose Import project backup to restore an editable JSON backup.')))
            q.locator('#studio-custom-size').click()
            focus(q,'#studio-create')
            if not phone:
                grab(q,'desktop-create',(
                    ('#studio-category','Choose publication type.'),
                    ('#studio-new-title','Enter a project title.'),
                    ('#studio-new-size-preset','Choose a preset or custom dimensions.'),
                    ('#studio-new-size-unit','Choose mm, in or pt.'),
                    ('#studio-new-size-width','Enter width and height for the finished page.'),
                    ('#studio-new-size-orientation','Choose the orientation.'),
                    ('#studio-create button[type=submit]','Create from scratch to open the editable draft.')))
            else:
                focus(q,'#studio-new-size-preset',82)
                grab(q,'phone-create',(
                    ('#studio-new-size-preset','Choose a preset or custom dimensions.'),
                    ('#studio-new-size-unit','Choose mm, in or pt.'),
                    ('#studio-new-size-width','Enter width and height for the finished page.'),
                    ('#studio-new-size-orientation','Choose the orientation.'),
                    ('#studio-create button[type=submit]','Tap Create from scratch to open the editable draft.')))
            q.locator('#studio-change-size').click()
            q.locator('#studio-design-purpose').select_option('Editorial')
            if not phone:
                focus(q,'.studio-design-heading')
                grab(q,'editorial',(
                    ('#studio-design-search','Search by publication name.'),
                    ('#studio-design-category','Filter by publication type.'),
                    ('#studio-design-purpose','Choose Editorial to show editorial-purpose designs.'),
                    ('.studio-design-card','Choose a publication family and open the edition you want.')))
            else:
                focus(q,'.studio-design-heading')
                grab(q,'phone-editorial',(
                    ('#studio-design-search','Search by publication name.'),
                    ('#studio-design-category','Filter by publication type.'),
                    ('#studio-design-purpose','Choose Editorial to show editorial-purpose designs.')))
            q.locator('#studio-design-purpose').select_option('all');q.locator('#studio-design-search').fill('Summer Market')
            q.get_by_role('button',name='Use Summer Market design',exact=True).click();saved(q)
            if q.locator('#studio-guides').is_checked():q.locator('#studio-guides').uncheck()
            panel(q,'canvas',phone)
            q.locator('.studio-tool-strip').evaluate('e=>e.scrollLeft=0')
            focus(q,'.studio-toolbar',70 if phone else 85)
            if phone:
                grab(q,'phone-canvas',(
                    ('#studio-quick-actions','Open Quick actions for context-specific commands.'),
                    ('#studio-export','Open PMD export; Preview, Undo and Redo are in the same row.'),
                    ('.studio-tool-strip','Swipe this design-tools strip sideways for more tools.'),
                    ('.studio-mobile-panels','Tap Canvas, Pages & layers or Properties to switch workspace.')))
                q.locator('.studio-tool-strip').evaluate('e=>e.scrollLeft=e.scrollWidth')
                grab(q,'phone-tools',(
                    ('#studio-zoom','Select a zoom percentage.'),
                    ('#studio-fit','Fit page to the workspace.'),
                    ('#studio-guides','Show or hide guides.'),
                    ('.studio-snap','Enable Snap and choose the 1, 5 or 10 pt grid.')))
                q.locator('.studio-tool-strip').evaluate('e=>e.scrollLeft=0')
            else:
                grab(q,'desktop-editor',(
                    ('#studio-quick-actions','Open Quick actions for layer, page and workspace commands.'),
                    ('#studio-undo','Undo the most recent edit; Redo is next to it.'),
                    ('#studio-preview','Review the current page in Preview.'),
                    ('#studio-export','Open Export PMD.'),
                    ('.studio-tool-strip','Insert text, photo or shapes; use Page setup and view controls.'),
                    ('#studio-layer-panel h2','Select a page or layer in the left panel.'),
                    ('#studio-properties-panel h2','Edit the selected object in Properties.'),
                    ('#studio-canvas','Select and move objects on the central canvas.')))
            q.locator('#studio-page-setup').click()
            grab(q,f'{kind}-page-setup',(
                ('#studio-page-size-preset','Choose a standard size or custom dimensions.'),
                ('#studio-page-size-unit','Select units, then enter width and height.'),
                ('#studio-page-size-orientation','Choose portrait or landscape.'),
                ('#studio-scale-artwork','Tick to scale existing artwork proportionally, or leave unticked to keep positions.'),
                ('#studio-page-setup-form button[type=submit]','Apply size to every page and side.')))
            q.locator('#studio-page-setup-cancel').click()
            panel(q,'layers',phone)
            choose(q,'SUMMER MARKET')
            q.locator('#studio-layer-panel').evaluate('e=>e.scrollTop=0')
            if phone:
                grab(q,'phone-layers',(
                    ('#studio-add-page','Add another page using +.'),
                    ('#studio-pages','Choose the page or card side to edit.'),
                    ('#studio-duplicate-page','Duplicate the current page or use Delete this page to remove it.'),
                    ('#studio-multi-toggle','Enter Select multiple mode.'),
                    ('#studio-layer-search','Search the stack by layer name.')))
                panel_focus(q,'.studio-layer-row','#studio-layer-panel')
            else:
                focus(q,'.studio-toolbar',72);panel_focus(q,'.studio-layer-row','#studio-layer-panel')
            grab(q,f'{kind}-layer-icons',(
                ('.studio-layer-button','Select a layer by its name. The stack is top-first.'),
                ('.studio-layer-row [data-layer-action="locked"]','Toggle the padlock to lock or unlock this layer without changing the selection.'),
                ('.studio-layer-row [data-layer-action="hidden"]','Toggle the eye to hide or show the layer. Hidden layers do not export.')))
            # Lock and unlock, hide and show through the real icon controls.
            for action in ('locked','hidden'):
                icon=q.locator(f'.studio-layer-row [data-layer-action="{action}"]').first
                icon.click();expect(icon).to_have_attribute('aria-pressed','true')
                icon.click();expect(icon).to_have_attribute('aria-pressed','false')
            if phone:
                q.locator('.studio-layer-button').filter(has_text='SUMMER MARKET').first.click()
                q.locator('#studio-quick-actions').click()
                grab(q,'phone-quick',(
                    ('[data-action="edit-text"]','Edit the selected text layer; photo selection instead exposes Crop photo.'),
                    ('[data-action="copy-layer"]','Copy or cut this layer; scroll to Paste layer to reuse it on a page in this draft.'),
                    ('[data-action="duplicate"]','Duplicate the selected layer.'),
                    ('[data-action="lock"]','Lock or unlock the selected layer.'),
                    ('[data-action="hide"]','Hide or show the selected layer.')))
                q.locator('#studio-quick-menu [data-action="page-setup"]').evaluate('e=>e.scrollIntoView({block:"start"})')
                grab(q,'phone-quick-page',(
                    ('[data-action="page-setup"]','Open page size and orientation.'),
                    ('[data-action="duplicate-page"]','Duplicate the active page or add a page below.'),
                    ('[data-action="undo"]','Undo or redo changes.'),
                    ('[data-action="fit"]','Fit the page, or scroll to Print preview, Export PMD and Save editable backup.')))
                q.locator('#studio-quick-menu .studio-quick-close').evaluate('e=>e.scrollIntoView({block:"center"})')
                q.locator('#studio-quick-menu .studio-quick-close').click()
            else:
                menu(q,'desktop-right-layer','.studio-layer-button[aria-pressed="true"]',(
                    ('[data-action="edit-text"]','Right-click a text layer name, then choose Edit text.'),
                    ('[data-action="copy-layer"]','Copy or cut this layer for reuse in the same draft.'),
                    ('[data-action="duplicate"]','Duplicate the selected layer.'),
                    ('[data-action="lock"]','Lock or unlock its position and artwork.'),
                    ('[data-action="hide"]','Hide or show it without deleting it.')))
                q.locator('#studio-layer-panel').evaluate('e=>e.scrollTop=0')
                menu(q,'desktop-right-page','.studio-page-button',(
                    ('[data-action="page-setup"]','Right-click a page tab to activate it and open Page size & orientation.'),
                    ('[data-action="duplicate-page"]','Duplicate the active page.'),
                    ('[data-action="add-page"]','Add a page to the draft.'),
                    ('[data-action="preview"]','Preview the active page.')))
                # Right-click a selected canvas layer at its actual rendered centre.
                choose(q,'SUMMER MARKET')
                sel=q.locator('#studio-selection').bounding_box()
                q.mouse.click(sel['x']+sel['width']/2,sel['y']+sel['height']/2,button='right')
                grab(q,'desktop-right-object',(
                    ('[data-action="edit-text"]','Right-click on the canvas object to select it and open its layer actions.'),
                    ('[data-action="duplicate"]','Duplicate the object.'),
                    ('[data-action="to-front"]','Bring to front or Send to back changes stacking order.'),
                    ('[data-action="delete"]','Delete layer removes it; Undo can recover the edit.')))
                q.locator('#studio-quick-menu .studio-quick-close').click()
                # The empty stage outside the page opens the general menu.
                stage=q.locator('#studio-stage').bounding_box()
                q.mouse.click(stage['x']+8,stage['y']+8,button='right')
                grab(q,'desktop-right-canvas',(
                    ('[data-action="add-text"]','Right-click the blank stage and choose Add text.'),
                    ('[data-action="add-photo"], [data-action="image"]','Add a photo from your device.'),
                    ('[data-action="add-rect"]','Insert rectangle, ellipse or line.'),
                    ('[data-action="backup"]','Save an editable backup from the Workspace commands.')))
                q.locator('#studio-quick-menu .studio-quick-close').click()
            panel(q,'layers',phone);choose(q,'SUMMER MARKET');panel(q,'canvas',phone)
            if not phone:focus(q,'.studio-toolbar',72)
            else:focus(q,'.studio-mobile-panels',68)
            q.locator('#studio-selection').evaluate('e=>e.scrollIntoView({block:"center",inline:"nearest"})')
            grab(q,f'{kind}-transform',(
                ('#studio-rotate-handle','Drag the circular handle to rotate the unlocked selected object.'),
                ('#studio-selection > span','Drag the bottom-right handle to resize the frame.')))
            props(q,phone)
            q.locator('#studio-properties-panel').evaluate('e=>e.scrollTop=0')
            grab(q,f'{kind}-properties',(
                ('#studio-text','Type or replace the selected layer’s text.'),
                ('#studio-font','Choose a font family.'),
                ('#studio-font-size','Set the font size in points.')))
            panel_focus(q,'#studio-bold','#studio-properties-panel')
            grab(q,f'{kind}-text-style',(
                ('#studio-bold','Toggle Bold.'),
                ('#studio-italic','Toggle Italic.'),
                ('#studio-text-align','Align the words within their text frame.'),
                ('#studio-typography-options summary','Expand Advanced typography for line spacing and font import.')))
            q.locator('#studio-typography-options summary').click()
            panel_focus(q,'#studio-typography-options','#studio-properties-panel')
            grab(q,f'{kind}-typography',(
                ('#studio-line-height','Set the line spacing multiplier.'),
                ('#studio-font-file','Import your local TTF or OTF font for this draft.')))
            q.locator('#studio-typography-options summary').click()
            panel(q,'layers',phone);choose(q,'Paper colour');props(q,phone,'#studio-color-heading')
            q.locator('#studio-stroke-options summary').click()
            grab(q,f'{kind}-shape',(
                ('#studio-fill-hex','Choose a fill with the color picker or enter its HEX code.'),
                ('#studio-transparent','Enable Transparent fill for an outline-only shape.'),
                ('#studio-stroke-hex','Set the border color, then open Stroke options for width and style.')))
            panel_focus(q,'#studio-stroke-options','#studio-properties-panel')
            grab(q,f'{kind}-stroke',(
                ('#studio-stroke-width','Set border width in points.'),
                ('#studio-stroke-dash','Choose Solid, Dashed or Dotted.'),
                ('#studio-layer-opacity','Adjust the opacity of the entire layer.')))
            q.locator('#studio-stroke-options summary').click()
            q.locator('#studio-position-options summary').click()
            panel_focus(q,'#studio-position-options','#studio-properties-panel')
            grab(q,f'{kind}-position',(
                (('#studio-prop-x','#studio-prop-y'),'Enter X and Y coordinates in points.'),
                (('#studio-prop-width','#studio-prop-height'),'Set exact width and height in points.'),
                ('#studio-prop-rotation','Enter a rotation angle in degrees.'),
                ('#studio-prop-opacity','Set numerical layer opacity.')))
            q.locator('#studio-position-options summary').click()
            panel_focus(q,'#studio-arrange-heading','#studio-properties-panel')
            grab(q,f'{kind}-arrange',(
                ('#studio-layer-name','Rename the selected layer.'),
                ('#studio-lock','Lock or unlock the selected layer.'),
                ('#studio-hide','Hide or show it without deleting it.'),
                ('#studio-duplicate','Duplicate the layer; Delete layer removes it.')))
            panel_focus(q,'#studio-forward','#studio-properties-panel')
            grab(q,f'{kind}-ordering',(
                ('#studio-forward','Bring forward moves one step towards the top.'),
                ('#studio-backward','Send backward moves one step towards the bottom.'),
                ('#studio-to-front','Bring to front moves to the very top.'),
                ('#studio-to-back','Send to back moves to the very bottom.')))
            q.locator('#studio-background-options summary').click()
            panel_focus(q,'#studio-background-options','#studio-properties-panel')
            grab(q,f'{kind}-background',(
                ('#studio-page-background-hex','Set the background color of the current page only.'),
                ('#studio-page-background-reset','Reset that page to white.')))
            q.locator('#studio-background-options summary').click()
            panel(q,'layers',phone);choose(q,'Market morning')
            q.locator('#studio-multi-toggle').click();choose(q,'SUMMER MARKET');choose(q,'Fresh sourdough');q.locator('#studio-multi-toggle').click()
            props(q,phone)
            q.locator('#studio-properties-panel').evaluate('e=>e.scrollTop=0')
            expect(q.locator('#studio-batch-count')).to_have_text('3 objects selected')
            grab(q,f'{kind}-multi',(
                ('#studio-batch-count','Check how many objects are selected.'),
                ('[data-batch-layout="left"]','Align selected edges or centers, within the selection bounds.')))
            panel_focus(q,'[data-batch-layout="horizontal"]','#studio-properties-panel')
            grab(q,f'{kind}-multi-spacing',(
                ('[data-batch-layout="horizontal"]','Distribute horizontal gaps; requires at least three unlocked visible objects with room.'),
                ('[data-batch-layout="vertical"]','Distribute vertical gaps without moving the outer objects.')))
            panel_focus(q,'#studio-batch h3:has-text("Arrange selected objects")','#studio-properties-panel')
            grab(q,f'{kind}-multi-arrange',(
                ('[data-batch-action="duplicate"]','Duplicate the selection.'),
                ('[data-batch-action="front"]','Bring selected objects to front or send to back.'),
                ('[data-batch-action="lock"]','Lock or unlock selected objects.'),
                ('[data-batch-action="hide"]','Hide or show selected objects.')))
            panel_focus(q,'[data-batch-action="delete"]','#studio-properties-panel')
            grab(q,f'{kind}-multi-delete',(
                ('[data-batch-action="delete"]','Delete selected objects; Undo can restore them.'),
                ('#studio-batch-clear','Clear the selection to leave batch mode.')))
            q.locator('#studio-batch-clear').click()
            panel(q,'layers',phone);choose(q,'Fresh sourdough');props(q,phone)
            q.locator('#studio-properties-panel').evaluate('e=>e.scrollTop=0')
            grab(q,f'{kind}-photo',(
                ('#studio-crop-photo','Open Crop photo for the selected photo layer.'),
                ('#studio-crop-numbers summary','Expand Advanced crop percentages for direct numeric edits.')))
            q.locator('#studio-crop-photo').click()
            expect(q.locator('#studio-crop-dialog')).to_be_visible();q.locator('[data-crop-preset="square"]').click()
            q.locator('#studio-crop-dialog h2').click()
            grab(q,f'{kind}-crop',(
                ('[data-crop-preset="square"]','Choose a source crop ratio (Original, Square, Portrait, Landscape or Freeform).'),
                ('#studio-crop-source','Move the crop rectangle inside the original image, or resize from its bottom-right handle.'),
                ('#studio-crop-result','Review how the crop fills the existing photo frame.')))
            q.locator('#studio-crop-draft-x').evaluate('e=>e.scrollIntoView({block:"center"})')
            grab(q,f'{kind}-crop-apply',(
                ('#studio-crop-draft-x','Adjust Left, Top, Width and Height as percentages of the original image.'),
                ('#studio-crop-apply','Apply crop to save the change as one undoable edit.'),
                ('#studio-crop-cancel','Cancel without changing the old crop.'),
                ('#studio-crop-reset','Reset to start again from the original image.')))
            q.locator('#studio-crop-cancel').click()
            focus(q,'.studio-projectbar',78)
            grab(q,f'{kind}-backup',(
                ('#studio-save-state','Wait for Saved on this device before leaving.'),
                ('#studio-backup','Download the editable project backup.'),
                ('.studio-editor-import','Restore a project backup as a new editable draft.'),
                ('#studio-home-btn','Return to All drafts to reopen local work.')))
            q.locator('#studio-preview').click()
            expect(q.locator('#studio-preview-dialog')).to_be_visible()
            grab(q,f'{kind}-preview',(
                ('#studio-export-dimensions','Verify the finished physical page dimensions.'),
                ('#studio-preview-canvas','Inspect the rendered current page.'),
                ('#studio-preview-dialog .studio-export-options summary','Expand Export options for the page range and filename.')))
            q.locator('#studio-preview-dialog .studio-export-options summary').click()
            q.locator('#studio-export-range').evaluate('e=>e.scrollIntoView({block:"center"})')
            grab(q,f'{kind}-export',(
                ('#studio-export-range','Enter the page range, or leave blank for all pages.'),
                ('#studio-export-filename','Enter an optional download name.'),
                ('#studio-confirm-export','Download one PMD or a ZIP of multiple PMDs.'),
                ('#studio-preview-backup','Download the editable Studio backup separately.')))
            q.locator('#studio-preview-dialog form button').click()
            assert not errors,errors
            context.close()
        browser.close()
    MANIFEST.write_text(json.dumps(M,indent=2,ensure_ascii=False)+'\n')
finally:
    server.shutdown();server.server_close()
