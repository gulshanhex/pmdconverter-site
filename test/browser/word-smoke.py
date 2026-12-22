"""Real browser DOC/DOCX rendering, downloads and all six file handoffs.
Fixtures are generated documents, contain no private user material.
Run after npm run build with a Python environment containing Playwright.
"""
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import base64, json, os, zipfile
ROOT = Path(__file__).resolve().parents[2]
OUT = Path(os.environ.get('PMD_TEST_OUTPUT', str(ROOT / 'work/word-browser')))
OUT.mkdir(parents=True, exist_ok=True)
FIX = ROOT / 'test/fixtures'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args): pass
    def copyfile(self, source, output):
        try: super().copyfile(source, output)
        except (BrokenPipeError, ConnectionResetError): pass
server = None
if os.environ.get('PMD_TEST_BASE'):
    base = os.environ['PMD_TEST_BASE'].rstrip('/')
else:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Quiet, directory=ROOT / 'dist'))
    Thread(target=server.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{server.server_port}'
def ready(page, selector='#status-text'):
    page.wait_for_function('(s) => /Ready:|Ready to convert|limited|corrupt|not a valid|unsupported|could not|missing|invalid|Could not|Unsupported/i.test(document.querySelector(s)?.textContent || "")', arg=selector, timeout=120000)
    return page.locator(selector).inner_text()
def choose(page, path, kind='pdf', method='browse'):
    input_id = '#img-input' if kind == 'image' else '#pdf-input'
    if method == 'browse': page.locator(input_id).set_input_files(path); return
    encoded = base64.b64encode(Path(path).read_bytes()).decode()
    page.evaluate('''({data,name,method}) => {
      const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
      const dt=new DataTransfer();dt.items.add(new File([bytes],name));
      window.dispatchEvent(method==='drop' ? new DragEvent('drop',{dataTransfer:dt,bubbles:true,cancelable:true}) : new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}));
    }''', {'data': encoded, 'name': Path(path).name, 'method': method})
results = {}
try:
 with sync_playwright() as p:
    options = {'args': ['--no-sandbox']}
    if binary := os.environ.get('PMD_TEST_CHROMIUM'):
        options['executable_path'] = binary
    browser = p.chromium.launch(**options)
    context = browser.new_context(viewport={'width':1280,'height':960})
    if os.environ.get('PMD_TEST_OFFLINE') == '1':
        context.add_init_script("Object.defineProperty(navigator,'onLine',{get:()=>false})")
    # Marketing analytics is configured on public pages. Do not execute that
    # external script in a document-conversion test; only its fixed GET is allowed.
    gtm_url = 'https://www.googletagmanager.com/gtm.js?id=GTM-WKGLN767'
    context.route(gtm_url, lambda route: route.abort())
    page = context.new_page()
    errors = []; external = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: external.append(request.url) if not request.url.startswith(base) and not request.url.startswith(('data:', 'blob:')) and not (request.url == gtm_url and request.method == 'GET' and not request.post_data) else None)
    for name, minimum in [('word-acceptance.docx',2), ('word-native.doc',1), ('word-overflow.docx',3)]:
        page.goto(base + '/word-doc-and-docx-to-pagemaker-7-pmd-converter/')
        choose(page, FIX / name)
        status = ready(page)
        assert status.startswith('Ready:'), status
        thumbs = page.locator('.thumb-card').count()
        assert thumbs >= minimum, (name, thumbs)
        page.wait_for_timeout(500)
        page.locator('#preview-canvas').screenshot(path=str(OUT / (name + '-page1.png')))
        raw = page.locator('#preview-canvas').evaluate("canvas=>canvas.toDataURL('image/png').split(',')[1]")
        (OUT/(name+'-page1-raw.png')).write_bytes(base64.b64decode(raw))
        if name == 'word-acceptance.docx':
            page.locator('#next-page-btn').click();page.wait_for_timeout(300)
            page.locator('#preview-canvas').screenshot(path=str(OUT / 'docx-page2.png'))
            raw = page.locator('#preview-canvas').evaluate("canvas=>canvas.toDataURL('image/png').split(',')[1]")
            (OUT/'docx-page2-raw.png').write_bytes(base64.b64decode(raw))
            page.locator('#convert-btn').click()
            expect(page.locator('#results-list li')).to_have_count(2, timeout=120000)
            with page.expect_download() as dl: page.locator('#results-list a[download]').first.click()
            dest=OUT/'word-page.pmd';dl.value.save_as(dest);assert dest.read_bytes()[:8] == bytes.fromhex('d0cf11e0a1b11ae1')
            with page.expect_download() as dl: page.locator('#download-zip-btn').click()
            dest=OUT/'word-pages.zip';dl.value.save_as(dest)
            with zipfile.ZipFile(dest) as z: assert len(z.namelist()) == 2
        results[name] = {'pages': thumbs, 'status': status}
        print(name, thumbs, 'pages', flush=True)
    # Failed files preserve a usable prior preview.
    page.locator('#pdf-input').set_input_files(FIX/'word-acceptance.doc')
    expect(page.locator('#status-text')).to_contain_text('cannot preserve',timeout=60000)
    assert page.locator('.thumb-card').count() >= 3
    page.locator('#pdf-input').set_input_files({'name':'corrupt.docx','mimeType':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','buffer':b'broken'})
    assert 'valid DOCX' in ready(page)
    assert page.locator('.thumb-card').count() >= 3
    page.evaluate('''() => { const dt=new DataTransfer();dt.items.add(new File([new Uint8Array(20*1024*1024+1)],'large.docx')); const input=document.querySelector('#pdf-input');input.files=dt.files;input.dispatchEvent(new Event('change')); }''')
    expect(page.locator('#status-text')).to_contain_text('20 MB',timeout=120000)
    # Actual bytes survive browse/drop/paste routes in all six directions.
    paths={'pdf':'/pdf-to-pagemaker-7-pmd-converter/', 'image':'/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/', 'word':'/word-doc-and-docx-to-pagemaker-7-pmd-converter/'}
    files={'pdf':FIX/'handoff.pdf', 'image':FIX/'handoff.png', 'word':FIX/'word-acceptance.docx'}
    for index,(source,target) in enumerate([('pdf','image'),('pdf','word'),('image','pdf'),('image','word'),('word','pdf'),('word','image')]):
        page.goto(base+paths[source]);choose(page,files[target],source,['browse','drop','paste'][index%3])
        page.wait_for_url(base+paths[target]+'?handoff=1',timeout=15000)
        selector='#img-status-text' if target=='image' else '#status-text'
        status=ready(page,selector)
        assert 'Ready:' in status or 'Ready to convert' in status, (source,target,status)
        results[source+'→'+target]=status
        print(source+'→'+target, 'passed', flush=True)
    # Mixed inputs retain every group as an explicit destination link.
    page.goto(base+'/pdf-to-pagemaker-7-pmd-converter/');page.locator('#pdf-input').set_input_files([files['pdf'],files['image'],files['word']])
    assert ready(page).startswith('Ready:')
    expect(page.locator('#file-handoff-options a')).to_have_count(2)
    # Storage denied: do not navigate or pretend that the transfer succeeded.
    blocked=context.new_page();blocked.add_init_script("Object.defineProperty(window,'indexedDB',{value:undefined})")
    blocked.goto(base+'/pdf-to-pagemaker-7-pmd-converter/');choose(blocked,files['word']);expect(blocked.locator('#status-text')).to_contain_text('storage is unavailable',timeout=10000)
    assert blocked.url == base+'/pdf-to-pagemaker-7-pmd-converter/'
    # Expired cross-tool queues show a recovery message.
    stale=context.new_page();stale.goto(base+'/pdf-to-pagemaker-7-pmd-converter/')
    stale.evaluate('''() => new Promise((resolve,reject)=>{ const req=indexedDB.open('pmd-converter-handoff',1); req.onsuccess=()=>{ const db=req.result;const tx=db.transaction('pending-images','readwrite');tx.objectStore('pending-images').put({createdAt:Date.now()-121000,entries:[new File(['expired'],'old.docx')]},'word');tx.oncomplete=()=>{db.close();resolve()};tx.onerror=()=>reject(tx.error); };req.onerror=()=>reject(req.error); })''')
    stale.goto(base+'/word-doc-and-docx-to-pagemaker-7-pmd-converter/?handoff=1')
    expect(stale.locator('#status-text')).to_contain_text('expired',timeout=10000)
    assert not errors, errors
    assert not external, external
    results['pageErrors']=errors;results['externalDocumentRequests']=external
    browser.close()
finally:
 if server: server.shutdown()
(OUT/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
print(json.dumps(results,ensure_ascii=False))
