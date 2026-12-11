"""Page setup: units, orientation, resize/undo/recovery and real PMD dimensions."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json,os,subprocess
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/custom-size')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=None
if os.environ.get('PMD_TEST_BASE'):base=os.environ['PMD_TEST_BASE'].rstrip('/')
else:
 server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
def saved(q):expect(q.locator('#studio-save-state')).to_have_text('Saved on this device')
def stored(q):
 return q.evaluate('''()=>new Promise(resolve=>{const r=indexedDB.open('pmd-design-studio-v1');r.onsuccess=()=>{const db=r.result;const get=db.transaction('projects').objectStore('projects').get(new URLSearchParams(location.search).get('project'));get.onsuccess=()=>{resolve(get.result);db.close()}}})''')
report={}
try:
 with sync_playwright() as p:
  opts={'headless':True}
  engine=os.environ.get('PMD_TEST_ENGINE','chromium')
  if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):opts['executable_path']=binary
  b=getattr(p,engine).launch(**opts);c=b.new_context(accept_downloads=True,viewport={'width':1280,'height':900});q=c.new_page();q.set_default_timeout(12000);errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
  q.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/');q.locator('#studio-custom-size').click();q.locator('#studio-new-size-width').fill('210');q.locator('#studio-new-size-height').fill('150');q.locator('#studio-category').select_option('invitation');assert q.locator('#studio-new-size-width').input_value()=='210'
  q.locator('#studio-new-size-unit').select_option('in');assert abs(float(q.locator('#studio-new-size-width').input_value())-210/25.4)<0.0001
  q.locator('#studio-new-size-orientation').select_option('portrait');q.locator('#studio-new-size-unit').select_option('mm');assert abs(float(q.locator('#studio-new-size-width').input_value())-150)<0.001
  q.locator('#studio-new-title').fill('Custom page acceptance')
  for w in [320,360,390,412,768,1024,1440]:
   q.set_viewport_size({'width':w,'height':900})
   for theme in ['light','dark']:
    q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme);assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1');q.locator('#studio-create').screenshot(path=str(OUT/f'custom-create-{w}-{theme}.png'))
  q.set_viewport_size({'width':1280,'height':900});q.locator('#studio-create button[type=submit]').click();saved(q);d=stored(q);assert d['templateId']=='custom' and round(d['item']['width']*20)==8504 and round(d['item']['height']*20)==11906
  q.locator('#studio-add-text').click();q.locator('#studio-text').fill('Custom dimensions');saved(q);before=stored(q)
  q.locator('#studio-page-setup').click();q.locator('#studio-page-size-unit').select_option('in');q.locator('#studio-page-size-width').fill('4');q.locator('#studio-page-size-height').fill('6');q.locator('#studio-page-setup-form button[type=submit]').click();saved(q);d=stored(q);assert d['item']=={'width':288,'height':432};assert d['pages']==before['pages']
  q.locator('#studio-undo').click();saved(q);assert stored(q)['item']==before['item'];q.locator('#studio-redo').click();saved(q);assert stored(q)['item']=={'width':288,'height':432}
  q.reload();saved(q);assert stored(q)['item']=={'width':288,'height':432};report['units_orientation_create_resize_undo_reload']=True
  q.locator('#studio-page-setup').click();q.locator('#studio-page-size-unit').select_option('mm');q.locator('#studio-page-size-width').fill('1000');q.locator('#studio-page-setup-form button[type=submit]').click();expect(q.locator('#studio-page-setup-error')).to_contain_text('Page size');assert stored(q)['item']=={'width':288,'height':432};q.locator('#studio-page-setup-cancel').click();report['invalid_size_preserves_draft']=True
  with q.expect_download() as dl:q.locator('#studio-backup').click()
  backup=OUT/'custom-size.pmd-studio.json';dl.value.save_as(backup);print('Backup saved',flush=True)
  old_id=stored(q)['id'];q.locator('#studio-home-btn').click();print('Returned home',flush=True);q.locator('#studio-import').set_input_files(backup);print('Backup selected',flush=True);q.wait_for_function('old => new URLSearchParams(location.search).get("project") && new URLSearchParams(location.search).get("project") !== old',arg=old_id);saved(q);print('Imported and saved',flush=True);assert stored(q)['item']=={'width':288,'height':432};report['custom_backup_import']=True
  q.locator('#studio-export').click();print('Opened export preview',flush=True)
  with q.expect_download() as dl:q.locator('#studio-confirm-export').click()
  target=OUT/'custom-size.pmd';dl.value.save_as(target);assert target.read_bytes()[:8]==bytes.fromhex('d0cf11e0a1b11ae1')
  info=json.loads(subprocess.check_output(['node',str(ROOT/'node_modules/pmd-converter/cli/pmd-converter.mjs'),'inspect',str(target),'--json'],cwd=ROOT,text=True));assert info['width']==5760 and info['height']==8640,info
  report['export_twips']=[info['width'],info['height']];q.locator('#studio-preview-dialog form button').click()
  q.locator('#studio-page-setup').click();q.locator('#studio-page-size-unit').select_option('in');q.locator('#studio-page-size-width').fill('8');q.locator('#studio-page-size-height').fill('12');q.locator('#studio-scale-artwork').check();old=stored(q);q.locator('#studio-page-setup-form button[type=submit]').click();saved(q);d=stored(q);assert d['pages'][0]['layers'][0]['fontSize']==old['pages'][0]['layers'][0]['fontSize']*2;report['optional_artwork_scale']=True
  q.locator('#studio-snap').check();q.locator('#studio-grid-step').select_option('5')
  q.locator('#studio-canvas').scroll_into_view_if_needed();box=q.locator('#studio-canvas').bounding_box();d=stored(q);l=d['pages'][0]['layers'][0];rx=box['width']/d['item']['width'];ry=box['height']/d['item']['height'];x=box['x']+(l['x']+20)*rx;y=box['y']+(l['y']+20)*ry
  q.mouse.move(x,y);q.mouse.down();q.mouse.move(x+13*rx,y+7*ry);q.mouse.up();saved(q);moved=stored(q)['pages'][0]['layers'][0];assert moved['x']%5==0 and moved['y']%5==0,moved;report['snap_drag']=True
  q.locator('#studio-page-setup').click()
  for width in [320,360,390,412,768,1024,1440]:
   q.set_viewport_size({'width':width,'height':900})
   for theme in ['light','dark']:
    q.evaluate('(theme)=>document.documentElement.dataset.theme=theme',theme)
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(width,theme)
    assert q.locator('#studio-page-setup-dialog').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1'),(width,theme,'dialog')
    q.screenshot(path=str(OUT/f'page-setup-{width}-{theme}.png'))
  report['all_widths_both_themes']=True;assert errors==[],errors;report['page_errors']=errors
  b.close()
finally:
 if server:server.shutdown();server.server_close()
 (OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
