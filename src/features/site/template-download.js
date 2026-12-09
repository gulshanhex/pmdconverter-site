// Some browsers send native download-link requests outside the service worker.
// A normal page fetch uses the precached response, then a Blob triggers the download.
export function initTemplateDownloads() {
  document.addEventListener('click', async (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey || !navigator.serviceWorker?.controller ||
        !(event.target instanceof Element)) return;
    const link = event.target.closest('a[download][href]');
    if (!link) return;
    const file = new URL(link.href);
    if (file.origin !== location.origin || !/^\/downloads\/templates\/[a-z0-9-]+\.pmd$/.test(file.pathname)) return;

    event.preventDefault();
    const trigger = document.createElement('a');
    trigger.download = link.download || file.pathname.split('/').at(-1);
    let objectUrl;
    try {
      const response = await fetch(file.href);
      if (!response.ok) throw new Error('Template unavailable');
      objectUrl = URL.createObjectURL(await response.blob());
      trigger.href = objectUrl;
    } catch {
      trigger.href = file.href;
    }
    document.body.append(trigger);
    // The fallback link points at the original URL; don't intercept our own click.
    trigger.addEventListener('click', (click) => click.stopPropagation(), { once: true });
    trigger.click();
    trigger.remove();
    if (objectUrl) setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  });
}
