import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { parseSitemap, collectSitemapUrls, filterIndexable, isIndexableHtml, submitBatches, validateProof, main } from '../scripts/submit-indexnow.mjs';
import { origin, sitemap, endpoint, host, keyEnv, checkKey } from '../scripts/indexnow-config.mjs';
const key=randomUUID().replaceAll('-','');
const url=p=>origin+p;
const xml=(root,row,paths)=> `<?xml version="1.0"?><${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(p=>`<${row}><loc>${p}</loc></${row}>`).join('')}</${root}>`;
const html=(canonical,meta='')=>`<!doctype html><html><head><link href="${canonical}" rel="canonical">${meta}</head><body>Content</body></html>`;
const response=(body,status=200,headers={})=>new Response(body,{status,headers});
const router=map=>async input=>{
 const result=map.get(input);
 if(!result)throw Error('Unexpected fetch route');
 return typeof result==='function'?result():result.clone();
};
test('IndexNow key validation and sitemap parsing',()=>{
 assert.equal(checkKey(key),key);assert.throws(()=>checkKey('bad/key'));assert.throws(()=>checkKey('short'));assert.equal(checkKey(undefined,false),undefined);
 assert.deepEqual(parseSitemap(xml('urlset','url',[url('/a/'),'https://other.test/a?x=1&amp;y=2'])),{kind:'urlset',locations:[url('/a/'),'https://other.test/a?x=1&y=2']});
 assert.throws(()=>parseSitemap('<!DOCTYPE xml><urlset></urlset>'));
 assert.throws(()=>parseSitemap('<html>error</html>'));
});
test('recursive sitemap deduplicates, excludes foreign and cyclic references',async()=>{
 const child=url('/sitemap.xml'),nested=url('/sitemap-2.xml');
 const map=new Map([[sitemap, response(xml('sitemapindex','sitemap',[child,nested,'https://other.test/sitemap.xml']))],[child,response(xml('urlset','url',[url('/'),url('/a/'),url('/a/'),url('/x?verify=1')]))],[nested,response(xml('sitemapindex','sitemap',[sitemap,child]))]]);
 const result=await collectSitemapUrls(sitemap,router(map));
 assert.deepEqual(result.urls,[url('/'),url('/a/')]);assert.equal(result.sitemapCount,3);assert.equal(result.ignored,2);
});
test('canonical/indexable filter excludes redirects, noindex, noncanonical and non-HTML',async()=>{
 const paths=['/a/','/b/','/c/','/d/','/e/','/f/'].map(url);
 const map=new Map(paths.map(p=>[p,response(html(p),200,{'Content-Type':'text/html'})]));
 map.set(paths[1],response(html(paths[1],'<meta content="noindex, follow" name="robots">'),200,{'Content-Type':'text/html'}));
 map.set(paths[2],response(html(paths[0]),200,{'Content-Type':'text/html'}));
 map.set(paths[3],response('',301,{Location:paths[0]}));
 map.set(paths[4],response('not HTML',200,{'Content-Type':'text/plain'}));
 map.set(paths[5],response(html(paths[5]),200,{'Content-Type':'text/html','X-Robots-Tag':'noindex'}));
 assert.deepEqual(await filterIndexable(paths,router(map)),{urls:[paths[0]],excluded:5});
 assert.ok(isIndexableHtml(paths[0],html(paths[0])));
 assert.equal(isIndexableHtml(paths[0],html(paths[0]),'bingbot: noindex'),false);
});
test('proof must be reachable and match exact key; POST capped at 10,000',async()=>{
 const proof=url('/'+key+'.txt');
 assert.equal(await validateProof(key,async()=>response(key)),proof);
 await assert.rejects(validateProof(key,async()=>response('wrong')),/mismatched/);
 const requested=[];
 const list=Array.from({length:10_001},(_,i)=>url('/page-'+i+'/'));
 const accepted=await submitBatches(list,key,proof,async(u,opts)=>{
  assert.equal(u,endpoint);const body=JSON.parse(opts.body);assert.equal(body.host,host);assert.equal(body.key,key);assert.equal(body.keyLocation,proof);requested.push(body.urlList.length);
  return response(null,requested.length===1?200:202);
 },()=>{});
 assert.equal(accepted,list.length);assert.deepEqual(requested,[10_000,1]);
 await assert.rejects(submitBatches(list,key,proof,async()=>response(null,429),()=>{}),/429/);
});
test('dry-run never posts; invalid proof prevents actual POST',async()=>{
 const target=url('/a/');
 const f=async (u,opts)=>{
  assert.notEqual(opts.method,'POST');
  if(u===sitemap)return response(xml('urlset','url',[target]));
  if(u===target)return response(html(target),200,{'Content-Type':'text/html'});
  if(u===url('/'+key+'.txt'))return response('mismatch');
  throw Error('Unexpected fetch');
 };
 assert.deepEqual(await main(['--dry-run'],{},f,()=>{}),{dryRun:true,count:1});
 await assert.rejects(main([],{[keyEnv]:key},f,()=>{}),/mismatched/);
 await assert.rejects(main([],{},f,()=>{}),/INDEXNOW_KEY_PMD/);
});
