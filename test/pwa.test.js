import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const manifest = JSON.parse(await readFile(new URL('../public/manifest.webmanifest', import.meta.url)));
const worker = await readFile(new URL('../src/pwa/service-worker.js', import.meta.url), 'utf8');
const base = 'https://converter.example';
const precache = ['/', '/image-to-pmd/', '/assets/pdfjs/pdf.worker.mjs', '/offline.html'];
const cacheName = 'pmd-converter-offline-unit';

function simulate({ failInstall = false, online = false } = {}) {
  const listeners = {};
  const cached = new Map();
  const removed = [];
  let skipWaiting = false;
  const cache = {
    async addAll(requests) {
      if (failInstall) throw new Error('network');
      for (const request of requests) cached.set(new URL(request.url).pathname, new Response(request.url));
    },
    async match(key) { return cached.get(key); },
  };
  runInNewContext(worker, {
    BUILD: 'unit', PRECACHE: precache, URL, Response,
    Request: class { constructor(path) { this.url = new URL(path, base).href; } },
    self: {
      location: new URL(base),
      addEventListener(name, callback) { listeners[name] = callback; },
      clients: { async claim() {} },
      async skipWaiting() { skipWaiting = true; },
    },
    caches: {
      async open(name) { assert.equal(name, cacheName); return cache; },
      async keys() { return [cacheName, 'pmd-converter-offline-old', 'another-app']; },
      async delete(name) { removed.push(name); },
    },
    async fetch(request) { if (online) return new Response('Live: ' + request.url); throw new Error('offline'); },
  });
  return {
    dispatch(type, data = {}) {
      let result;
      listeners[type]({ ...data, waitUntil(value) { result = value; }, respondWith(value) { result = value; } });
      return result;
    },
    removed, cached,
    hasReloadApproval: () => skipWaiting,
  };
}

function request(path, { method = 'GET', mode = 'navigate' } = {}) {
  return { url: new URL(path, base).href, method, mode, headers: new Headers() };
}

test('install manifest uses a stable standalone identity and correctly sized PNG artwork', async () => {
  assert.equal(manifest.id, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
  const shortcuts = manifest.shortcuts.flatMap(shortcut => shortcut.icons);
  assert.equal(new Set(shortcuts.map(icon => icon.src)).size, manifest.shortcuts.length);
  for (const icon of [...manifest.icons, ...shortcuts]) {
    const png = await readFile(new URL('../public' + icon.src, import.meta.url));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.equal(png.readUInt32BE(16) + 'x' + png.readUInt32BE(20), icon.sizes);
  }
});

test('offline worker handles converter routes but does not cache user traffic', async () => {
  const app = simulate();
  await app.dispatch('install');
  assert.deepEqual([...app.cached.keys()], precache);
  assert.equal(await (await app.dispatch('fetch', { request: request('/image-to-pmd?from=menu') })).text(), base + '/image-to-pmd/');
  assert.equal(await (await app.dispatch('fetch', { request: request('/editorial/') })).text(), base + '/offline.html');
  assert.equal(app.dispatch('fetch', { request: request('/anything', { method: 'POST' }) }), undefined);
  assert.equal(app.dispatch('fetch', { request: request('https://external.example/', { mode: 'cors' }) }), undefined);
  assert.equal(app.dispatch('fetch', { request: request('/user-file.pdf', { mode: 'same-origin' }) }), undefined);
  assert.equal(app.hasReloadApproval(), false);
  await app.dispatch('message', { data: { type: 'PMD_ACTIVATE_UPDATE' } });
  assert.equal(app.hasReloadApproval(), true);
  await app.dispatch('activate');
  assert.deepEqual(app.removed, ['pmd-converter-offline-old']);
});

test('online navigation fetches current HTML instead of an outdated cached canonical', async () => {
  const app = simulate({ online: true });
  await app.dispatch('install');
  const page = await app.dispatch('fetch', { request: request('/') });
  assert.equal(await page.text(), 'Live: ' + base + '/');
  const offlineApp = simulate();
  await offlineApp.dispatch('install');
  const fallback = await offlineApp.dispatch('fetch', { request: request('/') });
  assert.equal(await fallback.text(), base + '/');
});

test('partial cache is deleted when first install fails', async () => {
  const app = simulate({ failInstall: true });
  await assert.rejects(app.dispatch('install'), /network/);
  assert.deepEqual(app.removed, [cacheName]);
});

test('host clean-URL redirects stay usable for cached navigation and offline fallback', async () => {
  const app = simulate();
  for (const [cached, path] of [['/image-to-pmd/', '/image-to-pmd/'], ['/offline.html', '/about/']]) {
    const response = new Response('<h1>Cached page</h1>', { headers: { 'Content-Type': 'text/html' } });
    Object.defineProperty(response, 'redirected', { value: true });
    app.cached.set(cached, response);
    const result = await app.dispatch('fetch', { request: request(path) });
    assert.equal(response.redirected, true);
    assert.equal(result.redirected, false);
    assert.equal(result.headers.get('Content-Type'), 'text/html');
    assert.equal(await result.text(), '<h1>Cached page</h1>');
  }
});
