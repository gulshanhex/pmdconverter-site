"""Check newly published Studio tutorials, their real screenshots and internal SEO wiring."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse, urljoin
import json
from PIL import Image
import xml.etree.ElementTree as ET

DIST=Path(__file__).resolve().parents[2]/"dist"
STUDIO="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
MARKERS=json.loads(Path(__file__).with_name("studio-guide-markers.json").read_text())
class Content(HTMLParser):
    def __init__(self, text):
        super().__init__();self.main=False;self.img=[];self.links=[];self.text=[]
        self.schema=[];self.in_json=False;self.json="";self.figures=[];self.figure=None;self.caption=False;self.step=None;self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=="main":self.main=True
        if tag=="script" and a.get("type")=="application/ld+json":self.in_json=True;self.json=""
        if self.main and tag=="a" and a.get("href"):self.links.append(a["href"])
        if self.main and tag=="img":
            self.img.append(a)
            if self.figure is not None:self.figure["img"]=a
        if self.main and tag=="figure" and a.get("data-studio-guide"):
            self.figure={"name":a["data-studio-guide"],"steps":[]}
        if self.figure is not None and tag=="figcaption":self.caption=True
        if self.caption and tag=="li":self.step=""
    def handle_endtag(self,tag):
        if tag=="main":self.main=False
        if tag=="li" and self.step is not None:
            self.figure["steps"].append(" ".join(self.step.split()))
            self.step=None
        if tag=="figcaption":self.caption=False
        if tag=="figure" and self.figure is not None:
            self.figures.append(self.figure);self.figure=None
        if tag=="script" and self.in_json:self.schema.append(json.loads(self.json));self.in_json=False
    def handle_data(self,data):
        if self.main:self.text.append(data)
        if self.in_json:self.json+=data
        if self.step is not None:self.step+=data
def path_file(path):
    f=DIST/path.lstrip("/")
    return f/"index.html" if path.endswith("/") else f
paths={urlparse(e.text).path for e in ET.parse(DIST/"sitemap.xml").findall(".//{*}loc")}
guide_paths={p for p in paths if p.startswith("/tutorials/") and "studio" in p.lower()}
assert "/tutorials/design-studio/" in guide_paths
assert any("phone" in p for p in guide_paths) and any("desktop" in p for p in guide_paths),guide_paths
related_paths={"/blog/design-studio-blank-page-vs-editable-publication/","/blog/adobe-pagemaker-online-vs-design-studio/"}
assert related_paths<=paths
assets=set(); annotated=set()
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
    if p in guide_paths:
        studio_images=[i["src"] for i in content.img if "/media/docs/studio-guide-" in i.get("src","")]
        assert len(studio_images)==len(content.figures),(p,"Each screenshot requires adjacent numbered steps")
        for f in content.figures:
            name=f["name"]; entry=MARKERS[name]; a=f["img"]
            assert a["src"]==f"/media/docs/studio-guide-{name}.webp",(p,name)
            assert f["steps"]==entry["steps"],(p,name,"Marker instructions differ from figure legend")
            assert int(a["width"])==entry["width"] and int(a["height"])==entry["height"],(p,name)
            with Image.open(path_file(a["src"])) as image:
                assert image.size==(entry["width"],entry["height"]),(p,name)
            annotated.add(name)
    for link in content.links:
        url=urlparse(urljoin(p,link))
        if url.scheme or not url.path.startswith("/"):continue
        assert path_file(url.path).exists(),(p,link)
assert len(MARKERS)>=30, len(MARKERS)
assert annotated==set(MARKERS), (set(MARKERS)-annotated,annotated-set(MARKERS))
print(json.dumps({"studio_tutorials":len(guide_paths),"related_articles":len(related_paths),"optimized_screenshot_assets":len(assets),"numbered_screenshots":len(annotated),"all_marker_steps_match":True,"faq_and_internal_links":True}))
