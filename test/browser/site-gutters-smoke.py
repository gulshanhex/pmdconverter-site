"""Ensure shared content gutters survive every page layout and both themes."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.async_api import async_playwright
import asyncio,os,json
DIST=Path(__file__).resolve().parents[2]/'dist'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,output):
  try:super().copyfile(source,output)
  except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=DIST));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start()
paths=[('/'+str(f.relative_to(DIST))).replace('/index.html','/') for f in sorted(DIST.rglob('*.html')) if 'id="main-content"' in f.read_text(errors='ignore')]
metrics="""() => {
 const w=innerWidth, min=w<=820?Math.max(12,Math.min(w*.04,18)):20;
 const issues=[], visible=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden],[inert]')};
 for(const e of document.querySelectorAll('main .container, main h1, main h2, main .workflow-heading > p, main .workflow-kicker, main .workflow-card, main .workflow-note, main .toolkit-card, main .editorial-card, main .template-card, main .tpl-directory-card, main .tpl-detail-copy .toolbar-buttons > a, main .tpl-detail-preview, main .studio-design-card, main .page-lead, main .prose > p, main .topic-answers, footer .container, header .container')){
  if(!visible(e))continue;
  const r=e.getBoundingClientRect(), s=getComputedStyle(e), isContainer=e.classList.contains('container');
  if(e.closest('[role=dialog],dialog,.studio-stage,[aria-hidden=true]'))continue;
  let left=r.left+(isContainer?parseFloat(s.paddingLeft):0), right=w-r.right+(isContainer?parseFloat(s.paddingRight):0);
  if(left<min-1||right<min-1)issues.push({element:e.tagName+'.'+e.className.toString().split(' ')[0],classes:e.className,left:Math.round(left*10)/10,right:Math.round(right*10)/10,text:e.textContent.trim().slice(0,65)});
 }
 if(document.documentElement.scrollWidth>w+1){
 let offenders=[...document.querySelectorAll('main *')].filter(e=>visible(e)&&e.getBoundingClientRect().right>w+1&&!e.closest('[aria-hidden=true],.studio-stage,pre,.table-wrap,.template-preview-frame')).slice(0,8).map(e=>[e.tagName,String(e.className),Math.round(e.getBoundingClientRect().right)]);
 issues.push({overflow:document.documentElement.scrollWidth,offenders});
 }
 return issues;
}"""
async def run():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=os.environ.get('PMD_TEST_CHROMIUM'),args=['--no-sandbox'])
  sem=asyncio.Semaphore(5);result=[];cases=0
  for theme in os.environ.get('THEMES','light,dark').split(','):
   context=await b.new_context()
   await context.add_init_script(f"localStorage.setItem('pdf-pmd-theme','{theme}')")
   await context.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1:') else r.abort())
   async def one(path,width):
    nonlocal cases
    async with sem:
     q=await context.new_page();await q.set_viewport_size({'width':width,'height':900})
     try:
      await q.goto(f'http://127.0.0.1:{server.server_port}'+path,wait_until='domcontentloaded',timeout=20000)
      await q.evaluate('document.fonts.ready')
      issues=await q.evaluate(metrics)
      if issues:result.append({'theme':theme,'path':path,'width':width,'issues':issues})
      cases+=1
     except Exception as e:result.append({'path':path,'width':width,'error':str(e)})
     finally:await q.close()
   await asyncio.gather(*(one(path,int(w)) for path in paths for w in os.environ.get('WIDTHS','320,390,450,768,1440').split(',')))
   await context.close()
  await b.close()
 print(json.dumps({'routes':len(paths),'cases':cases,'failures':result},indent=2))
 if result:raise SystemExit(1)
try:asyncio.run(run())
finally:server.shutdown();server.server_close()
