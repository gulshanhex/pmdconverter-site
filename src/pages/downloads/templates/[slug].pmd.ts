import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';
import { blankPublication } from 'pmd-converter/writer';
import { templatesList } from '../../../data/templates';

export function getStaticPaths() {
  return templatesList.map(tpl => ({
    params: { slug: tpl.slug },
    props: { file: tpl.file },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const sourcePath = resolve('public/assets/templates', props.file);
  const raw = new Uint8Array(await readFile(sourcePath));
  const committed = blankPublication(raw);
  return new Response(committed, {
    headers: {
      'Content-Type': 'application/octet-stream',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
};
