import { mkdir, readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const files = new URL('../public/', import.meta.url);
const source = await readFile(new URL('favicon.svg', files), 'utf8');
const defs = source.match(/<defs>[\s\S]*<\/defs>/)?.[0] || '';
const artwork = source.match(/<g id="mark"[\s\S]*<\/g>/)?.[0];
if (!artwork) throw new Error('Missing id="mark" group in public/favicon.svg');

const padded = (scale) => {
  const shift = (64 - 64 * scale) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${defs}<rect width="64" height="64" fill="#fff3d8"/><g transform="translate(${shift} ${shift}) scale(${scale})">${artwork}</g></svg>`;
};
const png = (svg, size) => sharp(Buffer.from(svg), { density: 576 }).resize(size, size).png().toBuffer();
await mkdir(new URL('icons/', files), { recursive: true });
const sizes = [16, 32, 48];
const icoImages = await Promise.all(sizes.map(size => png(source, size)));
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
for (let i = 0; i < sizes.length; i++) {
  const start = 6 + i * 16;
  directory[start] = sizes[i];
  directory[start + 1] = sizes[i];
  directory.writeUInt16LE(1, start + 4);
  directory.writeUInt16LE(32, start + 6);
  directory.writeUInt32LE(icoImages[i].length, start + 8);
  directory.writeUInt32LE(offset, start + 12);
  offset += icoImages[i].length;
}
await Promise.all([
  writeFile(new URL('favicon.ico', files), Buffer.concat([directory, ...icoImages])),
  ...[['apple-touch-icon.png', padded(0.87), 180], ['icons/icon-192.png', source, 192], ['icons/icon-512.png', source, 512], ['icons/maskable-512.png', padded(0.61), 512]]
    .map(async ([path, svg, size]) => writeFile(new URL(path, files), await png(svg, size))),
]);
