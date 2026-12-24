import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const pairs = [
  ['install-pagemaker-7-windows-10-11', 'pagemaker-7-not-opening-windows-10-11'],
  ['adobe-pagemaker-7-download-install-hindi', 'pagemaker-7-not-opening-windows-10-11-hindi'],
  ['pagemaker-download-install-kaise-kare', 'pagemaker-7-not-opening-windows-10-11-hinglish'],
];

test('standalone troubleshooting guides are linked from installation and reuse six existing illustrations', () => {
  const alternateConfig = readFileSync('src/config/article-languages.ts', 'utf8');
  const blog = readFileSync('src/content/blog/pagemaker-7-dtp-students-after-windows-10-end-of-support.md', 'utf8');
  assert.ok(blog.includes('/tutorials/pagemaker-7-not-opening-windows-10-11/'));
  for (const [install, troubleshoot] of pairs) {
    const guide = readFileSync(resolve('src/content/tutorials', troubleshoot + '.md'), 'utf8');
    const installer = readFileSync(resolve('src/content/tutorials', install + '.md'), 'utf8');
    assert.ok(installer.includes('/tutorials/' + troubleshoot + '/'), install);
    assert.ok(guide.includes('/tutorials/' + install + '/'), troubleshoot);
    assert.ok(alternateConfig.includes('/tutorials/' + troubleshoot + '/'), troubleshoot);
    assert.equal([...guide.matchAll(/^## [1-6]\. /gm)].length, 6, troubleshoot);
    assert.equal([...guide.matchAll(/^## [1-6]\. [^\n]+\n\n- /gm)].length, 6, troubleshoot);
    assert.ok(guide.includes('/blog/pagemaker-7-dtp-students-after-windows-10-end-of-support/'));
    assert.equal([...guide.matchAll(/<figure class="media-figure compatibility-figure">/g)].length, 6, troubleshoot);
    assert.equal([...guide.matchAll(/<video\b[^>]*data-compatibility-loop[^>]*>/g)].length, 5, troubleshoot);
    const assets = [...guide.matchAll(/(?:src|poster)="(\/media\/docs\/pagemaker-compatibility\/[^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(assets).size, 11, troubleshoot);
    for (const asset of assets) assert.ok(existsSync(resolve('public', '.' + asset.split('?')[0])), asset);
  }
});
