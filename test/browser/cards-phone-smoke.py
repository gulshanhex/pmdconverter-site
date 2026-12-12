"""Visual regression for the reported crowded cards and picker-first phone page."""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect
import json,os
ROOT=Path(__file__).resolve().parents[2];OUT=Path(os.environ.get('PMD_TEST_OUTPUT',str(ROOT/'work/cards-phone')));OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT/'dist'));server.daemon_threads=True;Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}'
report={'cases':0,'issues':[],'errors':[]}
checks='''()=>{
 const issues=[];const visible=e=>!!e.getClientRects().length;
 if(document.documentElement.scrollWidth>innerWidth+1)issues.push('page overflow');
 for(const c of document.querySelectorAll('.template-card,.tpl-directory-card')){
  if(!visible(c))continue;const box=c.getBoundingClientRect();const row=c.querySelector('.template-card-footer');const links=[...row.querySelectorAll('a')];
  const rects=links.map(a=>a.getBoundingClientRect());
  if(Math.abs(rects[0].top-rects[1].top)>1)issues.push('actions on different lines');
  for(const a of links){const r=a.getBoundingClientRect();if(r.left<box.left-.5||r.right>box.right+.5||r.bottom>box.bottom+.5||a.scrollWidth>a.clientWidth+1)issues.push('action clipped');const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(r.top>=0&&r.bottom<innerHeight&&hit?.closest('a')!==a)issues.push('action intercepted');}
  const title=c.querySelector('h4,h3'),style=getComputedStyle(title);if(title.clientHeight>parseFloat(style.lineHeight)*2+1)issues.push('title over two lines');
  if(c.classList.contains('template-card')){if(c.querySelector('.template-twips')||/\\d+, \\d+ twips/.test(c.textContent))issues.push('technical numbers crowd card');const d=c.querySelector('.template-dims');if(d.scrollHeight>parseFloat(getComputedStyle(d).lineHeight)+1)issues.push('size wrapped');}
 }
 return issues;
}'''
try:
 with sync_playwright() as p:
  for engine in ['chromium','webkit']:
   args={'headless':True}
   if engine=='chromium' and (binary:=os.environ.get('PMD_TEST_CHROMIUM')):args['executable_path']=binary
   b=getattr(p,engine).launch(**args);c=b.new_context(accept_downloads=True);q=c.new_page();q.on('pageerror',lambda e:report['errors'].append(str(e)))
   for width in [320,360,390,412,768,1024,1440,1536]:
    q.set_viewport_size({'width':width,'height':844})
    for theme in ['light','dark']:
     for scale in [1,1.2]:
      q.goto(base+'/pdf-to-pagemaker-7-pmd-converter/');q.evaluate('([t,s])=>{document.documentElement.dataset.theme=t;document.documentElement.style.fontSize=(16*s)+"px"}',[theme,scale]);q.evaluate('document.fonts.ready')
      if width<=920:
       assert q.locator('.preset-block').get_attribute('open') is None
       assert not q.locator('.preset-group').is_visible()
       drop=q.locator('#dropzone').bounding_box();assert drop['y']+drop['height']<844,(width,theme,scale,drop)
       q.locator('.preset-summary').click();q.locator('[data-preset="full"]').click();q.locator('.preset-summary').click()
      issue=q.evaluate(checks);assert not issue,(engine,width,theme,scale,issue)
      # Rebuilt/filtered cards use the same readable layout and real actions.
      for key in ['print','magazine','screen','all']:
       q.locator(f'[data-tpl-filter="{key}"]').click();issue=q.evaluate(checks);assert not issue,(engine,width,theme,scale,key,issue)
      if scale==1:
       q.goto(base+'/pdf-to-pagemaker-7-pmd-converter/');q.evaluate('(t)=>document.documentElement.dataset.theme=t',theme)
       q.screenshot(path=str(OUT/f'{engine}-{width}-{theme}-home.png'))
       q.add_style_tag(content='.topbar{visibility:hidden!important}')
       q.locator('.template-group').first.screenshot(path=str(OUT/f'{engine}-{width}-{theme}-cards.png'))
      report['cases']+=1
   # The stretched title link must not steal the Design action's click.
   q.goto(base+'/pdf-to-pagemaker-7-pmd-converter/');q.locator('.template-design-btn').first.click();q.wait_for_url('**/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?template=a4-portrait');expect(q.locator('#studio-create')).to_be_visible()
   for route in ['/pdf-to-pagemaker-7-pmd-converter/','/pagemaker-7-blank-templates/']:
    q.goto(base+route);q.locator('.tpl-dl-icon-btn').first.scroll_into_view_if_needed()
    with q.expect_download() as dl:q.locator('.tpl-dl-icon-btn').first.click()
    assert Path(dl.value.path()).read_bytes()[:8]==bytes.fromhex('d0cf11e0a1b11ae1')
    assert not q.evaluate(checks)
   b.close();print(engine,'passed',flush=True)
 assert not report['errors'],report['errors']
finally:
 server.shutdown();server.server_close();(OUT/'results.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
