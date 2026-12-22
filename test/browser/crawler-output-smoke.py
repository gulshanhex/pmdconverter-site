"""Assert the crawler sees current tools without JavaScript or service workers."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from urllib.robotparser import RobotFileParser
import json,re,xml.etree.ElementTree as ET
DIST=Path(__file__).resolve().parents[2]/'dist'
ORIGIN='https://pmdconverter.app'
tools=['/pdf-to-pagemaker-7-pmd-converter/','/word-doc-and-docx-to-pagemaker-7-pmd-converter/','/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/']
tools += [f'/{ext}-to-{out}/' for ext in ['pmd','pm6','p65'] for out in ['pdf-converter','word-doc-docx-converter','image-jpg-png-svg-converter']]
class RawPage(HTMLParser):
 def __init__(self,source):
  super().__init__(); self.region=None;self.links={r:set() for r in ['header','main','footer']};self.alternates={};self.cards=[];self.schemas=[];self.script=None;self.feed(source)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag in self.links and (tag!='header' or self.region is None):self.region=tag
  if tag=='a' and a.get('href') and self.region:self.links[self.region].add(a['href'])
  if tag=='a' and 'toolkit-card' in a.get('class','').split():self.cards.append(a['href'])
  if tag=='link' and a.get('hreflang'):self.alternates[a['hreflang']]=a['href']
  if tag=='script' and a.get('type')=='application/ld+json':self.script=''
 def handle_data(self,data):
  if self.script is not None:self.script+=data
 def handle_endtag(self,tag):
  if tag=='script' and self.script is not None:self.schemas.append(json.loads(self.script));self.script=None
def html(path):return (DIST/path.strip('/')/'index.html').read_text()
home=RawPage(html('/'))
assert len(home.cards)==15
for tool in tools:
 assert tool in home.cards
 for region in ['header','footer']:assert tool in home.links[region],(region,tool)
 page=RawPage(html(tool))
 for typ in ['WebApplication','HowTo','FAQPage','BreadcrumbList']:
  assert any(s['@type']==typ for s in page.schemas),(tool,typ)
 assert next(s for s in page.schemas if s['@type']=='WebApplication')['featureList']
 assert len(next(s for s in page.schemas if s['@type']=='HowTo')['step'])==4
for typ in ['WebApplication','FAQPage','ItemList']:assert any(s['@type']==typ for s in home.schemas)
for ext in ['.pmd','.pm6','.p65']:
 assert ext in html('/').lower() and ext in html('/faq/').lower()
urls={e.text for e in ET.parse(DIST/'sitemap.xml').findall('.//{*}loc')}
assert {ORIGIN+t for t in tools+['/hi/','/hinglish/','/faq/','/tutorials/','/pagemaker-7-blank-templates/']}<=urls
for name in ['llms.txt','llms-full.txt']:
 content=(DIST/name).read_text()
 for t in tools:assert ORIGIN+t in content,(name,t)
 for ext in ['.pmd','.pm6','.p65']:assert ext in content.lower()
 assert 'not supported' in content
for agent in ['Googlebot','GPTBot','OAI-SearchBot','Google-Extended','PerplexityBot','ClaudeBot','Applebot-Extended']:
 robots=RobotFileParser();robots.parse((DIST/'robots.txt').read_text().splitlines())
 assert all(robots.can_fetch(agent,ORIGIN+p) for p in tools+['/','/sitemap.xml','/llms.txt','/llms-full.txt'])
translation_paths=['/tutorials/install-pagemaker-7-windows-10-11/','/tutorials/adobe-pagemaker-7-download-install-hindi/','/tutorials/pagemaker-download-install-kaise-kare/']
expected=dict(zip(['en','hi','hi-Latn','x-default'],[ORIGIN+p for p in translation_paths+[translation_paths[0]]]))
for path in translation_paths:assert RawPage(html(path)).alternates==expected,path
headers=(DIST/'_headers').read_text()
for path in ['/','/robots.txt','/sitemap.xml','/sitemap-index.xml','/llms.txt','/llms-full.txt']+tools:
 assert path+'\n  Cache-Control: no-cache, max-age=0, must-revalidate' in headers,path
assert 'cache: \'no-cache\'' in (DIST/'sw.js').read_text()
print(json.dumps({'raw_home_cards':len(home.cards),'static_converter_links':len(tools),'sitemap_urls':len(urls),'reciprocal_translation_pages':3,'crawler_user_agents':7,'verified_tool_schema_types':4}))
