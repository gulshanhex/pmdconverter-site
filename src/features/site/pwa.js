export function registerPwa() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
      // PWA support is progressive; conversion remains fully functional without it.
    });
    verifyOnline().then(ok => {
      document.documentElement.dataset.onlineVerified = ok ? 'true' : 'false';
    });
  }, { once: true });
}

export async function verifyOnline() {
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
