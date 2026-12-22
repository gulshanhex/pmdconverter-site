"""Real catalog import/export, mobile panels and all template action bounds."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
import json,zipfile,os,traceback
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/starter-designs')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
def saved(page):expect(page.locator('#studio-save-state')).to_have_text('Saved on this device',timeout=10000)
def stored(page):return page.evaluate('''() => new Promise((resolve,reject)=>{const r=indexedDB.open('pmd-design-studio-v1',1);r.onsuccess=()=>{const db=r.result;const t=db.transaction('projects');const q=t.objectStore('projects').get(new URLSearchParams(location.search).get('project'));q.onsuccess=()=>{resolve(q.result);db.close()};q.onerror=()=>reject(q.error)}})''')
def bounds(page):
 return page.evaluate('''() => ({overflow:document.documentElement.scrollWidth>innerWidth+1,outside:[...document.querySelectorAll('.template-card,.tpl-directory-card')].filter(card=>{const c=card.getBoundingClientRect();const a=card.querySelector('.tpl-dl-icon-btn').getBoundingClientRect();return a.left<c.left||a.right>c.right+.5||a.top<c.top||a.bottom>c.bottom+.5}).map(c=>c.textContent.trim())})''')
report={}
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,**({'executable_path':os.environ['PMD_TEST_CHROMIUM']} if os.environ.get('PMD_TEST_CHROMIUM') else {}));context=browser.new_context(accept_downloads=True,viewport={'width':1440,'height':1000});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  designs=json.loads((ROOT/'public/assets/designs/catalog.json').read_text())['designs']
  for i,design in enumerate([] if os.environ.get('PMD_SKIP_CATALOG_IMPORTS') else designs):
   page.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/');expect(page.locator('.studio-design-card')).to_have_count(50)
   page.get_by_role('button',name=f"Use {design['document']['title']} design",exact=True).click();saved(page)
   d=stored(page);assert d['id']!=design['document']['id'];assert d['item']==design['document']['item'];assert d['pages']==design['document']['pages']
   if i%5==0:
    page.locator('#studio-export').click()
    with page.expect_download() as download:page.locator('#studio-confirm-export').click()
    file=OUT/(design['id']+('.zip' if design['sideCount']>1 else '.pmd'));download.value.save_as(file)
    pages=[file.read_bytes()] if design['sideCount']==1 else [zipfile.ZipFile(file).read(n) for n in zipfile.ZipFile(file).namelist()]
    assert len(pages)==design['sideCount'] and all(p.startswith(bytes.fromhex('d0cf11e0a1b11ae1'))for p in pages)
  if not os.environ.get('PMD_SKIP_CATALOG_IMPORTS'):report['catalog_imports']=50;report['category_exports']=10
  page.goto(base+'/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/');page.locator('#studio-design-category').select_option('visiting-card');expect(page.locator('.studio-design-card')).to_have_count(5);page.get_by_role('button',name='Use North Design Studio design',exact=True).click();saved(page)
  page.set_viewport_size({'width':390,'height':844});page.locator('[data-studio-panel="layers"]').click();page.locator('.studio-layer-button').first.click();page.locator('[data-studio-panel="properties"]').click();page.locator('#studio-lock').click();saved(page);expect(page.locator('#studio-prop-x')).to_be_disabled();page.locator('#studio-hide').click();saved(page)
  d=stored(page);assert d['pages'][0]['layers'][-1]['locked'] and d['pages'][0]['layers'][-1]['hidden'];page.reload();saved(page);page.locator('[data-studio-panel="layers"]').click();page.locator('.studio-layer-button').first.click();page.locator('[data-studio-panel="properties"]').click();expect(page.locator('#studio-lock')).to_have_text('Unlock layer');expect(page.locator('#studio-hide')).to_have_text('Show layer');page.locator('#studio-lock').click();page.locator('#studio-hide').click();saved(page)
  page.locator('[data-studio-panel="layers"]').click();page.locator('#studio-duplicate-page').click();saved(page);d=stored(page);assert len(d['pages'])==3;assert len({l['id'] for pg in d['pages'] for l in pg['layers']})==sum(len(pg['layers'])for pg in d['pages']);assert d['pages'][0]['layers'][0]['id']!=d['pages'][1]['layers'][0]['id'];page.locator('#studio-undo').click();saved(page);assert len(stored(page)['pages'])==2
  report['lock_hide_duplicate_undo_reload']=True
  page.locator('[data-studio-panel="canvas"]').click();page.locator('#studio-fit').click();canvas=page.locator('#studio-canvas').bounding_box();stage=page.locator('#studio-stage').bounding_box();assert canvas['width']<=stage['width'] and canvas['height']<=stage['height'];report['phone_fit']=True
  sizes=[320,360,390,412,768,1024,1440]
  project_url=page.url
  for theme in ['light','dark']:
   page.goto(project_url);saved(page)
   for width in sizes:
    page.set_viewport_size({'width':width,'height':900});page.evaluate('t=>{document.documentElement.dataset.theme=t;scrollTo(0,0)}',theme);page.locator('#studio-fit').click();page.locator('#studio-editor').screenshot(path=OUT/f'studio-{theme}-{width}.png');assert not bounds(page)['overflow'],(theme,width,bounds(page))
   for route,label in [('/pdf-to-pagemaker-7-pmd-converter/','pdf'),('/pagemaker-7-blank-templates/','templates')]:
    page.goto(base+route)
    for width in sizes:
     page.set_viewport_size({'width':width,'height':900});page.evaluate('t=>document.documentElement.dataset.theme=t',theme);b=bounds(page);assert not b['overflow'] and not b['outside'],(route,theme,width,b)
     if label=='pdf':
      for filter in ['print','magazine','screen','all']:
       page.locator(f'[data-tpl-filter="{filter}"]').click();b=bounds(page);assert not b['overflow'] and not b['outside'],(route,theme,width,filter,b)
     if width in [320,390,1440]:page.locator('.template-catalog').screenshot(path=OUT/f'{label}-{theme}-{width}.png')
  report['responsive_widths']=sizes;report['themes']=['light','dark'];report['template_actions_contained']=True;report['page_errors']=errors;assert not errors,errors;browser.close()
except Exception:report['error']=traceback.format_exc()
finally:server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if 'error'in report:raise SystemExit(1)
