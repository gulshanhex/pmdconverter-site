import type { AstroIntegration } from 'astro';
import { writeFile } from 'node:fs/promises';
import { buildServiceWorker } from '../pwa/build.mjs';

export const brand = 'PMD Converter';
const configured = new URL(process.env.SITE_ORIGIN || 'https://pmdconverter.app');
if (configured.protocol !== 'https:' || configured.pathname !== '/' || configured.search || configured.hash || configured.username || configured.password) {
  throw new Error('SITE_ORIGIN must be an HTTPS origin without a path, credentials, query or fragment.');
}
export const origin = configured.origin;
export const absolute = (path: string) => new URL(path, origin).href;
export const preview = process.env.SITE_ENV === 'preview' ||
  (process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH !== (process.env.PRODUCTION_BRANCH || 'main'));
export function pageCard(path: string, title: string) {
  const key = path.split('/').filter(Boolean).join('--') || 'home';
  return { src: `/media/cards/${key}.png`, alt: `${title} · PMD Converter` };
}
export const socialCard = { src: '/media/pmd-converter-og.png', alt: 'PMD Converter logo and PDF, DOC, IMG conversion tools' };
export const primaryLinks = [
  { href: '/#converter-app', label: 'Converter', icon: 'swap' },
  { href: '/templates/', label: 'Templates', icon: 'grid' },
  { href: '/tutorials/', label: 'Tutorials', icon: 'doc' },
  { href: '/blog/', label: 'Blog', icon: 'edit-note' },
  { href: '/faq/', label: 'FAQ', icon: 'quiz' },
  { href: '/contribute/', label: 'Contribute', icon: 'doc' },
  { href: '/terms/', label: 'Terms', icon: 'doc' },
] as const;
export const staticPages = ['/', '/image-to-pmd/', '/templates/', '/studio/', '/blog/', '/tutorials/', '/faq/', '/about/', '/contribute/', '/privacy/', '/terms/'];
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
        '/_astro/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '/sw.js',
        '  Cache-Control: no-cache, max-age=0, must-revalidate',
        '/manifest.webmanifest',
        '  Cache-Control: no-cache, max-age=0, must-revalidate',
        '/assets/*',
        '  Cache-Control: public, max-age=0, must-revalidate',
      ];
      await writeFile(new URL('_headers', dir), lines.join('\n') + '\n');
      await buildServiceWorker(dir);
    },
  },
};
