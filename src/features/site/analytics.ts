declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export function trackAnalyticsEvent(name: string, params: AnalyticsParams = {}) {
  if (!Array.isArray(window.dataLayer)) return;
  window.dataLayer.push({ event: name, ...params });
}

export function initDownloadTracking() {
  document.addEventListener('click', event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const link = target.closest<HTMLAnchorElement>('a[download][href]');
    if (!link) return;

    const url = new URL(link.href, location.href);
    const declaredName = link.getAttribute('download') || '';
    const extension = (declaredName || url.pathname).split('.').pop()?.toLowerCase() || 'unknown';
    const downloadKind = url.pathname.startsWith('/downloads/templates/')
      ? 'blank_template'
      : url.pathname.startsWith('/downloads/publications/')
        ? 'sample_publication'
        : 'generated_file';

    trackAnalyticsEvent('file_download', {
      file_extension: /^[a-z0-9]{1,10}$/.test(extension) ? extension : 'unknown',
      download_kind: downloadKind,
    });
  }, true);
}
