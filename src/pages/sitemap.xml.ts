import type { APIRoute } from 'astro';
import { articleAlternates, type LanguageAlternate } from '../config/article-languages';
import { absolute, staticPages } from '../config/site';
import { pathFor, publishedEntries } from '../config/editorial';
import { templatesList } from '../data/templates';

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

export const GET: APIRoute = async () => {
  const [blog, tutorials] = await Promise.all([
    publishedEntries('blog'),
    publishedEntries('tutorials'),
  ]);

  const urls: { loc: string; lastmod?: string; alternates?: LanguageAlternate[] }[] = [
    ...staticPages.map(path => ({ loc: absolute(path), ...((path === '/' || path === '/faq/' || path === '/about/' || path.includes('-converter/') || path.includes('-file-converter/')) ? {lastmod: '2026-12-22'} : {}) })),
    ...templatesList.map(tpl => ({ loc: absolute(tpl.pagePath) })),
    ...[...tutorials, ...blog].map(entry => ({
      loc: absolute(pathFor(entry)),
      lastmod: isoDay(entry.data.updated ?? entry.data.published!),
      alternates: articleAlternates(pathFor(entry)),
    })),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls.map(u => [
      '  <url>',
      `    <loc>${u.loc}</loc>`,
      ...(u.alternates ?? []).map(a => `    <xhtml:link rel="alternate" hreflang="${a.language}" href="${absolute(a.path)}" />`),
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
