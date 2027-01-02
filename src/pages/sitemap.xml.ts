import type { APIRoute } from 'astro';
import { absolute, indexableStaticPages } from '../config/site';
import { pathFor, publishedEntries } from '../config/editorial';
import { templatesList } from '../data/templates';

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export const GET: APIRoute = async () => {
  const [blog, tutorials] = await Promise.all([
    publishedEntries('blog'),
    publishedEntries('tutorials'),
  ]);

  // Localized articles already emit reciprocal hreflang links in their HTML head.
  // Keep the XML sitemap in its native namespace so Chromium can display its XML tree.
  const urls: { loc: string; lastmod?: string }[] = [
    ...indexableStaticPages.map(path => ({ loc: absolute(path), ...((path === '/' || path === '/faq/' || path === '/about/' || path.includes('-converter/') || path.includes('-file-converter/')) ? {lastmod: '2026-12-22'} : {}) })),
    ...templatesList.map(tpl => ({ loc: absolute(tpl.pagePath) })),
    ...[...tutorials, ...blog].map(entry => ({
      loc: absolute(pathFor(entry)),
      lastmod: isoDay(entry.data.updated ?? entry.data.published!),
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(u => [
      '  <url>',
      `    <loc>${u.loc}</loc>`,
      ...(u.lastmod ? [`    <lastmod>${u.lastmod}</lastmod>`] : []),
      '  </url>',
    ].join('\n')),
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
