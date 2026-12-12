"""Validate built public bot policy and useful, complete AI documentation."""
from pathlib import Path
from urllib.robotparser import RobotFileParser
import json
root=Path(__file__).resolve().parents[2]/'dist'
robots=(root/'robots.txt').read_text();policy=RobotFileParser();policy.parse(robots.splitlines())
agents=['Googlebot','Googlebot-Image','Googlebot-News','Google-Extended','bingbot','GPTBot','OAI-SearchBot','ChatGPT-User','ClaudeBot','Claude-SearchBot','Claude-User','MistralAI-User','MistralAI-Index','MistralAI-Training','meta-externalagent','meta-externalfetcher','meta-webindexer','facebookexternalhit','Twitterbot','Manus','Grok','DeepSeekBot','UnlistedFutureCrawler']
for agent in agents:
 for route in ['/','/word-doc-and-docx-to-pagemaker-7-pmd-converter/','/llms.txt','/llms.md','/llms-full.txt','/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/']:
  assert policy.can_fetch(agent,'https://example.test'+route),(agent,route)
assert 'Disallow: /*?*project=' in robots and 'Disallow: /*?*verify=' in robots
guide=(root/'llms.md').read_text();assert guide==(root/'llms-full.txt').read_text()
for section in ['Choose the correct tool','PDF to PMD: complete workflow','Word DOC/DOCX to PMD: complete workflow','Image to PMD: complete workflow','Design Studio: build an editable layout','CLI installation and automation','JavaScript integration','Independent Python installation, CLI and API','FAQs and troubleshooting','Website FAQ reference','Template reference','Public page index']:
 assert '## '+section in guide,section
assert guide.count('### ')>=25
assert guide.count('twips.')>=22
assert 'Generated files and all bundled templates have been tested and confirmed to open natively in Adobe PageMaker 7.' in guide
assert 'Detailed' in (root/'llms.txt').read_text() or 'Full Markdown guide' in (root/'llms.txt').read_text()
print(json.dumps({'bot_names_checked':len(agents),'public_routes_per_agent':6,'guide_bytes':len(guide.encode()),'faq_answers':guide.count('### '),'templates':22}))
