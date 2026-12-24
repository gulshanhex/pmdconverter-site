import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const slugs=['install-pagemaker-7-windows-10-11','adobe-pagemaker-7-download-install-hindi','pagemaker-download-install-kaise-kare'];
test('all installation languages have 24 annotated figures and 10 videos with posters',()=>{
 for(const slug of slugs){
  const body=readFileSync('src/content/tutorials/'+slug+'.md','utf8');
  assert.equal([...body.matchAll(/class="media-figure compatibility-figure installation-figure"/g)].length,24);
  const assets=new Set([...body.matchAll(/(?:src|poster)="(\/media\/docs\/pagemaker-installation\/[^"]+)"/g)].map(m=>m[1]));
  assert.equal(assets.size,34);
  for(const asset of assets) assert.ok(existsSync('public'+asset.split('?')[0]),asset);
  assert.equal([...body.matchAll(/<video[^>]*poster="\/media\/docs\/pagemaker-installation\//g)].length,10);
 }
 const c=readFileSync('src/components/site/PageMakerDownload.astro','utf8');
 assert.ok(c.includes('https://github.com/gulshanhex/pmdconverter-site/releases/download/v1.2.1/pm70-install.zip'));
});
