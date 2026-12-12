"""Audit the complete static output after npm run build. No third-party packages required."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse
import xml.etree.ElementTree as ET
import json,re
ROOT=Path(__file__).resolve().parents[2];DIST=ROOT/'dist'
class Page(HTMLParser):
 def __init__(self,html):
  super().__init__();self.meta={};self.canonical=None;self.title='';self.istitle=False;self.isjson=False;self.json='';self.schemas=[];self.links=[];self.visible=[];self.skip=False;self.feed(html)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='meta':self.meta[a.get('name')or a.get('property')]=a.get('content','')
  if tag=='link'and a.get('rel')=='canonical':self.canonical=a.get('href')
  if tag in {'script','style','template'}:self.skip=True
  if tag=='title':self.istitle=True
  if tag=='a'and a.get('href'):self.links.append(a['href'])
  if tag=='script'and a.get('type')=='application/ld+json':self.isjson=True;self.json=''
 def handle_data(self,data):
  if not self.skip:self.visible.append(data)
  if self.istitle:self.title+=data
  if self.isjson:self.json+=data
 def handle_endtag(self,tag):
  if tag in {'script','style','template'}:self.skip=False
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
unique_descriptions=set();unique_keyword_sets=set()
faq_count=0
for url in urls:
 path=urlparse(url).path;page=Page(local(path).read_text());assert page.canonical==url,(path,page.canonical,url)
 assert page.title and page.meta.get('description')and'noindex'not in page.meta.get('robots',''),path
 terms=page.meta.get('keywords','').split(', ')
 assert len(terms)>=5 and len(set(term.casefold() for term in terms))==len(terms),path
 assert page.meta['description'] not in unique_descriptions,path
 unique_descriptions.add(page.meta['description'])
 assert tuple(terms) not in unique_keyword_sets,path
 unique_keyword_sets.add(tuple(terms))
 pages=[d for d in page.schemas if d.get('@type')=='WebPage']
 assert len(pages)==1 and pages[0]['keywords']==terms and pages[0]['url']==url,path
 faq=[d for d in page.schemas if d.get('@type')=='FAQPage']
 assert len(faq)<=1,path
 if faq:
  faq_count+=1
  visible=' '.join(' '.join(page.visible).split())
  for q in faq[0]['mainEntity']:
   assert ' '.join(q['name'].split()) in visible,(path,q['name'])
 if path=='/':assert len(terms)>100 and terms[0]=='PMD Converter'
 if path in (new_pdf,'/word-doc-and-docx-to-pagemaker-7-pmd-converter/','/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/','/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/'):
  apps=[d for d in page.schemas if d.get('@type') in {'WebApplication','SoftwareApplication'}]
  assert len(apps)==1 and apps[0]['offers']['price']==0 and apps[0]['url']==url,path
 for key in ['og:locale','og:title','og:description','og:image','og:url','twitter:card','twitter:title','twitter:description','twitter:image']:assert page.meta.get(key),(path,key)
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
print(json.dumps({'canonical_pages_audited':len(urls),'metadata_schema_social_images_links':True,'sitemap_index_robots_llms':True,'descriptive_routes_and_legacy_redirects':True,'origin':origin,'keyword_sets':len(unique_keyword_sets),'faq_pages':faq_count}))
