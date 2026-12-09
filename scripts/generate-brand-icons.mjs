import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import sharp from 'sharp';

const files = new URL('../public/', import.meta.url);
const sourcePath = process.env.PMD_LOGO_SOURCE || '/home/ubuntu/upload/file_00000000ed34821180a6e28db2034488.png';
const source = await readFile(sourcePath);
const sourceImage = sharp(source).ensureAlpha();
const sourceMetadata = await sourceImage.metadata();
if (!sourceMetadata.width || !sourceMetadata.height) throw new Error('Uploaded logo has no readable dimensions');
const artworkImage = sourceImage.clone().trim({ background: { r: 0, g: 0, b: 0, alpha: 0 } });

const bg = '#f7ead5';
const square = async (size, logoSize = Math.round(size * 0.86), radius = Math.round(size * 0.16)) => {
  const logo = await artworkImage.clone().resize(logoSize, logoSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/></svg>`);
  return sharp(background).composite([{ input: logo, gravity: 'center' }]).png().toBuffer();
};

await mkdir(new URL('icons/', files), { recursive: true });
await mkdir(new URL('media/', files), { recursive: true });
await copyFile(sourcePath, new URL('media/pmd-converter-logo.png', files));

const icon16 = await square(16, 14, 2);
const icon32 = await square(32, 28, 4);
const icon48 = await square(48, 42, 6);
const icon180 = await square(180, 154, 28);
const icon192 = await square(192, 164, 30);
const icon512 = await square(512, 438, 80);
const maskable = await square(512, 312, 0);

const icoImages = [icon16, icon32, icon48];
const directory = Buffer.alloc(6 + icoImages.length * 16);
directory.writeUInt16LE(0, 0);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(icoImages.length, 4);
let offset = directory.length;
for (let i = 0; i < icoImages.length; i++) {
  const size = [16, 32, 48][i];
  const start = 6 + i * 16;
  directory[start] = size === 256 ? 0 : size;
  directory[start + 1] = size === 256 ? 0 : size;
  directory.writeUInt16LE(1, start + 4);
  directory.writeUInt16LE(32, start + 6);
  directory.writeUInt32LE(icoImages[i].length, start + 8);
  directory.writeUInt32LE(offset, start + 12);
  offset += icoImages[i].length;
}

const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="${bg}"/><image href="data:image/png;base64,${icon48.toString('base64')}" x="8" y="8" width="48" height="48" preserveAspectRatio="xMidYMid meet"/></svg>\n`;
await Promise.all([
  writeFile(new URL('favicon.ico', files), Buffer.concat([directory, ...icoImages])),
  writeFile(new URL('favicon.svg', files), svgIcon),
  writeFile(new URL('icons/icon-16.png', files), icon16),
  writeFile(new URL('icons/icon-32.png', files), icon32),
  writeFile(new URL('icons/icon-180.png', files), icon180),
  writeFile(new URL('apple-touch-icon.png', files), icon180),
  writeFile(new URL('icons/icon-192.png', files), icon192),
  writeFile(new URL('icons/icon-512.png', files), icon512),
  writeFile(new URL('icons/maskable-512.png', files), maskable),
]);
console.log(`Generated exact-logo assets from ${sourcePath} (${sourceMetadata.width}x${sourceMetadata.height})`);
