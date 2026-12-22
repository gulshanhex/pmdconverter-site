import type { APIRoute } from 'astro';
import { absolute, brand } from '../config/site';
import { pathFor, publishedEntries } from '../config/editorial';

const escapeXml = (value: string) => value.replace(/[<>&"']/g, c =>
  ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);

export const GET: APIRoute = async () => {
  const [blog, tutorials] = await Promise.all([publishedEntries('blog'), publishedEntries('tutorials')]);
  const entries = [...blog, ...tutorials].sort((a, b) =>
    b.data.published!.getTime() - a.data.published!.getTime() || a.data.slug.localeCompare(b.data.slug));
  const items = entries.map(entry => {
    const url = escapeXml(absolute(pathFor(entry)));
    return `<item><title>${escapeXml(entry.data.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${escapeXml(entry.data.description)}</description><pubDate>${entry.data.published!.toUTCString()}</pubDate></item>`;
  });
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    `<title>${escapeXml(brand)} articles and tutorials</title><link>${escapeXml(absolute('/'))}</link>`,
    '<description>Practical PageMaker 7 guides, PMD conversion and layout tutorials.</description><language>en-IN</language>',
    `<atom:link href="${escapeXml(absolute('/rss.xml'))}" rel="self" type="application/rss+xml"/>`,
    ...items, '</channel></rss>', '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
