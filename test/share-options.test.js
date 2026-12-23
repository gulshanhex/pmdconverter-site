import test from 'node:test';
import assert from 'node:assert/strict';
import { apps, platformFor, shareGroups, shareData, composerUrl, nativePayload } from '../src/features/site/share-options.mjs';
test('OS recommendations are distinct and keep only relevant device apps',()=>{
  for(const [input,os,app] of [[{platform:'MacIntel',maxTouchPoints:5},'ios','airdrop'],[{platform:'MacIntel'},'mac','airdrop'],[{userAgent:'Linux Android 15'},'android','quickshare'],[{userAgentData:{platform:'Windows'}},'windows','nearby'],[{platform:'Linux x86_64'},'linux','discord']]){
    assert.equal(platformFor(input),os);const groups=shareGroups(os);assert.ok(groups.recommended.includes(app));const all=[...groups.recommended,...groups.more];assert.equal(new Set(all).size,all.length);assert.ok(all.includes('signal'));assert.ok(all.includes('instagram'));assert.ok(all.includes('reddit'));
  }
});
test('canonical sharing strips query, fragments and rejects non-public origins',()=>{
  const d=shareData('https://pmdconverter.app/studio/?draft=private#editor','Test | PMD Converter','hi');assert.equal(d.url,'https://pmdconverter.app/studio/');assert.equal(d.title,'Test');assert.match(d.text,/पर देखें/);assert.equal(shareData('http://localhost:4321/my-draft','test'),null);assert.equal(shareData('https://evil.example/','test'),null);
});
test('web composer parameters encode the canonical URL and no fake app-specific composers',()=>{
  const d=shareData('https://pmdconverter.app/','PDF & Image');for(const [app,settings] of Object.entries(apps)){const href=composerUrl(app,d);assert.equal(Boolean(href),Boolean(settings.direct),app);if(href)assert.match(decodeURIComponent(href),/https:\/\/pmdconverter\.app\//);}
  assert.deepEqual(nativePayload('airdrop',d),{url:d.url});assert.equal(nativePayload('signal',d).url,d.url);
});
