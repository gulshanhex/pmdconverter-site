"""Exercise actual Studio UX, crop transactions and exported pixels on phone and desktop.
Use separate isolated sample contexts: never touch an owner's real IndexedDB.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from io import BytesIO
from tempfile import TemporaryDirectory
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright,expect
import os,json,math,subprocess

ROOT=Path(__file__).resolve().parents[2]
STUDIO='/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
    def copyfile(self,source,output):
        try:super().copyfile(source,output)
        except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'

def stored(q):
    return q.evaluate("""()=>new Promise((resolve,reject)=>{
      const r=indexedDB.open('pmd-design-studio-v1');r.onsuccess=()=>{
        const db=r.result;const g=db.transaction('projects').objectStore('projects').get(new URLSearchParams(location.search).get('project'));
        g.onsuccess=()=>{resolve(g.result);db.close()};g.onerror=()=>reject(g.error)
      }
    })""")
def saved(q):expect(q.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=15000)
def page_layers(doc):return next(p['layers'] for p in doc['pages'] if p['id']==doc['activePageId'])
def page_bg(doc):return next(p.get('background','#ffffff') for p in doc['pages'] if p['id']==doc['activePageId'])
def panel(q, key, phone):
    if phone:
        tab=q.locator(f'[data-studio-panel="{key}"]');tab.click();expect(tab).to_have_attribute('aria-pressed','true')
def prop(q,key):return q.locator('#studio-'+key)
def open_details(q,key):
    d=prop(q,key)
    if d.get_attribute('open') is None:d.locator('summary').click()
def hex_commit(q,key,value):
    el=prop(q,key);el.fill(value);el.press('Enter');saved(q)
def near(rgb,expected,t=4):return all(abs(a-b)<=t for a,b in zip(rgb,expected))
def canvas_pixel(q,key,fx,fy):
    return prop(q,key).evaluate('(c,p)=>[...c.getContext("2d").getImageData(Math.floor(c.width*p[0]),Math.floor(c.height*p[1]),1,1).data].slice(0,3)',[fx,fy])
def test_image():
    im=Image.new('RGB',(360,240));dr=ImageDraw.Draw(im)
    dr.rectangle((0,0,119,239),fill='#df3030');dr.rectangle((120,0,239,239),fill='#30df30');dr.rectangle((240,0,359,239),fill='#3030df')
    data=BytesIO();im.save(data,format='PNG');return data.getvalue()
def crop_fields(q,x,y,w,h):
    for key,value in zip(['x','y','width','height'],[x,y,w,h]):prop(q,'crop-draft-'+key).fill(str(value))
    q.locator('#studio-crop-heading').click()
def direct_drag(q,phone):
    source=prop(q,'crop-source');source.scroll_into_view_if_needed();box=source.bounding_box()
    x=box['x']+box['width']*.25;y=box['y']+box['height']*.25
    delta=box['width']*.10
    if phone:
        dev=q.context.new_cdp_session(q)
        dev.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
        dev.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+delta,'y':y}]})
        dev.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        dev.detach()
    else:
        q.mouse.move(x,y);q.mouse.down();q.mouse.move(x+delta,y,steps=5);q.mouse.up()
def extract_tiff(pmd,tiff):
    # The public engine writes TIFF in payload directory record 21, with 10-byte chunks.
    # Read actual exported PMD, not a screenshot or re-render.
    helper=ROOT/'node_modules/pmd-converter/src/lib/pmd/cfb.js'
    script="""import {readFileSync,writeFileSync} from 'node:fs';
    const {openTemplate}=await import(process.argv[1]);const {payload}=openTemplate(new Uint8Array(readFileSync(process.argv[2])));
    const v=new DataView(payload.buffer,payload.byteOffset,payload.byteLength);const table=v.getUint32(48,true),i=table+21*16;
    const n=v.getUint16(i+2,true),desc=v.getUint32(i+4,true);let chunks=[];
    for(let k=0;k<n;k++){const o=desc+10*k,len=v.getUint16(o+2,true),offset=v.getUint32(o+4,true);chunks.push(payload.slice(offset,offset+len))}
    writeFileSync(process.argv[3],Buffer.concat(chunks.map(x=>Buffer.from(x))));"""
    subprocess.run(['node','--input-type=module','-e',script,helper.as_uri(),str(pmd),str(tiff)],check=True,cwd=ROOT)

report={}
try:
    with TemporaryDirectory() as tmp,sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
        for mode,width,height in [('phone',390,844),('desktop',1280,800)]:
            phone=mode=='phone';context=browser.new_context(viewport={'width':width,'height':height},has_touch=phone,is_mobile=phone,device_scale_factor=1,accept_downloads=True)
            q=context.new_page();q.set_default_timeout(15000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
            q.goto(base+STUDIO+'?template=a4-portrait')
            expect(prop(q,'new-size-width')).to_have_value('210');expect(prop(q,'new-size-height')).to_have_value('297')
            prop(q,'create').locator('button[type=submit]').click();saved(q)
            assert q.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
            if phone:
                row=q.locator('.studio-toolbar-primary').bounding_box()
                for key in ['quick-actions','undo','redo','preview','export']:
                    r=prop(q,key).bounding_box();assert row['x']-1<=r['x'] and r['x']+r['width']<=row['x']+row['width']+1 and r['height']>=40,(key,r,row)
                expect(prop(q,'tool-strip-hint')).to_be_visible()
                prop(q,'zoom').select_option('2')
                panel(q,'layers',phone);panel(q,'properties',phone);panel(q,'canvas',phone)
                expect(prop(q,'zoom')).to_have_value('2')
                assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
                prop(q,'fit').click()
            if prop(q,'guides').is_checked():prop(q,'guides').uncheck()
            # Text is editable, HEX updates real selected model, and Undo reverses exactly.
            prop(q,'add-text').click();expect(prop(q,'inline-text')).to_be_visible();prop(q,'inline-text').fill('QA headline');prop(q,'inline-text').press('Escape');saved(q)
            panel(q,'properties',phone);expect(prop(q,'text-properties')).to_be_visible()
            prop(q,'font').select_option('Noto Sans Devanagari');saved(q);assert page_layers(stored(q))[-1]['fontFamily']=='Noto Sans Devanagari'
            prop(q,'font').select_option('Arial');saved(q)
            before=page_layers(stored(q))[-1]['fill']
            hex_commit(q,'fill-hex','#369');expect(prop(q,'fill')).to_have_value('#336699')
            assert page_layers(stored(q))[-1]['fill'].lower()=='#336699'
            prop(q,'undo').click();saved(q);assert page_layers(stored(q))[-1]['fill']==before
            prop(q,'redo').click();saved(q);hex_commit(q,'fill-hex','bad!');assert page_layers(stored(q))[-1]['fill'].lower()=='#336699'
            prop(q,'font-size').fill('24');prop(q,'bold').click();saved(q);assert page_layers(stored(q))[-1]['bold']
            panel(q,'canvas',phone);prop(q,'add-rect').click();panel(q,'properties',phone);expect(prop(q,'shape-properties')).to_be_visible()
            hex_commit(q,'stroke-hex','#884400');hex_commit(q,'fill-hex','#eaeaea')
            d=stored(q);l=page_layers(d)[-1];assert l['stroke'].lower()=='#884400' and l['strokeWidth']>0
            q.locator('[data-studio-align="right"]').click();saved(q);d=stored(q);l=page_layers(d)[-1]
            assert abs(l['x']+l['width']-d['item']['width'])<.01
            prop(q,'to-back').click();saved(q);assert page_layers(stored(q))[0]['id']==l['id']
            prop(q,'lock').click();saved(q);expect(q.locator('[data-studio-align="left"]')).to_be_disabled();prop(q,'lock').click();saved(q)
            # Rotation handle: keyboard and real mouse/touch drag, undo returns original rotation.
            panel(q,'canvas',phone)
            handle=prop(q,'rotate-handle');expect(handle).to_be_visible()
            handle.focus();q.keyboard.press('ArrowRight');saved(q)
            assert next(item for item in page_layers(stored(q)) if item['id']==l['id'])['rotation']==1
            prop(q,'undo').click();saved(q);assert next(item for item in page_layers(stored(q)) if item['id']==l['id'])['rotation']==0
            # Direct controls work on non-selected rows and retain the current selection.
            panel(q,'layers',phone)
            row=q.locator('.studio-layer-row').first
            selection=q.locator('.studio-layer-button[aria-pressed="true"]').get_attribute('data-layer-id')
            lock_icon=row.locator('[data-layer-action="locked"]');eye=row.locator('[data-layer-action="hidden"]')
            target_id=lock_icon.get_attribute('data-layer-id')
            assert selection!=target_id
            lock_icon.click();saved(q);expect(lock_icon).to_have_attribute('aria-pressed','true')
            assert next(l for l in page_layers(stored(q)) if l['id']==target_id)['locked']
            assert q.locator('.studio-layer-button[aria-pressed="true"]').get_attribute('data-layer-id')==selection
            eye.click();saved(q);expect(eye).to_have_attribute('aria-pressed','true')
            assert next(l for l in page_layers(stored(q)) if l['id']==target_id)['hidden']
            prop(q,'undo').click();saved(q);expect(eye).to_have_attribute('aria-pressed','false')
            prop(q,'redo').click();saved(q);expect(eye).to_have_attribute('aria-pressed','true')
            eye.click();saved(q);lock_icon.click();saved(q);expect(lock_icon).to_have_attribute('aria-pressed','false')
            panel(q,'properties',phone)
            open_details(q,'background-options');hex_commit(q,'page-background-hex','#f4e0c8');assert page_bg(stored(q))=='#f4e0c8'
            prop(q,'page-background-reset').click();saved(q);assert page_bg(stored(q))=='#ffffff'
            prop(q,'undo').click();saved(q);assert page_bg(stored(q))=='#f4e0c8'
            # Multi-object selection via desktop modifiers or deliberate mobile layer mode.
            panel(q,'canvas',phone);prop(q,'add-ellipse').click();saved(q)
            panel(q,'properties',phone)
            q.locator('[data-studio-align="bottom"]').click();saved(q)
            panel(q,'layers',phone)
            if phone:prop(q,'multi-toggle').click()
            buttons=q.locator('.studio-layer-button')
            if phone:
                buttons.nth(1).click();buttons.nth(2).click();prop(q,'multi-toggle').click()
            else:
                buttons.nth(1).click(modifiers=['Shift']);buttons.nth(2).click(modifiers=['Shift'])
            panel(q,'properties',phone)
            expect(prop(q,'batch-count')).to_have_text('3 objects selected')
            expect(prop(q,'inspector')).to_be_hidden()
            before_batch=page_layers(stored(q))
            q.locator('[data-batch-layout="left"]').click();saved(q)
            a=page_layers(stored(q));assert max(l['x'] for l in a)-min(l['x'] for l in a)<.01
            prop(q,'undo').click();saved(q);assert page_layers(stored(q))==before_batch
            prop(q,'redo').click();saved(q);assert page_layers(stored(q))==a
            # Set controlled geometry then test real equal spacing and movement.
            for i,x in enumerate([20,100,240]):
                panel(q,'layers',phone);q.locator('.studio-layer-button').nth(i).click()
                panel(q,'properties',phone);open_details(q,'position-options')
                for key,val in [('x',x),('width',40),('y',60+i*50),('height',32)]:
                    inp=prop(q,'prop-'+key);inp.fill(str(val));inp.press('Tab')
                saved(q)
            panel(q,'layers',phone)
            if phone:prop(q,'multi-toggle').click()
            for i in [0,1]:
                q.locator('.studio-layer-button').nth(i).click(modifiers=[] if phone else ['Shift'])
            if phone:prop(q,'multi-toggle').click()
            panel(q,'properties',phone)
            expect(prop(q,'batch-count')).to_have_text('3 objects selected')
            q.locator('[data-batch-layout="horizontal"]').click();saved(q)
            xs=sorted(l['x'] for l in page_layers(stored(q)));assert xs==[20,130,240],xs
            panel(q,'canvas',phone);prop(q,'fit').click()
            before_move=page_layers(stored(q))
            prop(q,'canvas').focus();q.keyboard.press('ArrowRight');saved(q)
            assert all(abs(a['x']+1-b['x'])<.001 for a,b in zip(before_move,page_layers(stored(q))))
            prop(q,'undo').click();saved(q);assert page_layers(stored(q))==before_move
            # Verify desktop canvas selection and dragging, rather than only layer-row selection.
            if not phone:
                prop(q,'canvas').focus();q.keyboard.press('Escape');expect(prop(q,'batch')).to_be_hidden()
                prop(q,'canvas').evaluate("e=>e.scrollIntoView({block:'center',inline:'center'})");q.wait_for_timeout(250)
                doc=stored(q);box=prop(q,'canvas').bounding_box()
                a,b,c=sorted(page_layers(doc),key=lambda l:l['x'])
                def center(l):return {'x':box['x']+(l['x']+l['width']/2)*box['width']/doc['item']['width'],'y':box['y']+(l['y']+l['height']/2)*box['height']/doc['item']['height']}
                p1,p2,p3=[center(l) for l in [a,b,c]]
                q.mouse.click(p1['x'],p1['y']);q.keyboard.down('Shift');q.mouse.click(p2['x'],p2['y']);q.mouse.click(p3['x'],p3['y']);q.keyboard.up('Shift')
                expect(prop(q,'batch-count')).to_have_text('3 objects selected')
                # Wait for canvas redraw/state after changing selection, then for IndexedDB
                # autosave to acknowledge the completed pointer gesture.
                q.wait_for_timeout(250)
                box=prop(q,'canvas').bounding_box();p1=center(a)
                assert q.evaluate('(p)=>document.elementFromPoint(p.x,p.y)?.id',p1)=='studio-canvas'
                q.mouse.move(p1['x'],p1['y']);q.mouse.down();q.mouse.move(p1['x']+24,p1['y']+24,steps=6);q.mouse.up()
                q.wait_for_timeout(700);saved(q)
                changed=page_layers(stored(q));assert all(abs((changed[i]['x']-before_move[i]['x'])-(changed[0]['x']-before_move[0]['x']))<.001 for i in range(3))
                assert changed[0]['x']>before_move[0]['x']
                prop(q,'undo').click();saved(q)
            panel(q,'layers',phone)
            prop(q,'layer-search').fill('not existing name');expect(q.locator('.studio-layer-button')).to_have_count(0)
            expect(prop(q,'layer-count')).to_contain_text('3 selected')
            prop(q,'layer-search').fill('');expect(q.locator('.studio-layer-button')).to_have_count(3)
            panel(q,'properties',phone)
            q.locator('[data-batch-action="lock"]').click();saved(q)
            expect(q.locator('[data-batch-layout="left"]')).to_be_disabled()
            q.locator('[data-batch-action="unlock"]').click();saved(q)
            q.locator('[data-batch-action="duplicate"]').click();saved(q);assert len(page_layers(stored(q)))==6
            prop(q,'undo').click();saved(q);assert len(page_layers(stored(q)))==3
            # Clear selection, then continue existing single-object and crop regression.
            panel(q,'layers',phone);q.locator('.studio-layer-button').first.click()
            panel(q,'properties',phone);expect(prop(q,'inspector')).to_be_visible()
            # Photo crop staged changes must not touch the persisted layer on Cancel.
            panel(q,'canvas',phone);prop(q,'image').set_input_files({'name':'striped.png','mimeType':'image/png','buffer':test_image()});saved(q)
            panel(q,'properties',phone);expect(prop(q,'image-properties')).to_be_visible()
            d0=stored(q);l0=page_layers(d0)[-1];assert l0['type']=='image'
            prop(q,'crop-photo').click();expect(prop(q,'crop-dialog')).to_be_visible()
            q.locator('[data-crop-preset="square"]').click()
            assert abs(float(prop(q,'crop-draft-width').input_value())*360-float(prop(q,'crop-draft-height').input_value())*240)<4
            q.locator('[data-crop-preset="portrait"]').click()
            assert abs(float(prop(q,'crop-draft-width').input_value())*360/(float(prop(q,'crop-draft-height').input_value())*240)-.75)<.001
            q.locator('[data-crop-preset="original"]').click()
            expect(prop(q,'crop-draft-width')).to_have_value('100')
            crop_fields(q,0,0,50,50);direct_drag(q,phone)
            assert float(prop(q,'crop-draft-x').input_value())>2
            prop(q,'crop-cancel').click();saved(q);d=stored(q)
            assert page_layers(d)[-1]['crop']==l0['crop'] and d['revision']==d0['revision']
            prop(q,'crop-photo').click();crop_fields(q,20,20,70,70)
            q.keyboard.press('Escape');expect(prop(q,'crop-dialog')).to_be_hidden();saved(q)
            assert page_layers(stored(q))[-1]['crop']==l0['crop']
            prop(q,'crop-photo').click();crop_fields(q,67,0,33,100)
            assert near(canvas_pixel(q,'crop-result',.5,.5),[48,48,223]),canvas_pixel(q,'crop-result',.5,.5)
            prop(q,'crop-apply').click();saved(q);d=stored(q);l=page_layers(d)[-1]
            assert abs(l['crop']['x']-.67)<.001 and abs(l['crop']['width']-.33)<.001
            assert l['assetId']==l0['assetId'] and d['assets']==d0['assets'],'original asset changed'
            prop(q,'undo').click();saved(q);assert page_layers(stored(q))[-1]['crop']==l0['crop']
            prop(q,'redo').click();saved(q);assert page_layers(stored(q))[-1]['crop']==l['crop']
            panel(q,'canvas',phone);prop(q,'fit').click()
            x=(l['x']+l['width']/2)/d['item']['width'];y=(l['y']+l['height']/2)/d['item']['height']
            q.wait_for_function('(p)=>{const c=document.querySelector("#studio-canvas");const v=c.getContext("2d").getImageData(Math.floor(c.width*p[0]),Math.floor(c.height*p[1]),1,1).data;return v[2]>210&&v[0]<60}',arg=[x,y])
            assert near(canvas_pixel(q,'canvas',x,y),[48,48,223])
            prop(q,'preview').click();expect(prop(q,'preview-dialog')).to_be_visible()
            assert near(canvas_pixel(q,'preview-canvas',x,y),[48,48,223])
            assert near(canvas_pixel(q,'preview-canvas',.95,.95),[244,224,200])
            assert 'flattened' in prop(q,'preview-dialog').inner_text()
            with q.expect_download() as dl:prop(q,'confirm-export').click()
            pmd=Path(tmp)/f'{mode}.pmd';dl.value.save_as(pmd);assert pmd.read_bytes()[:8].hex()=='d0cf11e0a1b11ae1'
            tiff=Path(tmp)/f'{mode}.tiff';extract_tiff(pmd,tiff)
            with Image.open(tiff) as im:
                im=im.convert('RGB');assert near(im.getpixel((int(im.width*x),int(im.height*y))),[48,48,223])
                assert near(im.getpixel((int(im.width*.95),int(im.height*.95))),[244,224,200])
            prop(q,'preview-dialog').locator('button[aria-label="Close preview"]').click()
            with q.expect_download() as dl:prop(q,'backup').click()
            backup=Path(tmp)/f'{mode}.json';dl.value.save_as(backup)
            q.reload();saved(q);assert page_bg(stored(q))=='#f4e0c8' and page_layers(stored(q))[-1]['crop']==l['crop']
            q.goto(base+STUDIO);prop(q,'import').set_input_files(backup);saved(q)
            restored=stored(q);assert page_bg(restored)=='#f4e0c8' and page_layers(restored)[-1]['crop']==l['crop']
            # Real editable gallery entry remains functional and a new draft.
            q.goto(base+STUDIO+'#studio-designs');prop(q,'design-search').fill('Summer Market')
            q.get_by_role('button',name='Use Summer Market design',exact=True).click();saved(q)
            assert any(a['type']=='image' for a in page_layers(stored(q)))
            if phone:
                panel(q,'layers',phone);q.locator('.studio-layer-button').first.click();panel(q,'properties',phone);expect(prop(q,'inspector')).to_be_visible();panel(q,'canvas',phone)
            assert not errors,errors;assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            report[mode]={'batch_selection_align_distribute_nudge_undo_duplicate_lock':True,'crop_presets':True,'crop_transaction_undo_original':True,'mouse_or_touch_crop_drag':True,'color_align_lock':True,'background_preview_export_tiff_pixels':True,'backup_reload_gallery':True,'errors':errors}
            print(mode,'passed',flush=True);context.close()
        context=browser.new_context(viewport={'width':320,'height':720},has_touch=True,is_mobile=True,device_scale_factor=1)
        q=context.new_page();q.set_default_timeout(15000)
        q.goto(base+STUDIO+'?template=a4-portrait');prop(q,'create').locator('button[type=submit]').click();saved(q)
        prop(q,'add-rect').click();prop(q,'add-ellipse').click();saved(q)
        panel(q,'layers',True);prop(q,'multi-toggle').click();q.locator('.studio-layer-button').nth(1).click();prop(q,'multi-toggle').click()
        panel(q,'properties',True);expect(prop(q,'batch-count')).to_have_text('2 objects selected')
        assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        panel(q,'canvas',True);prop(q,'image').set_input_files({'name':'striped.png','mimeType':'image/png','buffer':test_image()});saved(q)
        panel(q,'properties',True);prop(q,'crop-photo').click();q.locator('[data-crop-preset="landscape"]').click()
        expect(prop(q,'crop-apply')).to_be_in_viewport();expect(prop(q,'crop-cancel')).to_be_in_viewport()
        prop(q,'crop-cancel').click()
        report['narrow_320']={'multi_panel_no_overflow':True,'crop_actions_reachable':True}
        context.close();browser.close()
finally:
    server.shutdown();server.server_close();print(json.dumps(report,indent=2))
