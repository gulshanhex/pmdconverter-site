import { absolute, type StructuredData } from '../config/site';

export type TopicAnswer = {
  question: string;
  answer: string;
  link?: { href: string; label: string };
};

const recoveryAnswers: TopicAnswer[] = [
  { question: 'How do I convert PMD, PM6 or P65 to PDF without Adobe PageMaker?', answer: 'Choose the matching browser recovery tool, select the original publication, review each readable page and download a PDF. PageMaker 6.0 (.pm6) and 6.5 (.p65) recovery is experimental. Fonts, linked art and unsupported effects can differ. No desktop PageMaker installation or document upload is required.', link: { href: '/tutorials/recover-pagemaker-files-to-pdf-word-images/', label: 'PageMaker recovery steps for all three versions' } },
  { question: 'Can I convert PageMaker files to Word or JPG, PNG and SVG?', answer: 'Yes. Readable PMD, PM6 and P65 files can be exported to visual DOCX/RTF, text-only DOCX if text is recoverable, or JPG, PNG, SVG, WebP, BMP and TIFF images. Visual Word exports contain page images; binary DOC is not supported and SVG may contain raster artwork.', link: { href: '/pmd-to-word-doc-docx-converter/', label: 'Open PMD to Word' } },
  { question: 'Can I create PM6 or P65 files from PDF, Word or images?', answer: 'No. Creation tools output PageMaker 7 (.pmd) files. PageMaker 6.0 (.pm6) and 6.5 (.p65) are supported as recovery inputs only; use the corresponding recovery converter for PDF, Word or image output.' },
];

export const homeAnswers: TopicAnswer[] = [
  { question: 'What is PMD Converter?', answer: 'PMD Converter creates PageMaker 7 (.pmd) files from PDF, Word and images and recovers readable PageMaker 7 (.pmd), 6.0 (.pm6) or 6.5 (.p65) publications to PDF, DOCX, RTF or images. It also offers Design Studio, blank PMD templates and editable Editorial designs. The browser processes files locally without document uploads.' },
  { question: 'Can I make a PageMaker 7 PMD online without installing Adobe PageMaker?', answer: 'Yes. Use a converter for a finished PDF, Word file or image, or start a new layout in Design Studio. The hosted tool needs internet to verify an export, but your files are processed on your device. To open the resulting .pmd as a publication, use desktop PageMaker.', link: { href: '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/', label: 'Practice PageMaker layouts online' } },
  ...recoveryAnswers,
  { question: 'Will a new PMD be editable or open in a browser?', answer: 'Converter and Studio exports are image-based, so individual text and shapes are not editable in the exported file. Studio can reopen its own editable project backup, not an existing .pmd. To view readable pages from existing publications, try the separate PMD to PDF recovery tool or export from desktop PageMaker.', link: { href: '/tutorials/open-pagemaker-pmd-and-export-pdf/', label: 'Open a PMD file and export it to PDF' } },
];

export const studioAnswers: TopicAnswer[] = [
  { question: 'Can I use Adobe PageMaker online?', answer: 'This site does not run Adobe PageMaker online. PMD Design Studio is a free browser-based tool for creating new PageMaker layouts and exporting them as .pmd files for the desktop app.', link: { href: '/blog/adobe-pagemaker-online-vs-design-studio/', label: 'Compare Desktop PageMaker and Design Studio' } },
  { question: 'How do I create a PMD file online from scratch?', answer: 'Choose a page size and a publication type, then add text, shapes or images and select Export PMD. You can also start with a Studio design, such as a visiting card, flyer or brochure.', link: { href: '/tutorials/design-studio/', label: 'Follow the Studio walkthrough' } },
  { question: 'Can I open or edit an existing PageMaker file in Studio?', answer: 'No. Studio can reopen its own saved drafts and .pmd-studio.json backups. It cannot open or edit an existing .pmd. Keep your backup to edit text and shapes later; the exported PMD contains one flattened image per page.' },
  { question: 'How do I use Design Studio on a phone or desktop?', answer: 'Phone users switch between Canvas, Pages & layers and Properties and swipe the design tool strip. Wide desktop windows show the canvas and side panels together. Start with the guide for your device.', link: { href: '/tutorials/design-studio/', label: 'Choose a phone or desktop guide' } },
  { question: 'How do I crop a photo in Design Studio?', answer: 'Select a photo, open Properties and choose Crop photo. Choose a source ratio or drag the crop area, enter percentages, check the photo-frame preview, then apply or cancel. The source image stays unchanged.', link: { href: '/tutorials/design-studio-photo-crop/', label: 'Follow the phone and desktop photo crop guide' } },
  { question: 'Can I select and align more than one object in Design Studio?', answer: 'Yes. Use Select multiple in Pages & layers or Shift-click on desktop. With several selected layers, Properties shows batch alignment, equal spacing when there are at least three objects with enough room, and arrange actions. Selection is temporary and the layers remain independent.', link: { href: '/tutorials/design-studio-edit-and-arrange/', label: 'Learn batch alignment and layer selection' } },
  { question: 'How do I find Editorial-purpose Studio publications?', answer: 'Open Editorial Templates from the homepage or browse the editable publications and set Purpose to Editorial. The gallery has 50 publication families with 100 editions in total. Choose an edition and Use this design to open it as a separate draft.', link: { href: '/blog/design-studio-blank-page-vs-editable-publication/', label: 'Compare blank pages and editable publications' } },
  { question: 'Can I practice PageMaker layouts online without installing PageMaker?', answer: 'Yes. For PageMaker online practice, start with a blank page or a Studio design and arrange text, photos and shapes in your browser. Studio is not an Adobe PageMaker emulator. Use desktop PageMaker to open the exported publication.' },
];

export const imageAnswers: TopicAnswer[] = [
  { question: 'How do I convert JPG, JPEG or PNG to PMD online?', answer: 'Add your JPG, JPEG or PNG images, choose a page size and placement, then select Convert to PMD. Download the individual PageMaker files or the ZIP for multiple results.' },
  { question: 'Can I convert multiple images to PageMaker at once?', answer: 'Yes. Add multiple images to the same batch. The image converter creates one PMD publication per image, not one combined multipage publication.' },
  { question: 'Can I edit text in a JPG after converting it to PMD?', answer: 'No. Text that is already part of the image stays part of that image. Conversion does not recognize it or turn it into editable PageMaker text.' },
];

export const wordAnswers: TopicAnswer[] = [
  { question: 'How do I convert a Word file to PageMaker online?', answer: 'Add a DOCX or supported Word 97–2003 DOC file, review the PDF preview, select pages and choose Convert to PMD. Download the files or a ZIP.', link: { href: '/tutorials/word-to-pmd-converter/', label: 'See the Word to PMD walkthrough' } },
  { question: 'Can I convert DOC and DOCX without uploading the Word document?', answer: 'Yes. A supported DOC or DOCX is rendered on your device. The hosted converter needs internet for verification, but does not send the document to a conversion server.' },
  { question: 'Will my Word text and tables stay editable in PageMaker?', answer: 'No. The Word converter exports each selected page as an image. Review fonts, tables and page breaks in the preview before exporting.' },
];

export const installAnswers: TopicAnswer[] = [
  { question: 'Does PageMaker 7.0 have separate 32-bit and 64-bit Windows downloads?', answer: 'We have not verified separate installers for these Windows architectures. Check Settings → System → About → System type, then check your existing installation media before running setup. A successful Windows 11 launch on one machine does not establish compatibility with every build.' },
  { question: 'What is the Adobe PageMaker 7.0 official website?', answer: 'Adobe’s PageMaker Support Center is the official product reference. It is not a public installer download page.', link: { href: 'https://www.adobe.com/support/products/pagemaker.html', label: 'Adobe PageMaker Support Center' } },
  { question: 'Where can I download Adobe PageMaker 7.0 for Windows?', answer: 'Check Registered products in your Adobe account. Adobe does not provide a download for every older product, and we have not verified an official public PageMaker 7.0 installer. An existing third-party archive is linked in this guide, but its authenticity and license have not been independently verified. Prefer your own licensed installation media or ask your college lab.', link: { href: 'https://account.adobe.com/products', label: 'Open Adobe Registered products' } },
  { question: 'Can I follow the same setup steps on Windows 7, 10 and 11?', answer: 'The basic steps are the same if your licensed installer runs: open setup, follow the wizard and test reopening a saved publication. Compatibility varies by Windows build and system type. Microsoft no longer supports Windows 7.' },
  { question: 'Why does PageMaker not open after a Windows 10 or 11 install?', answer: 'First note the error, then try Microsoft’s Program Compatibility troubleshooter. If needed, follow the illustrated Properties → Compatibility steps above to check Windows XP (SP3) mode and reduced color settings. Apply one change at a time and retest. The fix is not guaranteed on every Windows build.' },
  { question: 'Is there an Adobe PageMaker 7.0 APK?', answer: 'The installer in this guide is for Windows, not Android. Studio is a separate browser tool for making new layouts and does not run the Adobe desktop app.', link: { href: '/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/', label: 'Create a new PageMaker layout in your browser' } },
];

export const existingFileAnswers: TopicAnswer[] = [
  ...recoveryAnswers,
  { question: 'How do I open an existing Adobe PageMaker PMD file?', answer: 'In a working licensed copy of Adobe PageMaker, choose File → Open and select the .pmd publication. Keep its original fonts and linked artwork available to check the layout.', link: { href: '/tutorials/open-pagemaker-pmd-and-export-pdf/', label: 'Open and inspect a PageMaker publication' } },
  { question: 'How do I convert a PageMaker PMD file to PDF?', answer: 'Use the browser PMD to PDF recovery tool, review the recovered pages, and download PDF without installing Adobe PageMaker. For the most faithful native export, use desktop PageMaker with the original fonts and artwork and File → Export → Adobe PDF if Distiller is configured.', link: { href: '/tutorials/open-pagemaker-pmd-and-export-pdf/', label: 'Follow the desktop PMD to PDF tutorial' } },
  { question: 'Can I view PageMaker files online or convert PMD to PDF here?', link: { href: '/pmd-to-pdf-converter/', label: 'Open the PMD to PDF recovery tool' }, answer: 'Yes, the separate recovery converter can preview readable PMD pages and export a PDF. Native file recovery may be incomplete; check any warnings and compare with the original. Renaming a .pmd file to .pdf does not convert it.' },
];

export const faqQuestion = ({ question, answer }: TopicAnswer) => ({
  '@type': 'Question',
  name: question,
  acceptedAnswer: { '@type': 'Answer', text: answer },
});

export const topicFaqSchema = (path: string, entries: TopicAnswer[], language = "en"): StructuredData => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  inLanguage: language,
  '@id': absolute(path) + '#webpage',
  mainEntity: entries.map(faqQuestion),
});
