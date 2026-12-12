"""Phone-first picker and loaded converter layout checks in both themes."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import os,json,traceback
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/mobile-converters')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
widths=[320,360,390,412,768,1024,1440];report={'widths':widths,'themes':['light','dark'],'routes':{}}
def geometry(page):return page.evaluate('''() => ({viewport:innerWidth,width:document.documentElement.scrollWidth,oversized:[...document.querySelectorAll('main button,main input:not([type=file]),main select,main .dropzone,main .panel-card')].filter(el=>{const r=el.getBoundingClientRect();return r.width>innerWidth+1}).map(el=>({id:el.id,tag:el.tagName,width:el.getBoundingClientRect().width}))})''')
try:
 with sync_playwright() as p:
  browser=p.chromium.launch();page=browser.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for kind,route,file,input_id,status,preview in [('pdf','/pdf-to-pagemaker-7-pmd-converter/','handoff.pdf','#pdf-input','#status-text','.workbench-preview'),('image','/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/','handoff.png','#img-input','#img-status-text','.workbench-preview'),('word','/word-doc-and-docx-to-pagemaker-7-pmd-converter/','word-acceptance.docx','#pdf-input','#status-text','.workbench-preview')]:
   for theme in ['light','dark']:
    page.goto(base+route)
    for width in widths:
     page.set_viewport_size({'width':width,'height':900});page.evaluate('t=>{document.documentElement.dataset.theme=t;scrollTo(0,0)}',theme)
     g=geometry(page);assert g['width']<=width+1 and not g['oversized'],(kind,theme,width,g)
     picker=page.locator('.upload-panel').bounding_box();assert picker['y']<900,(kind,width,picker)
     if width<=640:
      secondary=page.locator('.preset-block' if kind!='image' else '.hero-copy > .toolbar-buttons').bounding_box();assert picker['y']<secondary['y'],(kind,width,'secondary controls before picker',picker,secondary)
     page.screenshot(path=OUT/f'{kind}-empty-{theme}-{width}.png',animations='disabled')
    page.set_viewport_size({'width':1440,'height':900});page.locator(input_id).set_input_files(ROOT/'test/fixtures'/file)
    page.wait_for_function('(s)=>/Ready:|Ready to convert/.test(document.querySelector(s)?.textContent||"")',arg=status,timeout=120000)
    for width in widths:
     page.set_viewport_size({'width':width,'height':900});g=geometry(page);assert g['width']<=width+1 and not g['oversized'],(kind,theme,width,g)
     page.locator(preview).scroll_into_view_if_needed();page.screenshot(path=OUT/f'{kind}-loaded-{theme}-{width}.png',animations='disabled')
   report['routes'][kind]={'empty':True,'loaded':True,'pickerBeforeSecondary':True}
  report['pageErrors']=errors;assert not errors,errors;browser.close()
except Exception:report['error']=traceback.format_exc()
finally:server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if 'error'in report:raise SystemExit(1)
