import type { APIRoute } from 'astro';
import { absolute, preview } from '../config/site';

export const GET: APIRoute = () => {
  const body = preview
    ? ['User-agent: *', 'Disallow: /', ''].join('\n')
    : [
        'User-agent: *',
        'Allow: /',
        '',
        '# AI-readable site context',
        `Manus: ${absolute('/llm.txt')}`,
        `LLM: ${absolute('/llm.txt')}`,
        `Sitemap: ${absolute('/sitemap.xml')}`,
        '',
      ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
