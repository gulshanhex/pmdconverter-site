// PMD has its own host and key. Never reuse the LaTeXPreview or another site's key.
export const origin = 'https://pmdconverter.app';
export const host = new URL(origin).hostname;
export const sitemap = origin + '/sitemap-index.xml';
export const endpoint = 'https://api.indexnow.org/indexnow';
export const keyEnv = 'INDEXNOW_KEY_PMD';
export const keyPattern = /^[A-Za-z0-9-]{8,128}$/;
export function checkKey(key, required = true) {
  if (!key && !required) return undefined;
  if (typeof key !== 'string' || !keyPattern.test(key)) {
    throw new Error(`${keyEnv} must contain an IndexNow key of 8–128 letters, digits or hyphens.`);
  }
  return key;
}
