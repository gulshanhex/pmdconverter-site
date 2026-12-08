import type { APIRoute } from 'astro';
import sharp from 'sharp';
import mark from '../../public/favicon.svg?raw';

export const GET: APIRoute = async () => {
  const bytes = await sharp(Buffer.from(mark)).resize(180, 180).png().toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
};
