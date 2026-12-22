"""Real context actions: selection, clipboard/assets, undo, locking, pages and exports."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import importlib.util,json,os,zipfile
ROOT=Path(__file__).resolve().parents[2];OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/quick-actions')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,output):
  try:super().copyfile(source,output)
  except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start();base=os.environ.get('PMD_TEST_BASE',f'http://127.0.0.1:{server.server_port}')
spec=importlib.util.spec_from_file_location('pwa',ROOT/'test/browser/pwa-smoke.py');pwa=importlib.util.module_from_spec(spec);spec.loader.exec_module(pwa)
def saved(q):
 try:expect(q.locator('#studio-save-state')).to_have_text('Saved on this device')
 except Exception as error:raise AssertionError(q.locator('#studio-save-error-text').inner_text()) from error
def stored(q):
 return q.evaluate('''()=>new Promise(resolve=>{const r=indexedDB.open('pmd-design-studio-v1');r.onsuccess=()=>{const db=r.result;const g=db.transaction('projects').objectStore('projects').get(new URLSearchParams(location.search).get('project'));g.onsuccess=()=>{resolve(g.result);db.close()}}})''')
def layers(d):return next(p['layers'] for p in d['pages'] if p['id']==d['activePageId'])
def action(q,key):
 q.locator('#studio-quick-menu [data-action="'+key+'"]').click();expect(q.locator('#studio-quick-menu')).to_be_hidden()
def more(q):q.locator('#studio-quick-actions').click();expect(q.locator('#studio-quick-menu')).to_be_visible()
report={}
try:
 with sync_playwright() as p:
  for engine in os.environ.get('PMD_TEST_ENGINES','chromium,webkit').split(','):
   args={'headless':True}
   if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):args['executable_path']=binary
   b=getattr(p,engine).launch(**args);c=b.new_context(accept_downloads=True,viewport={'width':1440,'height':1000});q=c.new_page();q.set_default_timeout(15000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
   if os.environ.get('PMD_TEST_OFFLINE')=='1':c.add_init_script('Object.defineProperty(navigator,"onLine",{get:()=>false})')
   q.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?template=a4-portrait');q.locator('#studio-create button[type=submit]').click();saved(q);q.locator('#studio-add-rect').click();saved(q)
   before=stored(q);l=layers(before)[0];q.locator('#studio-canvas').scroll_into_view_if_needed();box=q.locator('#studio-canvas').bounding_box();point={'x':box['width']*(l['x']+l['width']/2)/before['item']['width'],'y':box['height']*(l['y']+l['height']/2)/before['item']['height']}
   q.locator('#studio-canvas').click(button='right',position=point);expect(q.locator('#studio-quick-menu')).to_be_visible();assert len(q.locator('#studio-quick-menu button').all())>=24;assert layers(stored(q))==layers(before)
   q.screenshot(path=str(OUT/f'{engine}-desktop-menu.png'));action(q,'copy-layer');more(q);action(q,'paste-layer');saved(q);assert len(layers(stored(q)))==2
   more(q);action(q,'undo');saved(q);assert len(layers(stored(q)))==1;more(q);action(q,'redo');saved(q);assert len(layers(stored(q)))==2;q.locator('.studio-layer-button').first.click()
   more(q);action(q,'cut-layer');saved(q);assert len(layers(stored(q)))==1;more(q);action(q,'paste-layer');saved(q);d=stored(q);last=layers(d)[-1]['id'];more(q);action(q,'to-back');saved(q);assert layers(stored(q))[0]['id']==last;more(q);action(q,'to-front');saved(q);assert layers(stored(q))[-1]['id']==last
   more(q);action(q,'lock');saved(q);q.locator('.studio-layer-button[aria-pressed="true"]').click(button='right');expect(q.locator('#studio-quick-menu [data-action="duplicate"]')).to_be_disabled();expect(q.locator('#studio-quick-menu [data-action="lock"]')).to_have_text('Unlock layer');action(q,'lock');saved(q)
   more(q);action(q,'hide');saved(q);assert layers(stored(q))[-1]['hidden'];q.locator('.studio-layer-button[aria-pressed="true"]').click(button='right');expect(q.locator('#studio-quick-menu [data-action="hide"]')).to_have_text('Show layer');action(q,'hide');saved(q);assert not layers(stored(q))[-1]['hidden']
   more(q);action(q,'add-text');expect(q.locator('#studio-inline-text')).to_be_visible();q.locator('#studio-inline-text').fill('Quick action text');q.locator('#studio-inline-text').press('Control+Enter');saved(q);more(q);action(q,'edit-text');expect(q.locator('#studio-inline-text')).to_have_value('Quick action text');assert q.locator('#studio-inline-text').evaluate('e=>e.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}))');q.locator('#studio-inline-text').press('Escape')
   q.locator('#studio-typography-options summary').click();q.locator('#studio-font-file').set_input_files(ROOT/'public/assets/pdfjs/standard_fonts/LiberationSans-Regular.ttf');expect(q.locator('#studio-font option:checked')).to_have_text('LiberationSans-Regular.ttf');saved(q);family=layers(stored(q))[-1]['fontFamily']
   more(q);action(q,'page-setup');expect(q.locator('#studio-page-setup-dialog')).to_be_visible();q.locator('#studio-page-setup-cancel').click()
   # The photo picker opens directly from the context action, not a hidden upload flow.
   more(q)
   with q.expect_file_chooser() as chooser:action(q,'image')
   chooser.value.set_files({'name':'proof.png','mimeType':'image/png','buffer':pwa.test_image()});saved(q);expect(q.locator('.studio-layer-button')).to_have_count(4);more(q);action(q,'copy-layer');more(q);action(q,'add-page');saved(q);assert not layers(stored(q));more(q);action(q,'paste-layer');saved(q);d=stored(q);assert len(layers(d))==1 and layers(d)[0]['assetId'] in d['assets']
   q.locator('.studio-page-button').first.click(button='right');action(q,'duplicate-page');saved(q);assert len(stored(q)['pages'])==3
   # Keyboard invocation and dismissal return focus to the canvas.
   q.locator('#studio-canvas').focus();q.locator('#studio-canvas').press('Shift+F10');expect(q.locator('#studio-quick-menu')).to_be_visible();q.keyboard.press('End');assert q.evaluate('document.activeElement.dataset.action')=='backup';q.keyboard.press('Home');q.keyboard.press('ArrowDown');q.keyboard.press('Escape');expect(q.locator('#studio-canvas')).to_be_focused()
   for width in [320,390,768,1440]:
    q.set_viewport_size({'width':width,'height':844})
    for theme in ['light','dark']:
     q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme);more(q);r=q.locator('#studio-quick-menu').bounding_box();assert r['x']>=0 and r['y']>=0 and r['x']+r['width']<=width+1 and r['y']+r['height']<=845,(engine,width,r)
     q.screenshot(path=str(OUT/f'{engine}-{width}-{theme}.png'));q.keyboard.press('Escape')
   q.set_viewport_size({'width':1440,'height':1000});more(q);action(q,'export');expect(q.locator('#studio-preview-dialog')).to_be_visible()
   with q.expect_download() as dl:q.locator('#studio-confirm-export').click()
   target=OUT/f'{engine}-pages.zip';dl.value.save_as(target)
   with zipfile.ZipFile(target) as z:assert len(z.namelist())==3 and all(z.read(n).startswith(pwa.CFB_SIGNATURE) for n in z.namelist())
   q.locator('#studio-preview-dialog button[aria-label="Close preview"]').click()
   if engine=='chromium':
    # Old drafts stored Blob records. Keep them readable without a destructive migration.
    q.evaluate('''()=>new Promise((resolve,reject)=>{const r=indexedDB.open('pmd-design-studio-v1');r.onsuccess=()=>{const db=r.result;const tx=db.transaction('assets','readwrite'),s=tx.objectStore('assets');const get=s.getAll();get.onsuccess=()=>{for(const a of get.result)if(a.bytes)s.put({key:a.key,blob:new Blob([a.bytes],{type:a.type})})};tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}})''')
   q.reload();saved(q);assert len(stored(q)['pages'])==3;q.wait_for_function('family=>[...document.fonts].some(f=>f.family===family&&f.status==="loaded")',arg=family);q.locator('#studio-title').fill('Context actions recovered');saved(q)
   assert not errors,errors;report[engine]={'clipboard_assets_pages_undo':True,'lock_hide_order_text':True,'keyboard_touch_bounds':True,'export_reload':True,'errors':errors};b.close();print(engine,'passed',flush=True)
finally:
 server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
