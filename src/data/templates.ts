import { TEMPLATE_CATALOG, TEMPLATE_CATEGORIES, TEMPLATE_USE_CASES } from '../features/converter/template-catalog.js';
import { computePlacementAndMargins, twipsToIn, twipsToMm } from 'pmd-converter/geometry';

export type TemplateCategory = keyof typeof TEMPLATE_CATEGORIES;

export interface TemplateEntry {
  slug: string;
  file: string;
  name: string;
  cat: TemplateCategory;
  catLabel: string;
  w: number;
  h: number;
  mmW: string;
  mmH: string;
  inW: string;
  inH: string;
  ptW: string;
  ptH: string;
  orientation: 'Portrait' | 'Landscape' | 'Square';
  pagemakerMode: 'Tall' | 'Wide';
  downloadHref: string;
  downloadFilename: string;
  pagePath: string;
  summary: string;
  whereUsed: string[];
  whyProvided: string[];
  faqs: { q: string; a: string }[];
  marginPct: { left: number; right: number; top: number; bottom: number };
}

const USE_CASES_BY_CAT: Record<TemplateCategory, (name: string) => string[]> = {
  print: name => [
    `Print-shop and office layouts sized to exact ${name} PageMaker 7 document bounds.`,
    'Starting clean one-page publications in Adobe PageMaker 7 without re-entering Document Setup dimensions.',
    'Matching white PDF separator or cover pages during multi-page PDF-to-PMD batch conversion.',
  ],
  magazine: name => [
    `Editorial trim sheets, periodical layouts, and specialty booklet plates matching ${name}.`,
    'Commercial print workflows requiring exact PageMaker 7 twip dimensions from the supplied preset corpus.',
    'Clean 28 KB blank pages when converting multi-page editorial proofs that contain empty spacer sheets.',
  ],
  screen: name => [
    `Static 4:3 or landscape screen canvases and storyboard plates sized to ${name}.`,
    'Preparing fixed-aspect visual mockups, presentation frames, or still TV title-card overlays inside PageMaker 7.',
    'Auto-matching blank landscape PDF slides to native 28,160-byte PageMaker publications.',
  ],
};

function extraWhereUsed(slug: string, summary: string): string[] {
  if (slug === 'ntsc-video-648x486' || slug === 'pal-video-768x576') {
    return [
      summary,
      'Still broadcast title cards, lower-third caption plates, and static 4:3 overlay graphics exported from PageMaker 7.',
      'Important: PageMaker 7 creates static page layouts only — it does not render or export moving MP4/AVI video.',
    ];
  }
  if (slug === 'compact-disc-insert') {
    return [
      summary,
      'Square jewel-case front booklets, tracklist sleeves, and physical optical media insert plates.',
      'Clean 120 × 120.7 mm square PageMaker canvas ready for text boxes, borders, and print crop marks.',
    ];
  }
  return [summary];
}

const SAMPLE_BOUNDS = { ref: [0, -8419, 11904, 8419], shape: [1417, -7284, 10778, 7466] };

export const templatesList: TemplateEntry[] = TEMPLATE_CATALOG.map(tpl => {
  const cat = tpl.cat as TemplateCategory;
  const catMeta = TEMPLATE_CATEGORIES[cat];
  const mmW = twipsToMm(tpl.w).toFixed(1);
  const mmH = twipsToMm(tpl.h).toFixed(1);
  const inW = twipsToIn(tpl.w).toFixed(2);
  const inH = twipsToIn(tpl.h).toFixed(2);
  const ptW = (tpl.w / 20).toFixed(1);
  const ptH = (tpl.h / 20).toFixed(1);
  const orientation = Math.abs(tpl.w - tpl.h) <= 40 ? 'Square' : tpl.w > tpl.h ? 'Landscape' : 'Portrait';
  const pagemakerMode = tpl.w > tpl.h ? 'Wide' : 'Tall';
  const summary = TEMPLATE_USE_CASES[tpl.file];

  const pageTop = -Math.ceil(tpl.h / 2);
  const placement = computePlacementAndMargins(SAMPLE_BOUNDS, tpl.w, tpl.h, 'margins');
  const [mLeft, mTop, mRight, mBottom] = placement.marginBox;
  const marginPct = {
    left: Math.max(0, (mLeft / tpl.w) * 100),
    right: Math.max(0, ((tpl.w - mRight) / tpl.w) * 100),
    top: Math.max(0, ((mTop - pageTop) / tpl.h) * 100),
    bottom: Math.max(0, ((pageTop + tpl.h - mBottom) / tpl.h) * 100),
  };

  return {
    slug: tpl.slug,
    file: tpl.file,
    name: tpl.name,
    cat,
    catLabel: catMeta.badge,
    w: tpl.w,
    h: tpl.h,
    mmW,
    mmH,
    inW,
    inH,
    ptW,
    ptH,
    orientation,
    pagemakerMode,
    downloadHref: `/downloads/templates/${tpl.slug}.pmd`,
    downloadFilename: `${tpl.slug}-pagemaker-7.pmd`,
    pagePath: `/pagemaker-7-blank-templates/${tpl.slug}/`,
    summary,
    whereUsed: [...extraWhereUsed(tpl.slug, summary), ...USE_CASES_BY_CAT[cat](tpl.name).slice(1)],
    whyProvided: [
      `Verified native baseline: Built directly from PageMaker 7's 22-preset blank corpus (${tpl.w} × ${tpl.h} twips, 28,160 bytes) and committed for immediate opening.`,
      `Zero-bloat PDF conversion: When Smart blank-page detection sees an all-white PDF page matching ${mmW} × ${mmH} mm (within ±4 twips), PMD Converter outputs this 28 KB native blank publication instead of embedding an empty white bitmap.`,
      'Exact Document Setup reliability: Saves manual twips calculation and keeps OLE2/CFB header, PageMaker stream records, and margin rectangles consistent.',
    ],
    faqs: [
      {
        q: `What are the exact PageMaker 7 dimensions for ${tpl.name}?`,
        a: `${tpl.name} measures ${mmW} × ${mmH} mm (${inW} × ${inH} in, ${ptW} × ${ptH} pt), stored internally as ${tpl.w} × ${tpl.h} twips in ${pagemakerMode} (${orientation}) setup mode.`,
      },
      {
        q: `How does PMD Converter use ${tpl.name} during PDF conversion?`,
        a: `If a PDF page is completely white and matches ${tpl.w} × ${tpl.h} twips (within ±4 twips), the converter emits this compact 28,160-byte native blank .pmd file. Nonblank PDF pages of this size embed your rendered page frame inside synchronized margins.`,
      },
      {
        q: `Does this work if my PDF is rotated to ${pagemakerMode === 'Tall' ? 'Landscape' : 'Portrait'}?`,
        a: `Yes. Nonblank PDF pages in either orientation automatically align PageMaker's Tall/Wide setup flag and pink/blue margin guides to match the PDF page bounds.`,
      },
    ],
    marginPct,
  };
});

export function templateBySlug(slug: string): TemplateEntry | undefined {
  return templatesList.find(t => t.slug === slug);
}
