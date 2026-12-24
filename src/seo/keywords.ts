import { reverseAllTools } from '../config/reverse-tools';
const pdf = '/pdf-to-pagemaker-7-pmd-converter/';
const word = '/word-doc-and-docx-to-pagemaker-7-pmd-converter/';
const image = '/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/';
const studio = '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/';
const templates = '/pagemaker-7-blank-templates/';
const install = '/tutorials/install-pagemaker-7-windows-10-11/';

const groups: Record<string, string> = {
  '/blog/pmd-pm6-p65-converter-pdf-word-images/': 'PMD PM6 P65 file converter guide|PageMaker 6.5 P65 to PDF guide|PageMaker 6.0 PM6 to Word guide|PageMaker recovery formats|PMD to image ZIP tutorial|PageMaker legacy file recovery online',
  '/tutorials/recover-pagemaker-files-to-pdf-word-images/': 'recover PageMaker files in browser|PMD to PDF tutorial|PMD to Word DOCX recovery|PM6 file converter guide|P65 file conversion tutorial|export PageMaker pages as images',
  '/tutorials/image-to-pagemaker-7-pmd/': 'how to convert JPG to PageMaker 7|PNG to PMD step by step|SVG image to PMD tutorial|image to PageMaker converter guide|photo to PMD on phone|PageMaker 7 image export settings',
  '/tutorials/kruti-dev-devlys-unicode-mangal-pagemaker-font-fix/': 'Kruti Dev font problem PageMaker 7|DevLys Hindi font boxes|Mangal Unicode PageMaker Hindi typing|PageMaker Hindi font not showing|fix Hindi text in PageMaker 7|legacy Hindi font versus Unicode',

  [pdf]: 'PDF to PMD|PDF to PMD converter|PDF to PMD converter online|PDF to PMD converter online free|PDF to PageMaker|PDF to PageMaker converter|PDF to PageMaker online|PDF to PageMaker online converter|convert PDF to PageMaker online free|PDF to PageMaker 7|PDF to PageMaker 7.0|PDF to PageMaker 7 PMD converter|convert PDF to PMD file|PDF to PMD on Android|PDF pages to PMD ZIP|PDF to PageMaker no upload|scanned PDF to PMD|PDF to PMD converter free|convert PDF to PMD online free|convert PDF to PMD|PDF to PMD online|convert PDF to PMD online|PDF to PMD file converter online|PDF to PMD online converter|PDF to PMD file converter|online convert PDF to PMD|PDF to PMD free|PDF to PageMaker converter online free|PDF to PageMaker converter online|free online PDF to PageMaker converter|PDF to PageMaker converter free|online PDF to PageMaker converter|PDF to PageMaker 7.0 converter|PDF to PageMaker 7.0 converter online free|PDF to PageMaker 7.0 converter online',
  [word]: 'Word to PMD|Word to PMD converter|Word to PageMaker|Word to PageMaker converter|Word to PageMaker online|Word to PageMaker converter online free|convert Word to PageMaker online|convert Word file to PageMaker online|Word DOC and DOCX to PageMaker 7 PMD converter|DOC to PMD|DOCX to PMD|convert DOC to PMD|convert DOCX to PMD|Microsoft Word to PageMaker 7|Hindi Word document to PMD|DOC to PMD converter online|Word to PageMaker converter online|convert Word to PageMaker file|MS Word to PageMaker converter online|Word to PageMaker 7.0 converter online|convert Word to PageMaker|Word to PMD converter online free|Word to PMD converter online|convert Word to PMD file|MS Word to PMD converter online|convert Word to PMD online',
  [image]: 'Image to PMD|Image to PMD converter|image to PageMaker 7|JPG to PMD|JPG to PMD converter|JPEG to PMD|PNG to PMD|SVG to PMD|SVG to PageMaker 7|SVG image to PMD|convert PNG to PMD|JPG to PageMaker|JPG to PageMaker online|JPG PNG JPEG image to PageMaker 7 PMD converter|photo to PMD|batch image to PMD|image to PageMaker converter|JPG to PageMaker converter|JPG to PageMaker converter online|how to convert JPG to PageMaker',
  [studio]: 'PageMaker online|PageMaker in browser|Adobe PageMaker in browser alternative|Adobe PageMaker online alternative|PageMaker online practice|Adobe PageMaker online practice alternative|PageMaker layout editor online|PageMaker 7 layout maker|create PMD online|make PageMaker layouts online free|browser-based PageMaker layout editor|PageMaker DTP practice|online visiting card design for PageMaker|PageMaker wedding invitation layout|PageMaker newspaper layout|PageMaker brochure maker|online layout multi-object alignment|equal spacing design studio|PageMaker style photo crop ratios|PMD Design Studio',
  [templates]: 'PageMaker 7 blank templates|free PMD templates|Adobe PageMaker templates download|blank PageMaker file download|PageMaker 7 page size|PageMaker standard paper sizes|PageMaker A4 template|A3 PageMaker template|A5 PageMaker template|Letter PageMaker template|PMD template download',
  [install]: 'Adobe PageMaker 7.0 download|PageMaker 7.0 download|PageMaker download for PC|Adobe PageMaker 7.0 official website|PageMaker 7.0 download and install|how to download Adobe PageMaker 7.0|Adobe PageMaker for Windows 10|PageMaker 7.0 for Windows 11|PageMaker 7 download for Windows 7|how to install Adobe PageMaker 7.0|Adobe PageMaker 7.0 install for Windows 10|how to install Adobe PageMaker 7.0 in Windows 10|how to install Adobe PageMaker 7.0 in Windows 11|how to install Adobe PageMaker 7.0 in Windows 7|how to install PageMaker in laptop|PageMaker 7.0 download 32 bit or 64 bit',
  '/blog/pagemaker-7-dtp-students-after-windows-10-end-of-support/': 'PageMaker DTP college students|PageMaker BCA practical|Windows 10 support ended legacy software|PageMaker 7 Windows 11 DTP assignment|legacy desktop publishing college syllabus|PageMaker 7 practical Windows 11 compatibility',
  '/tutorials/pagemaker-7-not-opening-windows-10-11/': 'PageMaker 7.0 not opening Windows 10|Adobe PageMaker 7.0 not opening Windows 11|PageMaker startup error|PageMaker crashes at startup|PageMaker Windows compatibility mode|PageMaker Windows XP SP3 compatibility',
  '/tutorials/pagemaker-7-not-opening-windows-10-11-hindi/': 'पेजमेकर 7 नहीं खुल रहा|पेजमेकर एरर Windows 10|PageMaker 7 Windows 11 हिन्दी समाधान|पेजमेकर 7 कम्पैटिबिलिटी मोड|पेजमेकर स्टार्टअप समस्या|Windows 11 में पेजमेकर कैसे खोलें',
  '/tutorials/pagemaker-7-not-opening-windows-10-11-hinglish/': 'PageMaker open nahi ho raha Windows 10|PageMaker Windows 11 error fix kaise kare|PageMaker compatibility settings|PageMaker 7 install hone ke baad nahi khul raha|Windows XP SP3 compatibility PageMaker|PageMaker 7 startup problem solution',
  '/blog/': 'PageMaker blog|Adobe PageMaker tips|PageMaker online vs desktop|PageMaker Android alternative|PageMaker page sizes and margins|image-based PMD editing',
  '/tutorials/': 'PageMaker online tutorial|Adobe PageMaker 7 tutorials|PageMaker 7 installation guide|PDF to PMD tutorial|Word to PMD tutorial|PageMaker layout design tutorial|how to open a PMD file|how to convert a PMD file to PDF',
  '/hi/': 'पेजमेकर हिन्दी गाइड|Adobe PageMaker 7.0 हिन्दी ट्यूटोरियल|पेजमेकर डाउनलोड कैसे करें|पेजमेकर इंस्टॉल कैसे करें|Windows पर पेजमेकर सेटअप',
  '/hinglish/': 'PageMaker guides in Hinglish|PageMaker download kaise kare|pagemaker download kaise karen for Windows 10|pagemaker download kaise karen for Windows 7|phone se PDF ko PMD kaise banaye|Android par PageMaker kaise use kare',
  '/faq/': 'PageMaker PMD FAQ|how to open PMD file|how to view PageMaker files online|how to open PageMaker file online|how to convert PMD to PDF|how to convert .pmd file to PDF|how to save PMD file to PDF|is there an online PMD to PDF converter|how to convert PDF to PMD files|is PMD editable|open PM6 file online|open P65 file online|PageMaker 6.0 file to PDF|PageMaker 6.5 file to Word|PMD to JPG PNG SVG',
  '/about/': 'about PMD Converter|open-source PMD Converter|browser-local PageMaker conversion|native PageMaker 7 PMD format|who makes PMD Converter',
  '/contribute/': 'contribute to PMD Converter|PMD Converter GitHub|open-source PageMaker converter|PMD Converter source code|PageMaker PMD fixtures',
  '/privacy/': 'PMD Converter privacy policy|PDF to PMD no uploads|browser-local PMD conversion|PMD Converter local document processing|PMD Converter browser storage',
  '/terms/': 'PMD Converter terms and conditions|PMD Converter MIT license|PageMaker trademark|PMD Converter no warranty|PMD Converter file ownership',
  '/tutorials/adobe-pagemaker-7-download-install-hindi/': 'Adobe PageMaker 7.0 डाउनलोड|पेजमेकर 7.0 डाउनलोड कैसे करें|पेजमेकर इंस्टॉल कैसे करें|Windows 10 में पेजमेकर कैसे इंस्टॉल करें|Windows 11 में पेजमेकर नहीं खुल रहा|पेजमेकर 32 बिट 64 बिट|how to download Adobe PageMaker 7.0 in Hindi',
  '/tutorials/pagemaker-download-install-kaise-kare/': 'PageMaker download kaise kare|PageMaker 7.0 download aur install kaise kare|PageMaker download kaise karen free|PageMaker download kaise karen for Windows 7|PageMaker download kaise karen for Windows 10|laptop mein PageMaker 7 install kaise kare|Windows 11 mein PageMaker nahi khul raha',
  '/tutorials/open-pagemaker-pmd-and-export-pdf/': 'how to open a PMD file|how to open PMD file in PDF|how to convert PMD to PDF|how to convert PMD file to PDF|how to change PMD file to PDF file|how to save PMD to PDF|how to convert .pmd to PDF|export PageMaker file to PDF|PageMaker Acrobat Distiller PDF export|view an exported PageMaker PDF in a browser',
  '/tutorials/install-fonts-for-pagemaker-7/': 'how to install fonts in PageMaker 7.0|how to install new fonts in Adobe PageMaker 7.0|how to install Hindi fonts in Adobe PageMaker|how to install Telugu fonts in PageMaker 7.0|PageMaker missing fonts|PageMaker font substitution|install PageMaker fonts on Windows',
  '/tutorials/phone-se-pdf-ko-pmd-kaise-banaye/': 'phone se PDF ko PMD kaise banaye|PDF ko PageMaker me convert kaise kare|Android PDF to PMD|college DTP assignment PMD|mobile PDF to PageMaker 7|पीडीएफ से पीएमडी कैसे बनाएं',
  '/tutorials/design-studio/': 'PageMaker layout tutorial|PMD Design Studio tutorial|create a PageMaker layout from scratch|restore a Studio draft|PageMaker visiting card front and back|PMD Studio project backup',
  '/tutorials/design-studio-phone/': 'PMD Design Studio phone tutorial|PageMaker layout maker on Android|create a layout on iPhone|mobile Studio canvas tools|edit a PageMaker-style visiting card on phone',
  '/tutorials/design-studio-desktop/': 'PMD Design Studio desktop tutorial|PageMaker layout maker on laptop|Studio keyboard shortcuts|create a PageMaker layout on computer|Design Studio properties and layers',
  '/tutorials/design-studio-edit-and-arrange/': 'Design Studio text and shape editing|change text color in Studio|align layers to page|arrange Studio elements|PageMaker layout layer properties',
  '/tutorials/design-studio-photo-crop/': 'crop photo in PMD Design Studio|Studio photo crop preview|adjust image crop percentages|crop photo inside a layout|non-destructive photo cropping in Studio',
  '/tutorials/design-studio-save-and-export/': 'PMD Design Studio project backup|save editable Studio draft|restore Studio project on another device|preview PageMaker layout dimensions|export Studio layout to PMD',
  '/blog/design-studio-blank-page-vs-editable-publication/': 'Studio blank page vs editable publication|Editorial purpose Studio designs|PMD Studio publication gallery|choose a PageMaker layout|edit a Studio publication edition',
  '/tutorials/install-self-hosted-tools/': 'install PMD Converter|PMD Converter offline download|self-hosted PMD tools|offline PDF to PMD converter|offline Design Studio|install PMD Converter Python',
  '/tutorials/word-to-pmd-converter/': 'how to convert Word to PMD|how to convert DOCX to PageMaker|how to convert a Word file to PageMaker online|convert DOC to PMD tutorial|Word to PDF to PMD|Word file ko PDF me convert kaise kare for PMD|check Hindi text in Word to PMD',
  '/tutorials/pmd-converter-terminal-cli/': 'PMD Converter CLI|PDF to PMD command line|PageMaker converter terminal|pmdconverter command|offline PDF to PMD CLI|PageMaker toolbox',
  '/tutorials/javascript-pmd-converter-module/': 'JavaScript PMD converter|pmd-converter npm module|convert PDF to PMD in JavaScript|browser PMD writer|PageMaker OLE2 CFB writer|batch PMD ZIP module',
  '/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/': 'how to convert PDF to PMD|how to convert PDF to PMD files|how to open a converted PMD in PageMaker 7|PageMaker DTP assignment PDF to PMD|PDF to PageMaker step by step',
  '/tutorials/export-selected-pages/': 'PDF page range to PMD|convert selected PDF pages to PMD|batch PDF to PageMaker ZIP|multiple PDFs to PMD files|export specific PDF pages to PageMaker',
  '/blog/adobe-pagemaker-7-shortcut-keys-toolbox-guide/': 'Adobe PageMaker 7 shortcut keys|PageMaker keyboard shortcuts Windows|PageMaker toolbox chart|PageMaker 7 all tools shortcuts|PageMaker DTP practical shortcuts|PageMaker text formatting shortcut|PageMaker printing shortcut keys',
  '/blog/shadi-card-wedding-invitation-standard-sizes-pagemaker-7/': 'shadi card size in PageMaker 7|wedding invitation size inches mm pixels|marriage card standard dimensions|5x7 wedding card 300 PPI|folded Indian wedding invitation|wedding card bleed setup|PageMaker custom invitation size',
  '/blog/pagemaker-7-kruti-dev-010-hindi-typing-box-font-fix/': 'PageMaker 7 Kruti Dev 010 Hindi typing|PageMaker Hindi font square box fix|Kruti Dev vs Mangal Unicode|PageMaker Hindi font installation|Hindi matra problem PageMaker|Hindi Word file to PMD|legacy Devanagari encoding',
  '/blog/bca-pgdca-pagemaker-7-practical-file-lab-assignments/': 'BCA PageMaker 7 practical file|PGDCA DTP lab assignments|PageMaker 7 experiments with procedure|PageMaker practical journal format|DTP lab assignment visiting card|PageMaker newspaper practical|PageMaker master page assignment',
  '/blog/pagemaker-7-pmd-vs-coreldraw-cdr/': 'PageMaker 7 vs CorelDRAW|PMD vs CDR file difference|CorelDRAW to PageMaker 7|CDR to PMD via PDF|PageMaker vs CorelDRAW for wedding cards|DTP vector vs publication layout|PageMaker 7 image based PMD',
  '/blog/canva-photoshop-design-to-pagemaker-7-pmd/': 'Canva to PageMaker 7 PMD|Canva design ko PMD kaise banaye|Photoshop PSD to PageMaker via PNG|Canva PDF Print to PMD|Photoshop design to PageMaker 7|Canva poster PageMaker file|Canva Hindi design to PMD',
  '/blog/pagemaker-7-viva-questions-answers-dtp-university-exams/': 'PageMaker 7 viva questions and answers|DTP viva Hindi English|BCA PageMaker practical viva|PGDCA DTP oral exam|PageMaker toolbox viva questions|PageMaker master page questions|desktop publishing practical exam preparation',
  '/blog/hindi-wedding-invitation-card-ms-word-pmd-converter/': 'Hindi wedding invitation in MS Word|shadi card design Word to PMD|Hindi marriage card DOCX|Word wedding invitation PageMaker 7|Hindi invitation text formatting|Word wedding card print size|convert Hindi DOCX to PMD',
  '/blog/pagemaker-7-newspaper-front-page-student-project/': 'PageMaker 7 newspaper front page layout|newspaper student project PMD|PageMaker newspaper 3 columns|Editorial newspaper template Design Studio|DTP newspaper masthead layout|PageMaker newspaper headline and body text|PageMaker column gutter setup',
  '/blog/pagemaker-7-booklet-printing-page-imposition-a4-to-a5/': 'PageMaker 7 booklet printing|A4 to A5 booklet imposition|eight page booklet printer spreads|A4 landscape duplex booklet|PageMaker saddle stitch booklet|PageMaker PDF booklet printing|booklet page order chart',
  '/blog/pagemaker-7-cannot-open-file-publication-damaged-fix/': 'PageMaker 7 cannot open file error|PageMaker publication is damaged error|PMD file will not open|PageMaker damaged file troubleshooting|PageMaker linked graphics missing|restore PageMaker backup|recreate PMD from existing PDF',
  '/blog/pagemaker-7-visiting-card-business-card-size-bleed/': 'PageMaker 7 visiting card size|business card size and bleed in PageMaker|85x55 mm visiting card|90x54 business card print size|PageMaker visiting card front back design|business card 300 PPI|visiting card Design Studio PMD',
  '/blog/pagemaker-7-master-pages-columns-guides/': 'PageMaker 7 master pages tutorial|PageMaker column guides|PageMaker gutters and margins|PageMaker automatic page numbering master|PageMaker 7 A4 three column layout|PageMaker ruler guide setup|DTP master page practical',
  '/blog/pagemaker-7-export-settings-offset-digital-printing-dpi-bleed/': 'PageMaker 7 export settings for printing|PageMaker offset printing DPI|digital printing PMD resolution|PageMaker bleed and CMYK workflow|300 DPI adaptive PDF to PMD|PageMaker export preflight|PageMaker spot color print limitations',
  '/blog/pagemaker-7-school-coaching-pamphlet-brochure/': 'PageMaker 7 coaching pamphlet design|school admission brochure PageMaker|coaching institute flyer PMD|A4 folded school brochure|Design Studio education publication template|Hindi school pamphlet layout|PageMaker brochure print proof',
  '/blog/what-is-pmd-file-pagemaker-mmd-poser/': 'what is a PMD file|PMD file extension PageMaker|MikuMikuDance PMD model vs PageMaker|Poser PMD morph data|how to identify PMD file type|Adobe PageMaker PMD document format|PMD file compatibility',
  '/blog/pagemaker-7-magazine-cover-multi-column-page/': 'PageMaker 7 magazine cover design|PageMaker magazine multi column page|magazine layout PMD template|magazine standard page size PageMaker|PageMaker three column magazine article|DTP magazine cover practical|PageMaker magazine bleed and masthead',
  '/blog/convert-multiple-pdf-pages-to-separate-pagemaker-7-pmd-bulk/': 'bulk PDF to PMD converter|convert multiple PDF pages to separate PMD files|PDF page range PageMaker 7 batch conversion|PDF to PMD ZIP download|multiple PDFs to PMD browser converter|select PDF pages for PageMaker|batch PageMaker publication export',
  '/blog/free-alternatives-adobe-pagemaker-7-online-desktop-2026/': 'free Adobe PageMaker 7 alternatives 2026|PageMaker alternative online|free desktop publishing software India|PageMaker alternative for BCA DTP|Scribus vs PageMaker|Affinity Canva Inkscape alternatives|PMD Design Studio browser layout maker',
  '/blog/move-old-pagemaker-7-designs-to-new-windows-11-pc/': 'move PageMaker 7 files to Windows 11|backup old PMD publications|PageMaker linked graphics and fonts migration|PageMaker 7 Windows 11 compatibility|restore PageMaker publication layout|PageMaker PMD migration checklist|Studio project backup restore',
  '/blog/scanned-documents-handwritten-notes-to-pagemaker-7-pmd/': 'scanned document to PageMaker 7 PMD|handwritten notes to PMD file|scan JPG to PageMaker converter|photo of notes to PMD|scan resolution for PageMaker assignment|convert scanned images to PMD|PageMaker image based scan without OCR',
  '/blog/pagemaker-7-paper-sizes-a4-a3-letter-legal-tabloid/': 'PageMaker 7 paper sizes chart|PageMaker A4 A3 Letter Legal Tabloid sizes|PageMaker paper size inches millimetres|PageMaker size points twips|PageMaker 7 blank paper templates|A4 vs US Letter PageMaker|PageMaker document setup paper sizes',
  '/blog/pagemaker-7-tables-borders-shapes-without-plugins/': 'PageMaker 7 create tables without plugins|Adobe Table 3.0 PageMaker table editor|PageMaker manual table grid|PageMaker borders and shapes|Word table to PMD converter|PageMaker rectangle and line tools|DTP table practical PageMaker',
  '/blog/why-indian-printing-presses-use-adobe-pagemaker-7-2026/': 'why Indian printing presses use PageMaker 7|PageMaker DTP workflow India 2026|legacy PageMaker print shops|Hindi DTP PageMaker legacy workflow|PageMaker course publishing India|PageMaker migration and archiving|PMD converter for Indian DTP students',
  '/blog/svg-vector-logo-to-pagemaker-7-pmd/': 'SVG to PageMaker 7 PMD converter|SVG vector logo to PMD|convert SVG artwork to PageMaker|PageMaker SVG import limitation|SVG rasterisation for PMD|logo sizing and DPI PageMaker|PageMaker image converter SVG output',
  '/blog/adobe-pagemaker-online-vs-design-studio/': 'Adobe PageMaker online|Adobe PageMaker 7.0 online|Adobe PageMaker online editor|Adobe PageMaker online free|PageMaker online editor free|PageMaker online practice vs desktop|PageMaker software or browser editor',
  '/blog/pagemaker-android-apk-ya-browser/': 'Adobe PageMaker 7.0 APK|PageMaker download APK for Android|PageMaker 7.0 download APK|PageMaker 7 Android alternative|PageMaker for Android phone|PMD Converter mobile web app|PageMaker APK ya browser',
  '/blog/choosing-pagemaker-7-page-sizes-and-margins/': 'PageMaker 7 page sizes and margins|PageMaker portrait and landscape|PageMaker margin box|PageMaker full-page placement|choose a PageMaker template',
  '/blog/how-browser-local-pdf-to-pmd-works/': 'how PDF to PMD works|browser-local PDF to PMD|PageMaker 7 binary format|PageMaker twips|OLE2 CFB PMD file|TIFF JPEG in PMD',
  '/blog/what-you-can-change-in-an-image-based-pmd/': 'what can you edit in an image-based PMD|PageMaker resize placed image|can you edit PDF text in PageMaker|flattened PageMaker PMD|PageMaker graphic frame|add layers over a placed graphic',
};

const split = (terms: string) => terms.split('|').map(term => term.trim()).filter(Boolean);
function unique(terms: string[]): string[] {
  const seen = new Set<string>();
  return terms.filter(term => {
    const key = term.normalize('NFKC').toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function keywordsFor(path: string, title = ''): string[] {
  if (path === '/') return unique([
    'PMD Converter', 'PMDConverter', 'PMD Converter online', 'PageMaker converter', 'PageMaker converter online',
    'free PageMaker converter', 'Adobe PageMaker converter online', 'PageMaker 7 converter', 'Adobe PageMaker 7 toolkit',
    'create a PMD file', 'free PageMaker 7 tools', 'browser-local PMD conversion', 'PageMaker DTP tools',
    'PageMaker editorial templates', 'editable newspaper templates', 'PageMaker newsletter layouts', 'editorial publication design gallery',
    ...reverseAllTools.flatMap(tool=>split(tool.keywords)),
    ...[pdf, word, image, studio, templates, install, '/tutorials/', '/hi/', '/hinglish/', '/faq/',
      '/blog/pagemaker-android-apk-ya-browser/', '/blog/adobe-pagemaker-online-vs-design-studio/',
      '/tutorials/install-fonts-for-pagemaker-7/', '/tutorials/phone-se-pdf-ko-pmd-kaise-banaye/'].flatMap(key => split(groups[key])),
  ]);
  if (path.startsWith(templates) && path !== templates) {
    const name = title.split(' PageMaker 7 Template')[0].trim();
    return unique([
      name + ' PageMaker 7 blank template', name + ' PMD template', name + ' PageMaker template download',
      'Adobe PageMaker 7 ' + name + ' page size', name + ' blank PMD download', name + ' PageMaker margins',
    ]);
  }
  const reverse = reverseAllTools.find(tool=>tool.path===path);
  if(reverse) return unique(split(reverse.keywords));
  return unique(split(groups[path] ?? ''));
}
