"""Check every supported input family, preserving reverse output intent, from actual pages.
Legacy-extension routing fixtures reuse a generated PMD byte-for-byte: this tests handoff
and route selection, not native version decoding (covered independently by engine tests).
"""
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.async_api import async_playwright, expect
import asyncio, json, os, base64
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,output):
  try:super().copyfile(source,output)
  except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'))
Thread(target=server.serve_forever,daemon=True).start()
base=os.environ.get('PMD_TEST_BASE',f'http://127.0.0.1:{server.server_port}').rstrip('/')
forward={'pdf':'/pdf-to-pagemaker-7-pmd-converter/','word':'/word-doc-and-docx-to-pagemaker-7-pmd-converter/','image':'/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/'}
suffix={'pdf':'pdf-converter','word':'word-doc-docx-converter','image':'image-jpg-png-svg-converter'}
native=['pmd','pm6','p65']
def route(kind,output='pdf'):
 return forward[kind] if kind in forward else f'/{kind}-to-{suffix[output]}/'
def ids(kind):
 return ('#img-input','#img-status-text') if kind=='image' else ('#pdf-input','#status-text') if kind in forward else ('#reverse-source','#reverse-status')
raw=(ROOT/'public/assets/templates/01-blank-a4-portrait.pmd').read_bytes()
fixtures={
 'pdf':('handoff.pdf',(ROOT/'test/fixtures/handoff.pdf').read_bytes(),'application/pdf'),
 'word':('word-acceptance.docx',(ROOT/'test/fixtures/word-acceptance.docx').read_bytes(),'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
 'image':('handoff.png',(ROOT/'test/fixtures/handoff.png').read_bytes(),'image/png'),
 **{k:(f'routing-fixture.{k}',raw,'application/octet-stream') for k in native}
}
sources=[(k,'pdf') for k in forward]+[(k,o) for k in native for o in suffix]
cases=[(src,out,dst) for src,out in sources for dst in fixtures if src!=dst]
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  limit=asyncio.Semaphore(3)
  async def scenario(i,src,out,dst):
   async with limit:
    c=await browser.new_context(viewport={'width':390 if i%2 else 1440,'height':900})
    gtm_url='https://www.googletagmanager.com/gtm.js?id=GTM-WKGLN767'
    await c.route(gtm_url,lambda r:r.abort())
    page=await c.new_page();errors=[];external=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:external.append((r.method,r.url)) if not r.url.startswith((base,'blob:','data:')) and not (r.url==gtm_url and r.method=='GET' and not r.post_data) else None)
    await page.goto(base+route(src,out));input_id,source_status=ids(src)
    name,data,mime=fixtures[dst]
    if i%3==0:await page.locator(input_id).set_input_files({'name':name,'mimeType':mime,'buffer':data})
    else:
     await page.evaluate("""({method,name,data,mime})=>{const dt=new DataTransfer();dt.items.add(new File([Uint8Array.from(atob(data),x=>x.charCodeAt(0))],name,{type:mime}));window.dispatchEvent(method==='drop'?new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}):new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));}""",{'method':'drop' if i%3==1 else 'paste','name':name,'data':base64.b64encode(data).decode(),'mime':mime})
    await expect(page.locator(source_status)).to_contain_text('Wrong file type',timeout=10000)
    await page.wait_for_url(base+route(dst,out)+'?handoff=1',timeout=15000)
    _,status=ids(dst)
    if dst in native:
     await expect(page.locator(status)).to_contain_text('Preview ready',timeout=30000)
     await expect(page.locator('#reverse-file')).to_contain_text(name)
    else:
     await page.wait_for_function("(s)=>/Ready:|Ready to convert/.test(document.querySelector(s)?.textContent||'')",arg=status,timeout=60000)
    assert not errors and not external,(src,out,dst,errors,external)
    await c.close()
  await asyncio.gather(*(scenario(i,*case) for i,case in enumerate(cases)))
  # Unsupported files stay on the current page instead of looping.
  c=await browser.new_context();q=await c.new_page();await q.goto(base+route('p65','word'))
  await q.locator('#reverse-source').set_input_files({'name':'notes.xyz','mimeType':'application/octet-stream','buffer':b'unsupported'})
  await expect(q.locator('#reverse-status')).to_contain_text('Unsupported file type')
  assert q.url==base+route('p65','word')
  await c.close();await browser.close()
  print(json.dumps({'wrong_file_routes':len(cases),'unsupported_stays':True,'browser_errors':0}))
try:asyncio.run(main())
finally:server.shutdown()
