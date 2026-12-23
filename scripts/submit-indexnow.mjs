import { pathToFileURL } from 'node:url';
import { origin, host, sitemap, endpoint, keyEnv, checkKey } from './indexnow-config.mjs';

const headers = { 'User-Agent':'PMDConverter-IndexNow/1.0 (+https://pmdconverter.app/)', 'Cache-Control':'no-cache' };
const request = (fetcher, url, options={}) => fetcher(url, {redirect:'manual',signal:AbortSignal.timeout(30_000),headers,...options});
export function sameHostUrl(value) {
  try {
    const url = new URL(value);
    if (url.origin !== origin || url.username || url.password || url.search || url.hash) return null;
    return url.href;
  } catch { return null; }
}
export function decodeXml(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g,(_,v)=>{
    if(v[0]==='#') {const n=v[1].toLowerCase()==='x'?parseInt(v.slice(2),16):Number(v.slice(1));if(n<=0x10ffff&&n>0)return String.fromCodePoint(n);return '\uFFFD';}
    return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[v];
  });
}
export function parseSitemap(xml) {
  // XML sitemap loc elements have escaped URI strings, never embedded markup.
  // Reject DTDs/entities and anything other than protocol sitemap roots.
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('DTD/entity declarations are not accepted in sitemap input.');
  const body=xml.replace(/<!--[\s\S]*?-->/g,'').replace(/^\uFEFF/,'').replace(/<\?xml[^?]*\?>/i,'').trim();
  const match=body.match(/^<(?:\w+:)?(sitemapindex|urlset)(?:\s[^>]*)?>[\s\S]*<\/(?:\w+:)?\1\s*>$/i);
  if(!match) throw new Error('Response is not an XML sitemap or sitemap index.');
  const kind=match[1].toLowerCase(), row=kind==='sitemapindex'?'sitemap':'url';
  const rowRegex=new RegExp('<(?:\\w+:)?'+row+'(?:\\s[^>]*)?>[\\s\\S]*?<\\/(?:\\w+:)?'+row+'\\s*>','gi');
  const locations=[];
  for(const item of body.matchAll(rowRegex)) {
    const loc=item[0].match(/<(?:\w+:)?loc(?:\s[^>]*)?>([^<]*)<\/(?:\w+:)?loc\s*>/i);
    if(loc) locations.push(decodeXml(loc[1].trim()));
  }
  return { kind, locations };
}
export async function collectSitemapUrls(start=sitemap, fetcher=fetch) {
  const visited=new Set(), pages=new Set(), queue=[start]; let ignored=0;
  while(queue.length) {
    const next=sameHostUrl(queue.shift());
    if(!next) {ignored++;continue;}
    if(visited.has(next))continue;
    if(visited.size>=200)throw new Error('Sitemap recursion safety limit exceeded.');
    visited.add(next);
    const response=await request(fetcher,next);
    if(response.status!==200)throw new Error(`Sitemap GET failed (HTTP ${response.status}).`);
    const {kind, locations}=parseSitemap(await response.text());
    for(const value of locations){
      const url=sameHostUrl(value);
      if(!url){ignored++;continue;}
      if(kind==='sitemapindex')queue.push(url);else pages.add(url);
    }
    if(pages.size>100_000)throw new Error('Sitemap URL safety limit exceeded.');
  }
  if(!pages.size)throw new Error('No same-host URLs found in sitemap.');
  return { urls:[...pages].sort(), sitemapCount:visited.size, ignored };
}
const attributes = tag => Object.fromEntries([...tag.matchAll(/\s+([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(m=>[m[1].toLowerCase(),decodeXml(m[2]??m[3]??m[4])]));
export function isIndexableHtml(url, html, robots='') {
  if (/(?:^|[\s,;:])(?:noindex|none)(?:$|[\s,;])/i.test(robots)) return false;
  const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1];
  if(!head)return false;
  // A sitemap is authoritative for discovery, but verify raw canonical and robots.
  for(const tag of head.matchAll(/<meta\b[^>]*>/gi)){
    const a=attributes(tag[0]);
    if (/^(robots|bingbot|googlebot)$/i.test(a.name||'') && /(?:^|[\s,;])(?:noindex|none)(?:$|[\s,;])/i.test(a.content||''))return false;
  }
  const canonical=[...head.matchAll(/<link\b[^>]*>/gi)].map(m=>attributes(m[0])).filter(a=>(a.rel||'').toLowerCase().split(/\s+/).includes('canonical'));
  if(canonical.length!==1 || !canonical[0].href)return false;
  try { return sameHostUrl(new URL(canonical[0].href,url).href) === url; } catch {return false;}
}
export async function filterIndexable(urls,fetcher=fetch,concurrency=6) {
  const results=new Array(urls.length); let i=0;
  const verify=async()=>{
    while(i<urls.length){
      const index=i++,url=urls[index];
      const response=await request(fetcher,url,{headers:{...headers,Accept:'text/html'}});
      if(response.status===404||response.status===410|| (response.status>=300&&response.status<400)) {results[index]=false;continue;}
      if(response.status!==200)throw new Error(`Canonical page validation failed (HTTP ${response.status}); no submission made.`);
      if(!/text\/html/i.test(response.headers.get('content-type')||'')){results[index]=false;continue;}
      results[index]=isIndexableHtml(url,await response.text(),response.headers.get('x-robots-tag')||'');
    }
  };
  await Promise.all(Array.from({length:Math.min(concurrency,urls.length)},verify));
  const selected=urls.filter((_,idx)=>results[idx]);if(!selected.length)throw new Error('No canonical, indexable HTML URLs remain after validation.');
  return {urls:selected,excluded:urls.length-selected.length};
}
export async function validateProof(key, fetcher=fetch) {
  const location=origin+'/'+key+'.txt';
  let response;
  try {response=await request(fetcher,location);}catch {throw new Error('IndexNow verification file could not be reached. Check deployment and network.');}
  if(response.status!==200 || (await response.text()).trim()!==key)throw new Error(`IndexNow verification file is not accessible or mismatched (HTTP ${response.status}). Deploy the matching build variable first.`);
  return location;
}
export async function submitBatches(urls,key,keyLocation,fetcher=fetch,log=console.log) {
  let accepted=0;
  for(let offset=0;offset<urls.length;offset+=10_000){
    const urlList=urls.slice(offset,offset+10_000);
    let response;
    try {response=await request(fetcher,endpoint,{method:'POST',headers:{...headers,'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host,key,keyLocation,urlList})});}
    catch {throw new Error('IndexNow POST network error; outcome unknown. Check provider status before repeating.');}
    const code=response.status;
    if(code!==200&&code!==202){
      const meanings={400:'Invalid request',403:'Key validation failed',422:'Host or URL/key validation failed',429:'Too many requests; stop and retry later only if appropriate'};
      throw new Error(`IndexNow HTTP ${code}: ${meanings[code]||'Unexpected response'}; accepted before failure: ${accepted}. No automatic retry.`);
    }
    accepted+=urlList.length;
    log(`IndexNow HTTP ${code}: received ${urlList.length} URLs${code===202?' (key validation pending)':''}. Receipt does not guarantee indexing.`);
  }
  return accepted;
}
export async function main(args=process.argv.slice(2),env=process.env,fetcher=fetch,log=console.log) {
  if(args.includes('--help')) {log('Usage: node scripts/submit-indexnow.mjs [--dry-run] [--expect-revision=<deployed SHA>]');return;}
  const unknown=args.filter(a=>a!=='--dry-run'&&!a.startsWith('--expect-revision='));
  if(unknown.length)throw new Error('Unknown option. Use --help.');
  const dryRun=args.includes('--dry-run');
  const key=checkKey(env[keyEnv],!dryRun);
  const expected=args.find(a=>a.startsWith('--expect-revision='))?.split('=')[1];
  if(expected!==undefined){
    if(!/^[0-9a-f]{40}$/i.test(expected))throw new Error('Expected deployment revision must be a full Git SHA.');
    const revisionResponse=await request(fetcher,origin+'/version.json');
    if(revisionResponse.status!==200||(await revisionResponse.json()).revision!==expected)throw new Error('Expected Git revision is not live; no submission made.');
    log('IndexNow: expected production revision verified.');
  }
  const collected=await collectSitemapUrls(sitemap,fetcher);
  const checked=await filterIndexable(collected.urls,fetcher);
  log(`IndexNow ${host}: ${collected.sitemapCount} sitemap files, ${collected.urls.length} unique same-host URLs, ${collected.ignored} invalid/foreign references, ${checked.excluded} noncanonical/nonindexable/non-HTML excluded, ${checked.urls.length} eligible URLs.`);
  const keyLocation=key?await validateProof(key,fetcher):undefined;
  if(keyLocation)log('IndexNow: matching public verification file confirmed (HTTP 200).');
  else log(`IndexNow: ${keyEnv} not configured; proof check skipped in dry-run.`);
  if(dryRun){log('DRY RUN: no IndexNow POST sent.');for(const url of checked.urls)log('  '+url);return {dryRun:true,count:checked.urls.length};}
  const accepted=await submitBatches(checked.urls,key,keyLocation,fetcher,log);
  return {dryRun:false,count:accepted};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  main().catch(error=>{
    // Redact key from any unexpected error; never print URLs that contain proof key.
    const key=process.env[keyEnv];
    const message=String(error?.message??'Unknown failure');
    console.error('IndexNow failed:',key?message.split(key).join('[redacted]'):message);
    process.exitCode=1;
  });
}
