/** Run after npm run build. Validate the actual compiled static publication surfaces. */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { isPublicationDue } from '../src/config/publication.mjs';

const dist = 'dist';
const fields = (name, frontmatter) => frontmatter.match(new RegExp('^' + name + ':\\s*["\\\']?([^"\\\'\\n]+)', 'm'))?.[1].trim();
const fileExists = async name => stat(name).then(x => x.isFile(), () => false);
const xml = await readFile(join(dist,'sitemap.xml'),'utf8');
const rss = await readFile(join(dist,'rss.xml'),'utf8');
const index = await readFile(join(dist,'search-index.json'),'utf8');
const guide = await readFile(join(dist,'llms.txt'),'utf8');
const listings = await Promise.all(['blog/index.html','tutorials/index.html','hi/index.html','hinglish/index.html'].map(x => readFile(join(dist,x),'utf8')));
let published=0, queued=0;
async function* walk(dir) {
  for(const child of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,child.name);
    if(child.isDirectory())yield* walk(path);
    else if(path.endsWith('.html'))yield path;
  }
}
const generatedHtml = [];
for await (const path of walk(dist)) generatedHtml.push([path, await readFile(path,'utf8')]);
const cutoff = Date.now();
for (const section of ['blog','tutorials']) for (const name of (await readdir('src/content/'+section)).filter(x=>x.endsWith('.md'))) {
  const content = await readFile('src/content/'+section+'/'+name,'utf8');
  const front = content.split(/^---\s*$/m)[1] ?? '';
  const pubDate = fields('pubDate',front);
  if(!pubDate)continue; // This smoke test targets scheduled entries using the new field.
  const slug=fields('slug',front);
  assert(slug && /^[a-z0-9-]+$/.test(slug),name);
  const route='/'+section+'/'+slug+'/';
  const card=join(dist,'media/cards',section+'--'+slug+'.png');
  const htmlPath=join(dist,route,'index.html');
  const eligible=isPublicationDue({pubDate,draft:fields('draft',front)==='true'},cutoff);
  if(eligible) {
    assert(await fileExists(htmlPath),route+' missing HTML');
    assert(await fileExists(card),route+' missing social card');
    for(const [label,output] of [['sitemap',xml],['RSS',rss],['search',index],['site guide',guide],['listing',listings[section==='blog'?0:1]]])
      assert(output.includes(route),route+' missing '+label);
    const html=await readFile(htmlPath,'utf8');
    const faqJson=[...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      .map(match=>JSON.parse(match[1])).filter(entity=>entity['@type']==='FAQPage');
    if(/^faqs:/m.test(front)) {
      assert.equal(faqJson.length,1,route+' FAQPage count');
      assert.equal(faqJson[0].mainEntity.length,4,route+' FAQ entries');
      assert.equal((html.match(/class="article-faq"/g)||[]).length,4,route+' visible FAQ sections');
      assert((html.match(/<h3(?:\s[^>]*)?>/g)||[]).length>=4,route+' FAQ headings');
    }
    published++;
  } else {
    assert(!await fileExists(htmlPath),route+' prematurely generated');
    assert(!await fileExists(card),route+' prematurely generated social card');
    for(const [label,output] of [['sitemap',xml],['RSS',rss],['search',index],['site guide',guide],...generatedHtml])
      assert(!output.includes(route),route+' leaked to '+label);
    queued++;
  }
}
console.log(JSON.stringify({published,queued,cutoff:new Date(cutoff).toISOString(),surfaces:'HTML, social cards, sitemap, RSS, search, site guide, listings and related links'}));
