import { reversePaths } from './reverse-tools';
import type { AstroIntegration } from 'astro';
import deployment from '../../site.config.json';
import { writeFile } from 'node:fs/promises';
import { canonicalPath } from '../seo/routes.mjs';
import { buildRouteAliases } from '../seo/build.mjs';
import { buildServiceWorker } from '../pwa/build.mjs';

export const brand = 'PMD Converter';
export const githubUrl = 'https://github.com/gulshanhex/pmdconverter';
export const projectOwner = { name: 'Gulshan Kumar', handle: '@gulshanhex', github: 'https://github.com/gulshanhex' } as const;
const configured = new URL(process.env.SITE_ORIGIN || deployment.origin);
if (configured.protocol !== 'https:' || configured.pathname !== '/' || configured.search || configured.hash || configured.username || configured.password) {
  throw new Error('SITE_ORIGIN must be an HTTPS origin without a path, credentials, query or fragment.');
}
export const origin = configured.origin;
export const absolute = (path: string) => new URL(canonicalPath(path), origin).href;
export const preview = process.env.SITE_ENV === 'preview' ||
  (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main'));
export function pageCard(path: string, title: string) {
  const key = canonicalPath(path).split('/').filter(Boolean).join('--') || 'home';
  return { src: `/media/cards/${key}.png`, alt: `${title} · PMD Converter` };
}
export const socialCard = { src: '/media/pmd-converter-og.png', alt: 'PMD Converter logo and PDF, image and design tools' };
export const primaryLinks = [
  { href: '/pdf-to-pagemaker-7-pmd-converter/', label: 'Converter', icon: 'swap' },
  { href: '/pagemaker-7-blank-templates/', label: 'Templates', icon: 'grid' },
  { href: '/tutorials/', label: 'Tutorials', icon: 'doc' },
  { href: '/blog/', label: 'Blog', icon: 'edit-note' },
  { href: '/faq/', label: 'FAQ', icon: 'quiz' },
  { href: '/contribute/', label: 'Contribute', icon: 'doc' },
  { href: '/terms/', label: 'Terms', icon: 'doc' },
] as const;
export const staticPages = ['/', '/pdf-to-pagemaker-7-pmd-converter/', '/word-doc-and-docx-to-pagemaker-7-pmd-converter/', '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/', '/pagemaker-7-blank-templates/', '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/', '/editorial-templates/', '/blog/', '/tutorials/', '/hi/', '/hinglish/', '/faq/', '/about/', '/contribute/', '/privacy/', '/terms/', ...reversePaths];
export const indexableStaticPages = staticPages.filter(path => !['/contribute/', '/privacy/', '/terms/'].includes(path));
export type Crumb = { label: string; path: string };
export type StructuredData = Record<string, unknown>;

// Pages reads this file from the final static directory. Set SITE_ENV=preview
// for manual preview uploads. Hashed Astro chunks are safe to cache long-term.
export const discoveryHeaders: AstroIntegration = {
  name: 'static-delivery-headers',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const lines = [
        '/*',
        '  Referrer-Policy: strict-origin-when-cross-origin',
        '  X-Content-Type-Options: nosniff',
        ...(preview ? ['  X-Robots-Tag: noindex, nofollow'] : []),
        ...[...new Set([...staticPages, '/blog/*', '/tutorials/*', '/pagemaker-7-blank-templates/*', '/robots.txt', '/sitemap.xml', '/sitemap-index.xml', '/rss.xml', '/llms.txt', '/llms.md', '/llms-full.txt', '/version.json', '/search-index.json'])].flatMap(path => [path, '  Cache-Control: no-cache, max-age=0, must-revalidate']),
        '/_astro/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '/sw.js',
        '  Cache-Control: no-cache, max-age=0, must-revalidate',
        '/manifest.webmanifest',
        '  Cache-Control: no-cache, max-age=0, must-revalidate',
        '/llms.txt',
        '  Content-Type: text/plain; charset=utf-8',
        '/llms.md',
        '  Content-Type: text/markdown; charset=utf-8',
        '/llms-full.txt',
        '  Content-Type: text/plain; charset=utf-8',
        '/sitemap-index.xml',
        '  Content-Type: application/xml; charset=utf-8',
        '/favicon*',
        '  Cache-Control: public, max-age=0, must-revalidate',
        '/icons/*',
        '  Cache-Control: public, max-age=0, must-revalidate',
        '/apple-touch-icon.png',
        '  Cache-Control: public, max-age=0, must-revalidate',
        '/assets/*',
        '  Cache-Control: public, max-age=0, must-revalidate',
        '/assets/templates/*',
        '  X-Robots-Tag: noindex, nofollow',
        '/downloads/*',
        '  X-Robots-Tag: noindex, nofollow',
      ];
      await writeFile(new URL('_headers', dir), lines.join('\n') + '\n');
      await buildRouteAliases(dir);
      await buildServiceWorker(dir);
    },
  },
};
