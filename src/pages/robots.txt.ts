import type { APIRoute } from 'astro';
import { absolute, preview } from '../config/site';
export const GET: APIRoute = () => new Response(preview
  ? 'User-agent: *\nDisallow: /\n'
  : ['User-agent: *','Allow: /','Disallow: /*?project=','Disallow: /*?verify=','',`Sitemap: ${absolute('/sitemap-index.xml')}`,'','# Human and AI-readable site guide: /llms.txt','# Detailed Markdown guide: /llms.md',''].join('\n'),
 {headers:{'Content-Type':'text/plain; charset=utf-8'}});
