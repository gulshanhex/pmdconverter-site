"""Exercise follow-up Studio UX with isolated phone and desktop sample drafts."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import os, json
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
server.daemon_threads=True
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
def saved(q): expect(q.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=15000)
def stored(q):
    return q.evaluate("""()=>new Promise((resolve,reject)=>{const r=indexedDB.open('pmd-design-studio-v1');r.onsuccess=()=>{const db=r.result;const g=db.transaction('projects').objectStore('projects').get(new URLSearchParams(location.search).get('project'));g.onsuccess=()=>{resolve(g.result);db.close()};g.onerror=reject}})""")
def prop(q,k): return q.locator('#studio-'+k)
def panel(q,k,phone):
    if phone: q.locator(f'[data-studio-panel="{k}"]').click()
try:
    with sync_playwright() as p:
        b=p.chromium.launch(headless=True,executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
        for phone,w,h in [(True,390,844),(False,1280,900)]:
            c=b.new_context(viewport={'width':w,'height':h},is_mobile=phone,has_touch=phone,accept_downloads=True)
            q=c.new_page();q.set_default_timeout(15000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
            q.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?template=a4-portrait')
            expect(prop(q,'new-size-width')).to_have_value('210');expect(prop(q,'new-size-height')).to_have_value('297')
            prop(q,'create').locator('button[type=submit]').click();saved(q)
            prop(q,'add-text').click();prop(q,'inline-text').fill('हिन्दी प्रकाशन');prop(q,'inline-text').press('Escape');saved(q)
            panel(q,'properties',phone);prop(q,'font').select_option('Noto Sans Devanagari');saved(q)
            assert q.evaluate("document.fonts.check('400 16px \"Noto Sans Devanagari\"','हिन्दी प्रकाशन')")
            panel(q,'canvas',phone);prop(q,'add-rect').click();saved(q)
            # Actual drag of the rotation handle. Move it away from the sheet edge first.
            panel(q,'properties',phone)
            details=prop(q,'position-options');details.locator('summary').click() if details.get_attribute('open') is None else None
            for k,v in [('x','140'),('y','150')]:
                inp=prop(q,'prop-'+k);inp.fill(v);inp.press('Tab')
            saved(q);panel(q,'canvas',phone)
            handle=prop(q,'rotate-handle');handle.scroll_into_view_if_needed();expect(handle).to_be_visible();q.wait_for_timeout(250)
            r=handle.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
            if phone:
                session=c.new_cdp_session(q)
                for typ,points in [('touchStart',[{'x':x,'y':y}]),('touchMove',[{'x':x+30,'y':y+24}]),('touchEnd',[])]:
                    session.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':points})
                session.detach()
            else:
                q.mouse.move(x,y);q.mouse.down();q.mouse.move(x+40,y+30,steps=8);q.mouse.up()
            q.wait_for_timeout(650);saved(q)
            assert abs(stored(q)['pages'][0]['layers'][-1]['rotation'])>1
            prop(q,'undo').click();saved(q);assert stored(q)['pages'][0]['layers'][-1]['rotation']==0
            panel(q,'layers',phone);prop(q,'add-page').click();saved(q)
            panel(q,'canvas',phone);prop(q,'add-ellipse').click();saved(q)
            prop(q,'export').click();expect(prop(q,'preview-heading')).to_have_text('Export PageMaker 7 PMD')
            canvas=prop(q,'preview-canvas');outer=q.locator('.studio-dialog-canvas')
            a=canvas.bounding_box();d=outer.bounding_box()
            assert a['width']<=d['width'] and a['height']<=d['height'],(a,d)
            assert 0.69<a['width']/a['height']<0.73
            q.locator('.studio-export-options summary').click();prop(q,'export-range').fill('3');prop(q,'confirm-export').click();expect(prop(q,'export-status')).to_contain_text('between 1 and 2')
            prop(q,'export-range').fill('2');prop(q,'export-filename').fill('my-layout')
            with q.expect_download() as dl: prop(q,'confirm-export').click()
            assert dl.value.suggested_filename=='my-layout.pmd'
            assert Path(dl.value.path()).read_bytes()[:8]==bytes.fromhex('d0cf11e0a1b11ae1')
            expect(prop(q,'export-next')).to_be_visible()
            with q.expect_download() as backup: prop(q,'preview-backup').click()
            saved_path=backup.value.path();prop(q,'continue-editing').click()
            old=stored(q)['id'];prop(q,'editor-import').set_input_files({'name':'proof.pmd-studio.json','mimeType':'application/json','buffer':Path(saved_path).read_bytes()})
            q.wait_for_function('old=>new URLSearchParams(location.search).get("project")!==old',arg=old);saved(q);assert len(stored(q)['pages'])==2
            assert not errors,errors
            print(('phone' if phone else 'desktop')+' rotation, font, preview, range, backup and restore passed',flush=True)
            c.close()
        b.close()
finally:
    server.shutdown();server.server_close()
