import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

// The committed vector is the only source. No upload path or machine font needed.
const files = new URL('../public/', import.meta.url);
const source = await readFile(new URL('favicon.svg', files));
await mkdir(new URL('icons/', files), { recursive: true });
const sizes = [16, 32, 48, 180, 192, 512];
const icons = await Promise.all(sizes.map(size => sharp(source).resize(size, size).png().toBuffer()));
await Promise.all(sizes.map((size, i) => writeFile(new URL(`icons/icon-${size}.png`, files), icons[i])));
await writeFile(new URL('apple-touch-icon.png', files), icons[3]);
const maskable = await sharp({ create: { width: 512, height: 512, channels: 4, background: '#4a2057' } })
  .composite([{ input: await sharp(source).resize(352, 352).png().toBuffer(), gravity: 'center' }]).png().toBuffer();
await writeFile(new URL('icons/maskable-512.png', files), maskable);
const directory = Buffer.alloc(6 + 3 * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(3, 4);
let offset = directory.length;
for (let i = 0; i < 3; i++) {
  const start = 6 + i * 16;
  directory[start] = directory[start + 1] = sizes[i];
  directory.writeUInt16LE(1, start + 4);
  directory.writeUInt16LE(32, start + 6);
  directory.writeUInt32LE(icons[i].length, start + 8);
  directory.writeUInt32LE(offset, start + 12);
  offset += icons[i].length;
}
await writeFile(new URL('favicon.ico', files), Buffer.concat([directory, ...icons.slice(0, 3)]));
console.log('Generated vector P/arrow icons: 16, 32, 48, 180, 192, 512 and maskable.');
