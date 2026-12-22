import { reverseAllTools } from '../../../config/reverse-tools';
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import mark from '../../../../public/favicon.svg?raw';
import { publishedEntries, sections, pathFor } from '../../../config/editorial';
import { templatesList } from '../../../data/templates';
import { pageCard } from '../../../config/site';

export async function getStaticPaths() {
  const cards = [
    ...reverseAllTools.map(tool=>[tool.path,tool.label,'PAGEMAKER RECOVERY']),
    ['/', 'PMD Converter: PageMaker Tools', 'TOOLKIT'],
    ['/pdf-to-pagemaker-7-pmd-converter/', 'PDF to PageMaker 7', 'PDF CONVERTER'],
    ['/word-doc-and-docx-to-pagemaker-7-pmd-converter/', 'Word to PageMaker 7', 'DOC / DOCX CONVERTER'],
    ['/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/', 'Image to PageMaker 7', 'CONVERTER'],
    ['/pagemaker-7-blank-templates/', '22 PageMaker 7 Blank Templates', 'TEMPLATES'],
    ['/hi/', 'PageMaker Hindi Guides', 'HINDI'],
    ['/hinglish/', 'PageMaker Hinglish Guides', 'HINGLISH'],
    ['/faq/', 'Frequently Asked Questions', 'FAQ'],
    ['/about/', 'How PMD Converter works', 'ABOUT'],
    ['/privacy/', 'Where your PDF goes', 'PRIVACY'],
    ['/terms/', 'Terms & Conditions', 'TERMS'],
    ['/contribute/', 'Contribute to PMD Converter', 'OPEN SOURCE'],
    ['/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/', 'Create a PageMaker Layout', 'DESIGN STUDIO'],
    ['/404', 'Page not found', '404'],
  ];
  for (const tpl of templatesList) {
    cards.push([tpl.pagePath, `${tpl.name} Blank Template`, tpl.catLabel.toUpperCase()]);
  }
  for (const section of ['blog', 'tutorials'] as const) {
    cards.push([`/${section}/`, sections[section].title, sections[section].label.toUpperCase()]);
    for (const entry of await publishedEntries(section)) {
      cards.push([pathFor(entry), entry.data.cardTitle ?? entry.data.title, section === 'blog' ? 'FIELD NOTES' : 'TUTORIAL']);
    }
  }
  return cards.map(([path, title, label]) => ({
    params: { id: pageCard(path, title).src.split('/').pop()!.replace(/\.png$/, '') },
    props: { title, label },
  }));
}

const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function wrapTitle(title: string, maxChars = 21) {
  const lines: string[] = [];
  for (const word of title.split(/\s+/)) {
    const i = lines.length - 1;
    if (i < 0 || lines[i].length + 1 + word.length > maxChars) lines.push(word);
    else lines[i] += ' ' + word;
  }
  return lines;
}

export const GET: APIRoute = async ({ props }) => {
  const { title, label } = props;
  const lines = wrapTitle(title, 21);
  const longest = Math.max(...lines.map(line => line.length));
  const size = Math.min(62, Math.floor(220 / lines.length), Math.floor(730 / (longest * 0.62)));
  const lineStep = Math.round(size * 1.18);
  const startY = lines.length >= 4 ? 276 : 296;
  const icon = mark.replace('<svg ', '<svg x="68" y="58" width="64" height="64" ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#fff7e8"/>
    <rect x="881" width="319" height="630" fill="#daccef"/>
    <g transform="rotate(8 1065 332)" stroke="#403247" stroke-width="5" stroke-linejoin="round">
      <path d="M940 174h163l52 52v236H940z" fill="#ffcf50"/>
      <path d="M1103 174v52h52" fill="#fff7e8"/>
      <rect x="970" y="256" width="151" height="166" fill="#fff7e8" stroke="#8165a7"/>
      <path d="M989 389l37-55 26 30 28-37 23 62z" fill="#b79fd7" stroke="none"/>
    </g>${icon}
    <g font-family="sans-serif" fill="#382a36"><text x="151" y="102" font-size="37" font-weight="bold">PMD Converter</text>
    <text x="68" y="209" font-size="22" letter-spacing="4">${label}</text>
    ${lines.map((line, i) => `<text x="65" y="${startY + i * lineStep}" font-size="${size}" font-weight="bold">${escape(line)}</text>`).join('')}
    <path d="M68 539h738" stroke="#b8aaac"/><text x="68" y="585" font-size="23">PDF / Adobe PageMaker 7</text></g></svg>`;
  const bytes = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/png' } });
};
