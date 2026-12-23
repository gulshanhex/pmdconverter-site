"""Inspect crawler-facing built titles, descriptions, snippets and visible structured answers."""
from html.parser import HTMLParser
from pathlib import Path
import json
DIST=Path(__file__).resolve().parents[2]/"dist"
BASE="https://pmdconverter.app"
class Doc(HTMLParser):
    def __init__(self,text):
        super().__init__(convert_charrefs=True)
        self.tags=[];self.meta={};self.schemas=[];self.links=[];self.text=[];self.heading={};self.canonical=None;self.stack=[];self.buf=None
        self.feed(text)
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); self.tags.append((tag,a))
        if tag=="meta":
            self.meta[a.get("name") or a.get("property")]=a.get("content")
        elif tag=="link" and a.get("rel")=="canonical": self.canonical=a.get("href")
        if tag=="a": self.links.append(a.get("href"))
        if tag in ("title","h1") or tag=="script" and a.get("type")=="application/ld+json":
            self.buf=[]
            self.buf_tag=tag
    def handle_data(self,data):
        self.text.append(data)
        if self.buf is not None:self.buf.append(data)
    def handle_endtag(self,tag):
        if self.buf is not None and tag==self.buf_tag:
            content="".join(self.buf)
            if tag=="script":self.schemas.append(json.loads(content))
            else:self.heading[tag]=" ".join(content.split())
            self.buf=None
def load(path):
    return Doc((DIST/path.strip("/")/"index.html").read_text())
for ext,version in (("pmd","7"),("pm6","6.0"),("p65","6.5")):
    route=f"/{ext}-to-word-doc-docx-converter/"
    d=load(route)
    assert d.heading["title"].startswith(f"{ext.upper()} to Word Converter Online"),route
    assert d.heading["h1"].startswith(f"{ext.upper()} to Word Converter"),route
    assert f"PageMaker {version}" in d.meta["description"] and f".{ext}" in d.meta["description"],route
    assert d.meta["description"]==d.meta["og:description"]==d.meta["twitter:description"],route
    assert d.heading["title"]==d.meta["og:title"]==d.meta["twitter:title"],route
    assert d.canonical==BASE+route
    types={s["@type"]:s for s in d.schemas}
    assert {"WebApplication","FAQPage","HowTo","BreadcrumbList"} <= types.keys()
    for q in types["FAQPage"]["mainEntity"]:
        assert q["name"] in d.text and q["acceptedAnswer"]["text"] in d.text, q
    assert ".doc" in " ".join(d.text) and "no OCR" in " ".join(d.text)
    assert all(any(t=="div" and a.get("class")==c and "data-nosnippet" in a for t,a in d.tags) for c in ("container topbar-inner","mobile-nav-inner","container")),route
    assert all(f"/{other}-to-word-doc-docx-converter/" in d.links for other in ("pmd","pm6","p65")),route
    image=d.meta["og:image"].removeprefix(BASE+"/")
    assert (DIST/image).is_file()
d=load("/tutorials/install-pagemaker-7-windows-10-11/")
title="How to Download & Install Adobe PageMaker 7.0 on Windows 7, 10, 11"
desc="Learn how to source PageMaker 7.0 safely, check 32/64-bit compatibility on Windows 10 & 11, and install step by step. Need PMD files? Try our PDF to PMD converter."
assert d.heading["title"]==d.heading["h1"]==d.meta["og:title"]==title
assert d.meta["description"]==d.meta["og:description"]==desc
assert "Downloading / Sourcing PageMaker 7.0" in d.text
assert "/pdf-to-pagemaker-7-pmd-converter/" in d.links
assert any(s.get("headline")==title and s.get("description")==desc for s in d.schemas)
assert any("releases/download/v1.2.1/pm70-install.zip" in (href or "") for href in d.links)
print("PASS: all three Word routes + install tutorial metadata, visible FAQ/schema, canonical, links and selective snippet exclusion")
