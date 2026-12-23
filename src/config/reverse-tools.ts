const baseReverseTools = [
  { art: 'reverse-pdf', path: '/pmd-to-pdf-converter/', label: 'PMD → PDF Converter', title: 'Adobe PageMaker 7 PMD to PDF Converter Online', description: 'Open readable Adobe PageMaker 7 (.pmd) publications and export their pages as PDF without desktop PageMaker.', action: 'Convert to PDF', kind: 'RECOVER PUBLICATIONS', formats: ['pdf'], accept: '.pmd', keywords: 'PMD to PDF converter|PMD file to PDF|PageMaker to PDF converter online|PageMaker PDF recovery|open PMD file as PDF|convert PMD to PDF' },
  { art: 'reverse-word', path: '/pmd-to-word-doc-docx-converter/', label: 'PMD to Word Converter', title: 'PMD to Word Converter Online — PageMaker 7 to DOCX', description: 'Convert PageMaker 7 .pmd to Word online: download visual DOCX or RTF, or extract readable text where available. Preview locally without uploading your file.', action: 'Convert to Word', kind: 'RECOVER DOCUMENTS', formats: ['docx','docx-text','rtf'], accept: '.pmd', keywords: 'PMD to Word converter|PMD to DOCX converter|PageMaker to Word|PageMaker to DOCX|PMD to Word document|PMD to RTF converter' },
  { art: 'reverse-image', path: '/pmd-to-image-jpg-png-svg-converter/', label: 'PMD → Image Converter', title: 'Adobe PageMaker 7 PMD to JPG, PNG, SVG & Image Converter', description: 'Recover readable Adobe PageMaker 7 (.pmd) pages as JPG, PNG, SVG, WebP, BMP or TIFF images.', action: 'Convert to image', kind: 'RECOVER ARTWORK', formats: ['png','jpg','jpeg','svg','webp','bmp','tiff','tif'], accept: '.pmd', keywords: 'PMD to JPG converter|PMD to JPEG converter|PMD to PNG converter|PMD to SVG converter|PMD to WebP converter|PMD to TIFF converter|PMD to BMP converter|PageMaker to image converter' },
  { art: 'reverse-pm6', path: '/pagemaker-6-pm6-file-converter/', label: 'PageMaker 6.0 (.pm6) recovery', title: 'Adobe PageMaker 6.0 PM6 File Converter Online', description: 'Experimental recovery of readable pages from older PageMaker 6.0 files.', action: 'Recover PM6 files', kind: 'LEGACY PAGEMAKER', formats: ['pdf','docx','docx-text','rtf','png','jpg','jpeg','svg','webp','bmp','tiff','tif'], accept: '.pm6', keywords: 'PageMaker 6.0 PM6 file converter|PM6 to PDF|PM6 to DOCX|PM6 to Word|PM6 to image|PM6 file viewer' },
  { art: 'reverse-p65', path: '/pagemaker-6-5-p65-file-converter/', label: 'PageMaker 6.5 (.p65) recovery', title: 'Adobe PageMaker 6.5 P65 File Converter Online', description: 'Experimental recovery of readable pages from older PageMaker 6.5 files.', action: 'Recover P65 files', kind: 'LEGACY PAGEMAKER', formats: ['pdf','docx','docx-text','rtf','png','jpg','jpeg','svg','webp','bmp','tiff','tif'], accept: '.p65', keywords: 'PageMaker 6.5 P65 file converter|P65 to PDF|P65 to DOCX|P65 to Word|P65 to image|P65 file viewer' },
] as const;
const legacyVersions = [
 {ext:'pm6',version:'6.0',short:'PM6'},
 {ext:'p65',version:'6.5',short:'P65'},
] as const;
const outputs = [
 {key:'pdf', title:'PDF', suffix:'pdf-converter', formats:['pdf'], description:'recover readable pages as PDF', term:'PDF file'},
 {key:'word', title:'Word', suffix:'word-doc-docx-converter', formats:['docx','docx-text','rtf'], description:'recover visual DOCX, RTF or available text', term:'Word document'},
 {key:'image', title:'Images', suffix:'image-jpg-png-svg-converter', formats:['png','jpg','jpeg','svg','webp','bmp','tiff','tif'], description:'recover pages as images or ZIP', term:'image file'},
] as const;
const legacySpecific = legacyVersions.flatMap(v=>outputs.map(o=>({
 art:`reverse-${v.ext}-${o.key}`, path:`/${v.ext}-to-${o.suffix}/`,
 label:o.key==='word'?`${v.short} to Word Converter`:`${v.short} → ${o.title} Converter`,
 title:o.key==='word'?`${v.short} to Word Converter Online — PageMaker ${v.version} to DOCX`:`Adobe PageMaker ${v.version} ${v.short} to ${o.title} Converter Online`,
 description:o.key==='word' ? (v.ext==='pm6' ? 'Recover PageMaker 6.0 .pm6 files to Word DOCX or RTF in your browser. Extract available text or export visual pages; experimental recovery, no file upload.' : 'Convert PageMaker 6.5 .p65 publications to Word DOCX or RTF. Preview recovered pages or extract available text locally; experimental recovery, no file upload.') : `Adobe PageMaker ${v.version} (.${v.ext}) experimental browser recovery: ${o.description} without desktop PageMaker.`,
 action:`Recover as ${o.title}`, kind:'LEGACY PAGEMAKER',
 formats:o.formats, accept:`.${v.ext}`,
 keywords:[`${v.short} to ${o.title} converter`,`PageMaker ${v.version} to ${o.title}`,`convert ${v.short} to ${o.term}`,`online ${v.short} ${o.title} recovery`,`export ${o.title} from ${v.short}`,`open .${v.ext} as ${o.title}`].join('|'),
})));
export const reverseTools = [...baseReverseTools.slice(0,3),...legacySpecific];
export const reverseAllTools = [...reverseTools,...baseReverseTools.slice(3)];
export const reversePaths = reverseAllTools.map(tool => tool.path);
export const formatLabels: Record<string,string> = { pdf:'PDF · visual pages', docx:'DOCX · page images', 'docx-text':'DOCX · extract readable text (if available)', rtf:'RTF · Word-compatible page images', png:'PNG · lossless image', jpg:'JPG · compressed image', jpeg:'JPEG · compressed image', svg:'SVG · recovered page artwork', webp:'WebP · compressed image', bmp:'BMP · bitmap image', tiff:'TIFF · lossless bitmap', tif:'TIF · TIFF bitmap' };
