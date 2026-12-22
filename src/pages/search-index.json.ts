import { reverseAllTools } from '../config/reverse-tools';
import type { APIRoute } from 'astro';
import publications from '../../public/assets/designs/catalog.json';
import { pathFor, publishedEntries } from '../config/editorial';
import { templatesList } from '../data/templates';
import { faqEntries, stripHtml } from '../data/faq';

export type SearchItem = {
  title: string;
  description: string;
  url: string;
  kind: 'Tool' | 'Template' | 'Tutorial' | 'Blog' | 'FAQ' | 'Page' | 'Publication';
  keywords?: string;
};

export const GET: APIRoute = async () => {
  const [tutorials, blog] = await Promise.all([
    publishedEntries('tutorials'),
    publishedEntries('blog'),
  ]);

  const items: SearchItem[] = [
    ...reverseAllTools.map(tool=>({title:tool.title,description:tool.description,url:tool.path,kind:'Tool' as const,keywords:tool.keywords.replaceAll("|"," ")})),
    { title: 'PMD Converter: PageMaker 7 Toolkit', description: 'Find the browser converters, Design Studio and blank PMD templates.', url: '/', kind: 'Page' },
    { title: 'Word to PMD Converter', description: 'Convert DOC and DOCX to PageMaker locally through PDF preview, then download PMDs or ZIP.', url: '/word-doc-and-docx-to-pagemaker-7-pmd-converter/', kind: 'Tool', keywords: 'word to pagemaker converter online free doc to pmd docx to pmd microsoft word' },
    { title: 'PMD Design Studio', description: 'Create layouts with editable text, photos and shapes. Autosave drafts, back up projects and export PageMaker pages.', url: '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/', kind: 'Tool', keywords: 'design studio visiting card brochure poster newspaper certificate invitation letterhead newsletter autosave draft' },
    {
      title: 'PDF to PMD Converter',
      description: 'Convert single or multi-page PDFs into native Adobe PageMaker 7 (.pmd) files locally in your browser.',
      url: '/pdf-to-pagemaker-7-pmd-converter/',
      kind: 'Tool',
      keywords: 'pdf to pmd converter online free pdf to pagemaker converter pdf to pagemaker 7.0 batch zip multipage password',
    },
    {
      title: 'Image to PMD Converter',
      description: 'Convert JPG, JPEG, PNG and SVG images into Adobe PageMaker 7 (.pmd) publications locally.',
      url: '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/',
      kind: 'Tool',
      keywords: 'jpg to pmd converter jpeg to pmd png to pmd svg to pmd jpg to pagemaker converter image photo picture',
    },
    {
      title: '22 Blank PageMaker 7 Templates',
      description: 'Preview margins and download ready-to-open 28 KB native .pmd templates for Print, Magazine, and Screen.',
      url: '/pagemaker-7-blank-templates/',
      kind: 'Tool',
      keywords: 'blank templates a4 a3 a5 letter legal magazine cd vga ntsc pal',
    },
    {
      title: 'Frequently Asked Questions (FAQ)',
      description: 'Answers about PDF to PMD, Image to PMD, blank templates, twips bounds, MIT library use, and PageMaker 7 compatibility.',
      url: '/faq/',
      kind: 'Page',
      keywords: 'faq help questions answers pagemaker twips dpi limit',
    },
    {
      title: 'About PMD Converter',
      description: 'How the browser-local PDF and Image to PageMaker 7 converter works, twips bounds, and open-source scope.',
      url: '/about/',
      kind: 'Page',
    },
    {
      title: 'Privacy & Browser-Local Processing',
      description: 'Zero uploads: how PDFs, images, passwords, and generated .pmd files stay strictly in browser memory.',
      url: '/privacy/',
      kind: 'Page',
    },
    {
      title: 'Terms & Conditions',
      description: 'MIT open-source license, as-is disclaimer, file ownership, and Adobe PageMaker trademark notices.',
      url: '/terms/',
      kind: 'Page',
      keywords: 'terms conditions legal mit license warranty disclaimer',
    },
    ...publications.designs.flatMap(family => [family, family.alternate].map(edition => ({
      title: family.document.title + ' — ' + edition.label,
      description: family.category + ' · ' + edition.purpose,
      url: '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?edition=' + edition.id + '#studio-designs',
      kind: 'Publication' as const,
      keywords: edition.keywords,
    }))),
    ...templatesList.map(tpl => ({
      title: `${tpl.name} (${tpl.mmW} × ${tpl.mmH} mm)`,
      description: tpl.summary,
      url: tpl.pagePath,
      kind: 'Template' as const,
      keywords: `${tpl.catLabel} ${tpl.orientation} ${tpl.w} ${tpl.h} twips ${tpl.inW} ${tpl.inH} ${tpl.ptW} ${tpl.ptH}`,
    })),
    ...tutorials.map(entry => ({
      title: entry.data.title,
      description: entry.data.description,
      url: pathFor(entry),
      keywords: [entry.data.searchAliases, ...entry.data.faq?.map(it => it.question) ?? []].filter(Boolean).join(" "),
      kind: 'Tutorial' as const,
    })),
    ...blog.map(entry => ({
      title: entry.data.title,
      description: entry.data.description,
      url: pathFor(entry),
      keywords: [entry.data.searchAliases, ...entry.data.faq?.map(it => it.question) ?? []].filter(Boolean).join(" "),
      kind: 'Blog' as const,
    })),
    ...faqEntries.map(entry => ({
      title: entry.question,
      description: stripHtml(entry.leadHtml),
      url: `/faq/#faq-${entry.id}`,
      kind: 'FAQ' as const,
    })),
  ];

  return new Response(JSON.stringify(items), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
