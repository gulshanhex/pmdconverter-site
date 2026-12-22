const CACHE_PREFIX = 'pmd-converter-offline-';
const activeCache = CACHE_PREFIX + BUILD;
const included = new Set(PRECACHE);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(activeCache);
    try {
      // Fixed app files only: uploaded PDF/image files and generated PMDs never enter this cache.
      for (let i = 0; i < PRECACHE.length; i += 16) {
        const requests = PRECACHE.slice(i, i + 16).map((url) => new Request(url, {
          cache: 'reload',
          credentials: 'same-origin',
        }));
        await cache.addAll(requests);
      }
    } catch (error) {
      await caches.delete(activeCache);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(CACHE_PREFIX) && key !== activeCache) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'PMD_ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});

function cachedPath(url, isNavigation) {
  if (included.has(url.pathname)) return url.pathname;
  if (!isNavigation) return null;
  if (url.pathname.endsWith('/index.html')) {
    const route = url.pathname.slice(0, -'index.html'.length);
    return included.has(route) ? route : null;
  }
  if (!url.pathname.endsWith('/') && included.has(url.pathname + '/')) return url.pathname + '/';
  return null;
}

function navigationResponse(response) {
  // Static hosts may redirect /offline.html or legacy routes to clean URLs.
  // Navigation requests use manual redirects, so a followed-redirect response
  // cannot be returned directly from CacheStorage for those requests.
  return response?.redirected ? new Response(response.body, {
    status: response.status, statusText: response.statusText, headers: response.headers,
  }) : response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const navigation = request.mode === 'navigate';
  const path = cachedPath(url, navigation);
  if (!path && !navigation) return;
  event.respondWith((async () => {
    const cache = await caches.open(activeCache);
    // Refresh HTML on every online navigation so production metadata changes
    // (including canonical URLs) do not remain stuck in an old app cache.
    if (navigation) {
      try {
        return await fetch(request, { cache: 'no-cache' });
      } catch {
        if (path) {
          const cached = await cache.match(path);
          if (cached) return navigationResponse(cached);
        }
        return navigationResponse(await cache.match('/offline.html')) ||
          new Response('Offline. Reconnect to load this page.', { status: 503 });
      }
    }
    if (path) {
      const cached = await cache.match(path);
      if (cached) return cached;
    }
    return fetch(request);
  })());
});
