import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const slugs = [
  'install-pagemaker-7-windows-10-11',
  'adobe-pagemaker-7-download-install-hindi',
  'pagemaker-download-install-kaise-kare',
];

test('all three install tutorials include six numbered figures and five silent-loop videos', () => {
  for (const slug of slugs) {
    const body = readFileSync(resolve('src/content/tutorials', slug + '.md'), 'utf8');
    const clips = [...body.matchAll(/<video\b[^>]*data-compatibility-loop[^>]*>/g)].filter(m => m[0].includes("/pagemaker-compatibility/"));
    assert.equal(clips.length, 5, slug);
    for (const [tag] of clips) {
      for (const attr of ['muted', 'loop', 'playsinline', 'controls', 'preload="none"', 'poster=']) {
        assert.ok(tag.includes(attr), slug + ': ' + attr);
      }
    }
    assert.equal([...body.matchAll(/<figure class="media-figure compatibility-figure">/g)].length, 6, slug);
    const assets = [...body.matchAll(/(?:src|poster)="(\/media\/docs\/pagemaker-compatibility\/[^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(assets).size, 11, slug);
    for (const asset of assets) assert.ok(existsSync(resolve('public', '.' + asset.split('?')[0])), asset);
  }
});
