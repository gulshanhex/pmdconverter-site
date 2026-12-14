"""Render the catalog with Studio's actual canvas renderer (requires Playwright)."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
import base64, json, os
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_EXECUTABLE'))
  page=browser.new_page()
  page.goto(f'http://127.0.0.1:{server.server_port}')
  page.evaluate('''async () => {
   const {publicationArtwork} = await import('/src/features/studio/catalog.js');
   const {paintPage,wrapText,loadImages,releaseImages} = await import('/src/features/studio/renderer.js');
   window.renderDesign = async d => {
    const doc=d.document, canvas=document.createElement('canvas'), scale=600/Math.max(doc.item.width,doc.item.height);
    canvas.width=Math.round(doc.item.width*scale); canvas.height=Math.round(doc.item.height*scale);
    const context=canvas.getContext('2d'); const images=await loadImages(await publicationArtwork(doc, '/public/media/publications/'));
    paintPage(context,doc,doc.pages[0],images,scale); releaseImages();
    const clipped=[];
    for(const page of doc.pages)for(const l of page.layers)if(l.type==='text'){
     context.font=`${l.italic?'italic ':''}${l.bold?'bold ':''}${l.fontSize}px "${l.fontFamily}"`;
     const lines=wrapText(context,l.text,l.width), height=(lines.length-1)*l.fontSize*l.lineHeight+l.fontSize;
     if(height>l.height+1)clipped.push({name:l.name,text:l.text,height,frame:l.height});
    }
    return {image:canvas.toDataURL('image/png').split(',')[1],clipped};
   };
  }''')
  issues=[]
  designs=json.loads((ROOT/'public/assets/designs/catalog.json').read_text())['designs']
  editions=[]
  for design in designs:
   editions.append(design)
   if 'alternate' in design:
    editions.append(json.loads((ROOT/'public/assets/designs/editions'/(design['alternate']['id']+'.json')).read_text()))
  for design in editions:
   result=page.evaluate('d=>window.renderDesign(d)',design)
   target=ROOT/'public'/design['thumbnail'].lstrip('/')
   target.parent.mkdir(parents=True,exist_ok=True)
   target.write_bytes(base64.b64decode(result['image']))
   if result['clipped']: issues.append({'id':design['id'],'clipped':result['clipped']})
  browser.close()
  print(json.dumps({'rendered':len(editions),'clipping':issues},indent=2))
  if issues: raise SystemExit(1)
finally: server.shutdown();server.server_close()
