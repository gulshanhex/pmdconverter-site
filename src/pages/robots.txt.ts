import type { APIRoute } from 'astro';
import { absolute, preview } from '../config/site';
export const GET: APIRoute = () => new Response(preview
  ? 'User-agent: *\nDisallow: /\n'
  : [
    '# Public search, AI search, user-requested fetches and training crawlers are allowed.',
    '# Wildcard also covers Manus, xAI/Grok, DeepSeek and future/unnamed agents.',
    '# Product names are not invented user-agent tokens. Twitterbot is a link-preview bot, not proof of Grok access.',
    'User-agent: *',
    ...['Googlebot','Googlebot-Image','Googlebot-News','Google-Extended','bingbot',
      'GPTBot','OAI-SearchBot','ChatGPT-User','PerplexityBot','Applebot','Applebot-Extended','ClaudeBot','Claude-SearchBot','Claude-User',
      'MistralAI-User','MistralAI-Index','MistralAI-Training',
      'meta-externalagent','meta-externalfetcher','meta-webindexer','facebookexternalhit','Twitterbot']
      .map(agent => `User-agent: ${agent}`),
    'Allow: /','Disallow: /*?*project=','Disallow: /*?*verify=',
    '',`Sitemap: ${absolute('/sitemap-index.xml')}`,'',
    '# Crawl rules are not authentication and do not guarantee indexing or citations.',
    '# Human and AI-readable site guide: /llms.txt','# Detailed Markdown guide: /llms-full.txt',''
  ].join('\n'),
 {headers:{'Content-Type':'text/plain; charset=utf-8'}});
