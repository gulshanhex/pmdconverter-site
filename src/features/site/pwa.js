export function registerPwa() {
  if (isInstalledRuntime() || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // PWA support is progressive; conversion remains fully functional without it.
    });
    verifyOnline().then(ok => {
      document.documentElement.dataset.onlineVerified = ok ? 'true' : 'false';
    });
  }, { once: true });
}

export function isInstalledRuntime() {
  return ['127.0.0.1','localhost','[::1]'].includes(location.hostname) && document.querySelector('meta[name="pmd-runtime"]')?.content === 'installed';
}

export async function verifyOnline() {
  if (isInstalledRuntime()) return true;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  try {
    const response = await fetch(`/llm.txt?verify=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    return response.ok;
  } catch {
    return false;
  }
}

export function offlineConversionMessage() {
  return 'Internet verification is required before conversion. You can browse the app offline, but reconnect and try again to process files.';
}
