"""Capture every canonical page in multiple sizes/themes; check real layout and theme colors."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from urllib.parse import urlparse
import asyncio,json,os,xml.etree.ElementTree as ET
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/visual-audit')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def copyfile(self,source,output):
  try:super().copyfile(source,output)
  except (BrokenPipeError,ConnectionResetError):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True
Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
paths=[urlparse(e.text).path for e in ET.parse(ROOT/'dist/sitemap.xml').findall('.//{*}loc')]+['/404.html']
metrics='''() => {
 const visible=e=>!!e.getClientRects().length;
 const outside=[];
 for(const card of document.querySelectorAll('.template-card,.tpl-directory-card,.studio-design-card')){
  if(!visible(card))continue;const c=card.getBoundingClientRect();
  for(const b of card.querySelectorAll('a[download],.tpl-dl-icon-btn,button')){
   if(!visible(b))continue;const r=b.getBoundingClientRect();
   if(r.left<c.left-.75||r.right>c.right+.75||r.top<c.top-.75||r.bottom>c.bottom+.75) outside.push({card:card.textContent.trim().slice(0,70),button:b.textContent.trim()});
  }
 }
 return {overflow:document.documentElement.scrollWidth>innerWidth+1,body:getComputedStyle(document.body).backgroundColor,
 scheme:getComputedStyle(document.documentElement).colorScheme,theme:document.documentElement.dataset.theme,
 meta:document.querySelector('meta[name="theme-color"]')?.content,outside,
 h1:document.querySelector('h1')?.textContent.trim(),width:innerWidth,height:document.documentElement.scrollHeight};
}'''
report={'pages':len(paths),'captures':[],'issues':[],'page_errors':[]}
async def main():
 async with async_playwright() as p:
  engines=['chromium','webkit'] if os.environ.get('PMD_SKIP_WEBKIT')!='1' else ['chromium']
  for engine in engines:
   opts={'headless':True}
   if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):opts['executable_path']=binary
   browser=await getattr(p,engine).launch(**opts)
   for theme in ['light','dark']:
    # Deliberately oppose the OS preference to verify the explicit saved theme.
    context=await browser.new_context(color_scheme='dark' if theme=='light' else 'light',device_scale_factor=1)
    await context.add_init_script(f"localStorage.setItem('pdf-pmd-theme','{theme}')")
    sem=asyncio.Semaphore(3)
    async def one(path,width):
     async with sem:
      q=await context.new_page();await q.set_viewport_size({'width':width,'height':900});errors=[]
      q.on('pageerror',lambda e:errors.append(str(e)))
      key=(path.strip('/').replace('/','--') or 'home').replace('.html','')
      file=f'{engine}-{theme}-{width}-{key}.png'
      try:
       await q.goto(base+path,wait_until='networkidle',timeout=45000)
       await q.evaluate('document.fonts.ready')
       await q.add_style_tag(content='*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}')
       await q.screenshot(path=str(OUT/file),full_page=True,timeout=45000)
       m=await q.evaluate(metrics);m.update({'engine':engine,'theme_expected':theme,'path':path,'width':width,'file':file})
       report['captures'].append(m)
       expected='rgb(255, 255, 255)' if theme=='light' else 'rgb(12, 17, 23)'
       if m['overflow'] or m['outside'] or m['theme']!=theme or m['body']!=expected or m['meta']!=('#ffffff' if theme=='light' else '#0c1117') or not m['h1']:report['issues'].append(m)
       if path=='/' and width<=390:
        await q.locator('.footer-details summary').first.click()
        assert await q.locator('.footer-details').first.locator('a').first.is_visible()
        assert not (await q.evaluate(metrics))['overflow']
        await q.screenshot(path=str(OUT/file.replace('.png','-footer-open.png')),full_page=True)
       if errors:report['page_errors'].append({'path':path,'engine':engine,'width':width,'errors':errors})
      except Exception as error:report['issues'].append({'path':path,'engine':engine,'width':width,'error':str(error)})
      finally:await q.close()
    widths=[320,390,768,1440] if engine=='chromium' else [390,768]
    await asyncio.gather(*(one(path,width) for path in paths for width in widths))
    await context.close();print(engine,theme,'complete',flush=True)
   await browser.close()
 (OUT/'results.json').write_text(json.dumps(report,indent=2))
 print(json.dumps({'pages':report['pages'],'captures':len(report['captures']),'issues':len(report['issues']),'page_errors':len(report['page_errors'])},indent=2))
 if report['issues'] or report['page_errors']:raise SystemExit(1)
try:asyncio.run(main())
finally:server.shutdown();server.server_close()
