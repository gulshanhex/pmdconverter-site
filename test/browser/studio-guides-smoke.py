"""Check newly published Studio tutorials, their real screenshots and internal SEO wiring."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, urljoin
import json
import xml.etree.ElementTree as ET

DIST=Path(__file__).resolve().parents[2]/"dist"
STUDIO="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
class Content(HTMLParser):
    def __init__(self, text):
        super().__init__();self.main=False;self.img=[];self.links=[];self.text=[]
        self.schema=[];self.in_json=False;self.json="";self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="main":self.main=True
        if tag=="script" and a.get("type")=="application/ld+json":self.in_json=True;self.json=""
        if self.main and tag=="a" and a.get("href"):self.links.append(a["href"])
        if self.main and tag=="img":self.img.append(a)
    def handle_endtag(self,tag):
        if tag=="main":self.main=False
        if tag=="script" and self.in_json:self.schema.append(json.loads(self.json));self.in_json=False
    def handle_data(self,data):
        if self.main:self.text.append(data)
        if self.in_json:self.json+=data
def path_file(path):
    f=DIST/path.lstrip("/")
    return f/"index.html" if path.endswith("/") else f
paths={urlparse(e.text).path for e in ET.parse(DIST/"sitemap.xml").findall(".//{*}loc")}
guide_paths={p for p in paths if p.startswith("/tutorials/") and "studio" in p.lower()}
assert "/tutorials/design-studio/" in guide_paths
assert any("phone" in p for p in guide_paths) and any("desktop" in p for p in guide_paths),guide_paths
related_paths={"/blog/design-studio-blank-page-vs-editable-publication/","/blog/adobe-pagemaker-online-vs-design-studio/"}
assert related_paths<=paths
assets=set()
for p in sorted(guide_paths|related_paths):
    content=Content(path_file(p).read_text())
    assert any(urlparse(urljoin(p,x)).path==STUDIO for x in content.links),p
    faq=[s for s in content.schema if s.get("@type")=="FAQPage"]
    assert faq and faq[0]["mainEntity"],p
    visible=" ".join(" ".join(content.text).split())
    for q in faq[0]["mainEntity"]:
        assert " ".join(q["name"].split()) in visible,(p,q["name"])
        assert " ".join(q["acceptedAnswer"]["text"].split()) in visible,(p,q["name"],"answer")
    for img in content.img:
        src=img.get("src","")
        if not src.startswith("/media/docs/"):continue
        assert img.get("alt","").strip(),(p,src)
        assert path_file(src).is_file(),(p,src)
        if "studio-guide-" in src:
            assert src.endswith(".webp"),src
            assert path_file(src).stat().st_size<300*1024,(src,path_file(src).stat().st_size)
            assets.add(src)
    for link in content.links:
        url=urlparse(urljoin(p,link))
        if url.scheme or not url.path.startswith("/"):continue
        assert path_file(url.path).exists(),(p,link)
assert len(assets)==12,assets
print(json.dumps({"studio_tutorials":len(guide_paths),"related_articles":len(related_paths),"optimized_screenshot_assets":len(assets),"faq_and_internal_links":True}))
