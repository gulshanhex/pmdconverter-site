import { projectOwner } from '../config/site';

export interface FaqEntry {
  id: string;
  cat: 'terms' | 'workflow' | 'technical';
  icon: string;
  question: string;
  leadHtml: string;
  bulletsHtml: string[];
}

export const faqEntries: FaqEntry[] = [
  {
    id: 'convert-pdf-to-pmd-online',
    cat: 'workflow',
    icon: 'pdf',
    question: 'How do I convert a PDF to PMD online?',
    leadHtml: 'Add your PDF, select the pages you want and choose <strong>Convert to PMD</strong>. Download the individual PageMaker files, or the ZIP for multiple pages.',
    bulletsHtml: [
      'Each selected PDF page becomes a separate PMD file. Text on nonblank pages is part of the page image, not editable PageMaker text.',
      'See the <a href="/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/">PDF to PMD walkthrough</a> for choosing margins and checking your export.',
    ],
  },
  {
    id: 'who-developed-pmd-converter',
    cat: 'terms',
    icon: 'info',
    question: 'Who developed PMD Converter?',
    leadHtml: `PMD Converter is owned and developed by <a href="${projectOwner.github}">${projectOwner.name} (GitHub ${projectOwner.handle})</a>.`,
    bulletsHtml: [],
  },
  {
    id: 'what-is-pmd',
    cat: 'terms',
    icon: 'pdf',
    question: 'What is a PageMaker 7 (.pmd) publication & how does this converter create one?',
    leadHtml: 'A <code>.pmd</code> file is Adobe PageMaker 7’s native page layout publication format, built here directly inside your browser.',
    bulletsHtml: [
      '<strong>Local PDF engine:</strong> When you choose a PDF, bundled PDF.js modules, WASM decoders, standard fonts, CMap tables, and ICC profiles load from the same origin to open your PDF without any server upload.',
      '<strong>Pure browser writer:</strong> Selected pages render to HTML canvas and assemble into a Microsoft OLE2/CFB <code>.pmd</code> container in browser memory.',
      '<strong>Generated structure (native opening confirmed by PageMaker 7 testing):</strong> Exported publications include valid setup geometry, pink/blue guides, DPI-tagged JPEG data, and RGB TIFF previews.'
    ]
  },
  {
    id: 'video-presets',
    cat: 'terms',
    icon: 'tv',
    question: 'Does Adobe PageMaker 7 create videos? Why are NTSC & PAL "Video" presets included?',
    leadHtml: '<strong>No</strong> — Adobe PageMaker 7 is a static desktop publishing program and does not create or export moving video files (like MP4 or AVI).',
    bulletsHtml: [
      '<strong>What "Video" presets actually are:</strong> <code>NTSC Video 648 × 486</code> and <code>PAL Video 768 × 576</code> are standard 4:3 broadcast canvas dimensions from PageMaker’s preset list.',
      '<strong>Practical purpose:</strong> Designers use them to lay out static TV title cards, lower-third banners, or still broadcast overlays before importing stills into video editors.',
      '<strong>What this site exports:</strong> Matching a Screen or Video preset outputs a static <code>.pmd</code> publication page (landscape Wide orientation) — never a video file.'
    ]
  },
  {
    id: 'edit-text-or-image-frame',
    cat: 'terms',
    icon: 'edit-note',
    question: 'Can I edit PDF text inside PageMaker 7 after converting to .pmd?',
    leadHtml: 'Nonblank converted PDF pages are placed inside PageMaker 7 as an embedded raster graphic frame, not editable native PageMaker text blocks.',
    bulletsHtml: [
      '<strong>Individual PDF text &amp; vectors are flattened:</strong> Fonts, tables, math, and regional/CJK scripts are rendered to pixels rather than reconstructed as editable text. Review the rendered pages; generated PMD files open natively in Adobe PageMaker 7, while font substitution still depends on the source document.',
      '<strong>Expected image-frame workflow (native opening confirmed by PageMaker 7 testing):</strong> Select, move, resize, crop, stack, or layer the placed frame, adjust guides, or draw new PageMaker text boxes on top.',
      '<strong>Learn more:</strong> Read <a href="/blog/what-you-can-change-in-an-image-based-pmd/">what you can change in an image-based PMD</a>.'
    ]
  },
  {
    id: 'twips-and-limits',
    cat: 'terms',
    icon: 'ruler',
    question: 'What are twips and why are PageMaker dimensions capped at 22.75 × 45.51 inches?',
    leadHtml: 'A <strong>twip</strong> ("twentieth of a point") is PageMaker 7’s internal coordinate unit used for every page edge and guide box.',
    bulletsHtml: [
      '<strong>Exact conversion:</strong> <code>1 point = 20 twips</code> and <code>1 inch = 1,440 twips</code> (for example, A4 Portrait is <code>11,906 × 16,838 twips</code>).',
      '<strong>Hard format limit:</strong> PageMaker 7 stores coordinates as signed 16-bit integers, capping page bounds at <code>32,767 × 65,534 twips</code> (<code>22.75 × 45.51 in</code>).',
      '<strong>Automatic protection:</strong> Keep <strong>Auto-fit oversized pages</strong> checked to proportionally scale huge posters or CAD sheets cleanly inside valid PMD limits.'
    ]
  },
  {
    id: 'ole2-tiff-jfif',
    cat: 'terms',
    icon: 'schema',
    question: 'What are OLE2 / CFB Binary Stream and Uncompressed RGB TIFF + JFIF?',
    leadHtml: 'Simply put, the converter puts a picture of your page into a PageMaker-compatible file. These are the internal formats used to store the picture and its preview. Generated files and all bundled templates have been tested and confirmed to open natively in Adobe PageMaker 7.',
    bulletsHtml: [
      '<strong>OLE2 / CFB container:</strong> PageMaker 7 files use Microsoft’s Compound File Binary structure organized into 512-byte sectors (this writer enforces up to 109 FAT sectors, ~6.75 MB capacity).',
      '<strong>JFIF JPEG image stream:</strong> Stores the compressed page artwork along with physical DPI tags in its APP0 header.',
      '<strong>Uncompressed RGB TIFF preview:</strong> Paired alongside the JPEG so PageMaker draws clean screen previews and print geometry without missing-link prompts.'
    ]
  },
  {
    id: 'preset-choice',
    cat: 'workflow',
    icon: 'auto-fix',
    question: 'Which quick preset, placement mode, and resolution should a beginner pick?',
    leadHtml: 'Stay on the default <strong>PageMaker Margins</strong> preset for most everyday documents and handouts.',
    bulletsHtml: [
      '<strong>PageMaker Margins (Default):</strong> Fits your PDF content neatly inside PageMaker’s pink/blue margin box at Auto Best Fit DPI (up to 300) and 92% JPEG quality.',
      '<strong>Uniform 0.5 in Margins:</strong> Adds an equal half-inch blank border around all four edges.',
      '<strong>Full Page (No Margins):</strong> Edge-to-edge borderless fit for pre-margined artwork, slides, or bleed layouts.',
      '<strong>Compact File / Max Safe Sharpness:</strong> Pick Compact (96 DPI / 82%) for smaller files, or Max Safe (96% quality) for dense detail.'
    ]
  },
  {
    id: 'multipage-zip',
    cat: 'workflow',
    icon: 'zip',
    question: 'How do Single & Multi-Page PDFs, page ranges, and Batch ZIP Packaging work?',
    leadHtml: 'Each selected page produces one separate native <code>.pmd</code> file — for example, selecting 5 pages creates 5 <code>.pmd</code> files plus a ZIP archive.',
    bulletsHtml: [
      '<strong>Visual page picking:</strong> Inspect page thumbnails on the left, queue multiple PDFs with <strong>Add PDF(s)</strong>, and click any card to preview PageMaker guides on the right.',
      '<strong>Flexible page ranges:</strong> Enter ranges such as <code>1-3, 5</code> (which omits page 4 and exports 4 pages) and click <strong>Apply</strong>.',
      '<strong>Collision-safe ZIP:</strong> When 2 or more pages succeed, a pure-JS CRC-32 ZIP archive is built locally alongside individual per-page downloads (even if sibling pages fail).'
    ]
  },
  {
    id: 'encrypted-cjk-scans',
    cat: 'workflow',
    icon: 'lock',
    question: 'Can I convert password-protected, CMYK, scanned, or regional-font (CMap) PDFs?',
    leadHtml: '<strong>Yes</strong> — password unlocking, CMYK ICC profiles, JPEG2000/JBIG2 scans, and non-English scripts all run locally in your browser.',
    bulletsHtml: [
      '<strong>Protected PDFs:</strong> Loading an encrypted PDF opens a local password prompt in memory with retry and cancel controls, never transmitting passwords anywhere.',
      '<strong>Color &amp; scan decoders:</strong> Same-origin WebAssembly modules (<code>qcms</code> ICC profiles, <code>openjpeg</code>, <code>jbig2</code>) decode print colors and scanned pages accurately.',
      '<strong>Fonts &amp; scripts:</strong> Packed CMaps and bundled standard PDF fonts keep CJK and legacy typography readable when rasterized.'
    ]
  },
  {
    id: 'blank-page-detection',
    cat: 'workflow',
    icon: 'doc',
    question: 'How does Smart Blank-Page Detection work, and can I download blank templates directly?',
    leadHtml: 'Yes — you can <a href="/pagemaker-7-blank-templates/">browse and download all 22 blank templates</a> directly, and empty white PDF pages automatically use the matching template.',
    bulletsHtml: [
      '<strong>22 matched presets (~28 KB):</strong> When a white page matches A4, Letter, Legal, Magazine, CD, or Screen dimensions, it exports PageMaker 7’s 28,160-byte native blank template.',
      '<strong>Individual template pages:</strong> Every preset has its own page under <a href="/pagemaker-7-blank-templates/">Templates</a> with a proportional margin preview, usage notes, twips specs, and a direct <code>.pmd</code> download.',
      '<strong>Custom-size fallback:</strong> Blank pages with unusual custom dimensions build a clean custom-sized publication using a minimal low-resolution (24 DPI) white image frame instead of failing.'
    ]
  },
  {
    id: 'image-to-pmd',
    cat: 'workflow',
    icon: 'aspect',
    question: 'Can I convert JPG, JPEG, PNG or SVG images directly to .pmd?',
    leadHtml: '<strong>Yes</strong> — use the dedicated <a href="/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/">Image to PageMaker 7 (.pmd) Converter</a>, or select an image in another converter to hand the actual file to the image tool. PDF, image and Word files can move between all three tools without selecting the file again.',
    bulletsHtml: [
      '<strong>Supported formats:</strong> Supported image formats are <code>JPG</code>, <code>JPEG</code>, <code>PNG</code> and <code>SVG</code>; these convert locally without uploading.',
      '<strong>Paper sizing:</strong> Keep your image’s natural aspect ratio or fit it cleanly inside any of the 22 PageMaker 7 paper sizes with pink/blue margin guides.',
      '<strong>Batch ZIP export:</strong> Drop multiple images at once to download individual <code>.pmd</code> publications or a single ZIP archive.'
    ]
  },
  {
    id: 'reuse-as-module',
    cat: 'workflow',
    icon: 'tune',
    question: 'Can developers install and reuse PMD Converter as a JavaScript module or library?',
    leadHtml: '<strong>Yes</strong> — the project is open source under the MIT License and ships three entry points: a CLI, a simple local web UI, and a reusable browser/Node module plus low-level binary writers.',
    bulletsHtml: [
      '<strong>CLI:</strong> Run <code>pmd-converter</code> for the interactive dashboard or <code>pmd-converter convert input.pdf -o output.pmd</code> for batch automation, blank templates and inspection.',
      '<strong>Simple web UI:</strong> Run <code>pmd-converter web</code> for a lightweight local browser workspace that links to <code>pmdconverter.app</code> and the GitHub repository. The hosted Astro/PWA site lives in the companion site repository.',
      '<strong>Browser + Node module:</strong> Import <code>openPdf</code>, <code>convertImageToPmd</code>, and <code>buildZip</code> from <code>pmd-converter</code>, or <code>openPdfNode</code>, <code>convertImageNode</code>, and <code>inspectPmd</code> from <code>pmd-converter/node</code>. Subpaths such as <code>pmd-converter/writer</code> and <code>pmd-converter/geometry</code> expose low-level helpers.',
      '<strong>Developer guide:</strong> Follow the step-by-step <a href="/tutorials/javascript-pmd-converter-module/">JavaScript module integration tutorial</a> for installation and batch examples, or see <a href="/about/#open-source-modes">the three open-source modes</a>.'
    ]
  },
  {
    id: 'dpi-quality-choice',
    cat: 'workflow',
    icon: 'compress',
    question: 'What DPI resolution and JPEG quality should I choose for print vs. screen?',
    leadHtml: 'Use <strong>Auto Best Fit</strong> DPI with <strong>92% JPEG quality</strong> so small pages hit up to 300 DPI and A4/Letter sheets stay sharp inside the stream ceiling.',
    bulletsHtml: [
      '<strong>Small labels / A5:</strong> Auto Best Fit reaches up to 300 DPI while staying safely inside the container limit.',
      '<strong>Standard A4 / Letter print:</strong> Typically exports at ~150 DPI with clean edges and fast opening in PageMaker 7.',
      '<strong>Quick screen drafts:</strong> Choose 72 or 96 DPI and 82% quality for lightweight multi-page batches.'
    ]
  },
  {
    id: 'portrait-landscape-guides',
    cat: 'technical',
    icon: 'margin',
    question: 'How are portrait vs. landscape pages and the pink/blue margin box aligned?',
    leadHtml: 'Each exported <code>.pmd</code> synchronizes page orientation, paper bounds, and PageMaker’s pink/blue margin rectangle automatically.',
    bulletsHtml: [
      '<strong>Orientation detection:</strong> Sets PageMaker’s setup flag to <strong>Tall</strong> (Portrait) when height &ge; width, or <strong>Wide</strong> (Landscape) when width &gt; height.',
      '<strong>Margin guide sync:</strong> Writes matching margin coordinates into setup and master spread records so pink/blue lines frame your actual page size.',
      '<strong>Inside Margin Box alignment:</strong> Places your page artwork strictly inside the margin box with zero aspect-ratio distortion.'
    ]
  },
  {
    id: 'adaptive-solver',
    cat: 'technical',
    icon: 'hd',
    question: 'How does the Adaptive 300 DPI Solver prevent 6.75 MB overflow errors?',
    leadHtml: 'In plain language, the converter automatically chooses the sharpest safe resolution and reduces it if necessary so the PageMaker file does not exceed its size limit. The technical process calculates safe pixel headroom and retries with lower resolution or JPEG quality.',
    bulletsHtml: [
      '<strong>Stream capacity limit:</strong> This implementation enforces <code>fatCount &le; 109</code> (~6.75 MB total payload for RGB TIFF preview + JFIF JPEG stream).',
      '<strong>Area-based start DPI:</strong> Caps initial pixel count safely below ~2.18M pixels so uncompressed RGB TIFF fits reliably.',
      '<strong>Multi-pass retry:</strong> Automatically steps across up to 6 resolution/quality passes for extra-dense pages.'
    ]
  },
  {
    id: 'pagemaker-versions-guides',
    cat: 'technical',
    icon: 'task-alt',
    question: 'Which PageMaker versions can open these files, and how do I view guides?',
    leadHtml: 'Exported publications target <strong>Adobe PageMaker 7.0 (<code>.pmd</code>)</strong>; follow the <a href="/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/">step-by-step PageMaker 7 tutorial</a> to verify setup and guides.',
    bulletsHtml: [
      '<strong>How to open:</strong> Launch Adobe PageMaker 7.0 and use <em>File &rarr; Open</em> on any exported <code>.pmd</code> file.',
      '<strong>If guides don’t show:</strong> Press <code>Ctrl+;</code> (<em>View &rarr; Show Guides</em>) and <code>Ctrl+0</code> (<em>Fit in Window</em>) to inspect the pink/blue margin box.',
      '<strong>Older PageMaker 6.5 note:</strong> PM 6.5 (<code>.p65</code>) cannot open native PM 7 (<code>.pmd</code>) files. For existing older files use <a href="/pagemaker-6-pm6-file-converter/">PageMaker 6.0 PM6 recovery</a> or <a href="/pagemaker-6-5-p65-file-converter/">PageMaker 6.5 P65 recovery</a>; export PDF, Word or images, not newer editable native files.'
    ]
  },
  {
    id: 'template-downloads-usage',
    cat: 'workflow',
    icon: 'grid',
    question: 'When should I download a blank template vs. converting a PDF or image?',
    leadHtml: 'Download one of the <strong>22 blank PageMaker 7 templates</strong> when starting a fresh layout from scratch, and use the converters when bringing existing PDFs or images into PageMaker.',
    bulletsHtml: [
      '<strong>Starting from scratch:</strong> Visit <a href="/pagemaker-7-blank-templates/">Blank Templates</a> or click the download icon on any card to grab a verified 28 KB <code>.pmd</code> starter sheet with proper bounds and margins.',
      '<strong>Converting artwork or scans:</strong> Use <a href="/pdf-to-pagemaker-7-pmd-converter/">PDF to PageMaker 7 (.pmd)</a> for multi-page documents or <a href="/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/">Image to PageMaker 7 (.pmd)</a> for standalone JPG, JPEG, PNG or SVG artwork.',
      '<strong>Automatic matching:</strong> Empty white pages inside PDFs also reuse the matching 28 KB blank template automatically.'
    ]
  },
  {
    id: 'privacy-and-network',
    cat: 'technical',
    icon: 'shield',
    question: 'Is my PDF or image uploaded anywhere, and how does the MIT license apply?',
    leadHtml: '<strong>No files are ever uploaded</strong> — all PDF, image, binary CFB, and ZIP processing runs strictly inside your browser under the open-source <strong>MIT License</strong>.',
    bulletsHtml: [
      '<strong>Lightweight cold visit:</strong> Opening pages downloads only static HTML, CSS, and lightweight UI scripts — PDF.js, WASM, and templates are lazy-loaded only when converting PDFs.',
      '<strong>Zero tracking:</strong> Filenames, document contents, and PDF passwords never leave your device. See <a href="/privacy/">Privacy Policy</a>.',
      '<strong>Open-source terms:</strong> Output ownership stays completely yours; review warranty and usage terms on the <a href="/terms/">Terms &amp; Conditions</a> page.'
    ]
  }
];

export function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&times;/g, '×')
    .replace(/&rarr;/g, '→')
    .replace(/&ge;/g, '≥')
    .replace(/&le;/g, '≤')
    .replace(/\s+/g, ' ')
    .trim();
}

export function faqPlainText(entry: FaqEntry): string {
  return [entry.leadHtml, ...entry.bulletsHtml].map(stripHtml).join(' ');
}
