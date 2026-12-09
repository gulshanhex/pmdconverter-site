from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import json,zipfile,traceback,os,sys,struct,zlib
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/browser-results')));OUT.mkdir(parents=True,exist_ok=True)
def png(color):
 def chunk(kind,data):return struct.pack('>I',len(data))+kind+data+struct.pack('>I',zlib.crc32(kind+data))
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',120,80,8,2,0,0,0))+chunk(b'IDAT',zlib.compress((b'\x00'+bytes(color)*120)*80))+chunk(b'IEND',b'')
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
def stored(page):return page.evaluate('''() => new Promise((resolve,reject)=>{const r=indexedDB.open('pmd-design-studio-v1',1);r.onsuccess=()=>{const db=r.result;const t=db.transaction('projects');const q=t.objectStore('projects').get(new URLSearchParams(location.search).get('project'));q.onsuccess=()=>{resolve(q.result);db.close()};q.onerror=()=>reject(q.error)}})''')
def saved(page):expect(page.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=10000)
def text(page,value):page.locator('#studio-add-text').click();page.locator('#studio-text').fill(value);saved(page)
report={}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,**({'executable_path':os.environ['PMD_TEST_CHROMIUM']} if os.environ.get('PMD_TEST_CHROMIUM') else {}))
  context=browser.new_context(accept_downloads=True,viewport={'width':1440,'height':1050});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'/studio/?template=a4-portrait')
  expect(page.locator('#studio-selected-preset')).to_contain_text('A4 Portrait');expect(page.locator('#studio-presets')).to_be_hidden()
  page.locator('#studio-category').select_option('visiting-card');page.locator('#studio-double').check();page.locator('#studio-new-title').fill('North Studio · visiting card');page.get_by_role('button',name='Create from scratch').click();saved(page)
  project_url=page.url
  text(page,'NORTH\nDESIGN STUDIO');page.locator('#studio-font-size').fill('22');page.locator('#studio-bold').click();page.locator('#studio-fill').fill('#1b4166');saved(page)
  page.locator('#studio-image').set_input_files({'name':'front.png','mimeType':'image/png','buffer':png((18,107,201))});saved(page)
  page.locator('#studio-crop-x').fill('10');page.locator('#studio-prop-width').fill('75');saved(page)
  front=stored(page)
  page.get_by_role('button',name='Back',exact=True).click();text(page,'GOOD DESIGN.\nGREAT FIRST IMPRESSIONS.');page.locator('#studio-image').set_input_files({'name':'back.png','mimeType':'image/png','buffer':png((42,179,139))});saved(page)
  before=stored(page);page.reload();saved(page);after=stored(page)
  (OUT/'before.json').write_text(json.dumps(before,indent=2));(OUT/'after.json').write_text(json.dumps(after,indent=2));assert before==after,(before,after)
  assert after['activePageId']==after['pages'][1]['id'];assert len(after['assets'])==2
  report['autosave_reload_both_sides']=True
  other=context.new_page();other.goto(project_url);expect(other.locator('#studio-save-error')).to_be_visible();expect(other.locator('#studio-add-text')).to_be_disabled();other.locator('#studio-copy').click();saved(other);assert other.url!=project_url;other.close();report['two_tab_copy']=True
  with page.expect_download() as dl:page.locator('#studio-backup').click()
  backup=OUT/'card-backup.json';dl.value.save_as(backup);report['backup']=str(backup)
  page.locator('#studio-export').click();expect(page.locator('#studio-export-dimensions')).to_contain_text('85.00 × 55.00 mm')
  with page.expect_download() as dl:page.locator('#studio-confirm-export').click()
  exported=OUT/'card-pages.zip';dl.value.save_as(exported);z=zipfile.ZipFile(exported);assert z.namelist()==['front.pmd','back.pmd']
  for name in z.namelist():assert z.read(name).startswith(bytes.fromhex('d0cf11e0a1b11ae1'));(OUT/name).write_bytes(z.read(name))
  report['export_zip']=[(n,len(z.read(n)))for n in z.namelist()]
  page.get_by_role('button',name='Close preview').click()
  page.evaluate('''() => { window.originalPut=IDBObjectStore.prototype.put; IDBObjectStore.prototype.put=function(){throw new DOMException('Simulated quota failure','QuotaExceededError')}; }''')
  page.locator('#studio-title').fill('UNSAVED CHANGES');expect(page.locator('#studio-save-error')).to_be_visible();assert stored(page)['title']==before['title'];report['failed_save_preserves_revision']=True
  page.evaluate('''() => { const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);window.pendingWarning=e.defaultPrevented; }''');assert page.evaluate('window.pendingWarning');report['pending_unload_warning']=True
  page.evaluate('() => { IDBObjectStore.prototype.put=window.originalPut; }');page.locator('#studio-retry').click();saved(page);report['retry']=True
  page.evaluate('scrollTo(0,0)');page.wait_for_timeout(400);page.screenshot(path=OUT/'studio-desktop.png',full_page=True)
  for width,height in [(320,850),(390,844),(768,1024),(1024,900),(1440,1000)]:
   page.set_viewport_size({'width':width,'height':height});page.evaluate('scrollTo(0,0)');page.wait_for_timeout(300);page.screenshot(path=OUT/f'studio-{width}.png',full_page=True)
   dimensions=page.evaluate('({page:document.documentElement.scrollWidth,viewport:innerWidth})');assert dimensions['page']<=width+1,dimensions
  report['responsive_no_horizontal_overflow']=[320,390,768,1024,1440]
  page.set_viewport_size({'width':390,'height':844});page.locator('#menu-toggle').click();expect(page.locator('#menu-toggle')).to_have_attribute('aria-expanded','true')
  page.screenshot(path=OUT/'mobile-navigation.png',full_page=True)
  report['page_errors']=errors;assert not errors,errors
  fresh_server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));Thread(target=fresh_server.serve_forever,daemon=True).start();fresh=browser.new_context(accept_downloads=True);q=fresh.new_page();q.goto(f'http://127.0.0.1:{fresh_server.server_port}/studio/');q.locator('#studio-import').set_input_files(backup);saved(q);imported=stored(q);assert imported['id']!=before['id'] and len(imported['assets'])==2;report['backup_import_fresh_origin']=True;fresh_server.shutdown();fresh_server.server_close()
  browser.close()
except Exception:report['error']=traceback.format_exc()
finally:
 server.shutdown();server.server_close();print(json.dumps(report,indent=2));(OUT/'results.json').write_text(json.dumps(report,indent=2))

if 'error' in report:sys.exit(1)
