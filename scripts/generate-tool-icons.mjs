import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const directory = new URL('../public/icons/tools/', import.meta.url);
const tools = ['pdf-to-pmd', 'image-to-pmd', 'templates'];
await Promise.all(tools.map(async name => {
  const source = await readFile(new URL(`${name}.svg`, directory));
  const png = await sharp(source, { density: 288 }).resize(192, 192).png().toBuffer();
  await writeFile(new URL(`${name}-192.png`, directory), png);
}));
