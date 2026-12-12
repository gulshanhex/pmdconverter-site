"""Audit the complete static output after npm run build. No third-party packages required."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json,re
ROOT=Path(__file__).resolve().parents[2];DIST=ROOT/'dist'
class Page(HTMLParser):
 def __init__(self,html):
  super().__init__();self.meta={};self.canonical=None;self.title='';self.istitle=False;self.isjson=False;self.json='';self.schemas=[];self.links=[];self.feed(html)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta':self.meta[a.get('name')or a.get('property')]=a.get('content','')
  if tag=='link'and a.get('rel')=='canonical':self.canonical=a.get('href')
  if tag=='title':self.istitle=True
  if tag=='a'and a.get('href'):self.links.append(a['href'])
  if tag=='script'and a.get('type')=='application/ld+json':self.isjson=True;self.json=''
 def handle_data(self,data):
  if self.istitle:self.title+=data
  if self.isjson:self.json+=data
 def handle_endtag(self,tag):
  if tag=='title':self.istitle=False
  if tag=='script'and self.isjson:self.schemas.append(json.loads(self.json));self.isjson=False

def local(path):
 file=DIST/path.lstrip('/')
 return file/'index.html'if path.endswith('/')else file
urls=[e.text for e in ET.parse(DIST/'sitemap.xml').findall('.//{*}loc')]
assert urls and len(urls)==len(set(urls));origin=urlparse(urls[0]).netloc
old_pdf='/pdf-to-pagemaker-7-converter/'
new_pdf='/pdf-to-pagemaker-7-pmd-converter/'
paths={urlparse(url).path for url in urls}
assert new_pdf in paths and old_pdf not in paths
for url in urls:
 path=urlparse(url).path;page=Page(local(path).read_text());assert page.canonical==url,(path,page.canonical,url)
 assert page.title and page.meta.get('description')and'noindex'not in page.meta.get('robots',''),path
 for key in ['og:title','og:description','og:image','og:url','twitter:card','twitter:title','twitter:description','twitter:image']:assert page.meta.get(key),(path,key)
 assert local(urlparse(page.meta['og:image']).path).is_file(),(path,page.meta['og:image'])
 assert any(d.get('@type')=='WebPage'for d in page.schemas),path
 for href in page.links:
  u=urlparse(href)
  if u.scheme and u.netloc!=origin:continue
  assert not u.path.startswith(old_pdf) and u.path!=old_pdf.rstrip('/'),(path,href)
  if u.path.startswith('/'):assert local(u.path).is_file(),(path,href)
 assert not path.startswith(('/templates/','/studio/','/image-to-pmd/')),path
index=ET.parse(DIST/'sitemap-index.xml');assert index.findall('.//{*}loc')[0].text.endswith('/sitemap.xml')
robots=(DIST/'robots.txt').read_text();assert 'Allow: /'in robots and'Sitemap:'in robots and'Manus:'not in robots and'LLM:'not in robots
for name in ['llms.txt','llms.md','llms-full.txt']:assert (DIST/name).read_text().startswith('# PMD Converter')
assert '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'in(DIST/'llms.txt').read_text();assert (DIST/'_redirects').read_text().count('301')>=15
redirects=(DIST/'_redirects').read_text().splitlines()
for alias in [old_pdf,'/pdf-to-pmd/','/pdf-to-pmd-converter/']:
 for source in [alias,alias.rstrip('/'),alias+'index.html']:
  assert f'{source} {new_pdf} 301' in redirects,source
assert new_pdf in {shortcut['url'] for shortcut in json.loads((DIST/'manifest.webmanifest').read_text())['shortcuts']}
assert f'"{new_pdf}"' in (DIST/'sw.js').read_text().splitlines()[2]
print(json.dumps({'canonical_pages_audited':len(urls),'metadata_schema_social_images_links':True,'sitemap_index_robots_llms':True,'descriptive_routes_and_legacy_redirects':True,'origin':origin}))
