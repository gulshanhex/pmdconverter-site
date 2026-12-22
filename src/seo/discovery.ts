import { reverseAllTools } from '../config/reverse-tools';
import { detailedGuide } from './ai-guide.mjs';
import { studioAnswers, imageAnswers, wordAnswers, installAnswers, existingFileAnswers, homeAnswers } from '../data/topic-faqs';
import {faqEntries,faqPlainText}from'../data/faq';
import {absolute,brand,staticPages}from'../config/site';
import {templatesList}from'../data/templates';
import {publishedEntries,pathFor}from'../config/editorial';
export async function siteGuide(full=false){
 const [tutorials,blog]=await Promise.all([publishedEntries('tutorials'),publishedEntries('blog')]);
 const lines=[`# ${brand}`,'','> Browser-local Adobe PageMaker toolkit: PDF, Word DOC/DOCX and images to PageMaker 7 (.pmd); recover readable PageMaker 7 (.pmd), 6.0 (.pm6) and 6.5 (.p65) into PDF, DOCX, RTF or images. Design Studio and blank/editable templates. Open-source MIT tools.','',
 'The hosted web application processes documents in the browser. Each nonblank exported PMD page contains one image; PDF text is not reconstructed as editable PageMaker text. Studio drafts retain editable text, shapes, image crops, pages and sides. Studio does not open existing PMD publications. Separate recovery tools can export readable PageMaker publications into PDF, DOCX, RTF and image formats; recovery is limited by original content. These tools do not run Adobe PageMaker or edit its native files.','',
 '## Create PageMaker 7 PMD (output)', 'New PMD files only. Direct PM6/P65 creation or conversion into these older formats is not supported.',`- [PDF to PMD converter](${absolute('/pdf-to-pagemaker-7-pmd-converter/')}): Select PDF pages, preview, export individual PMDs or a ZIP.`,
 `- [Word to PMD converter](${absolute('/word-doc-and-docx-to-pagemaker-7-pmd-converter/')}): Convert DOC and DOCX locally to PDF preview, select pages and export PMDs or ZIP.`,
 `- [Image to PMD converter](${absolute('/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/')}): Convert images into PageMaker publications.`,
 `- [PMD Design Studio](${absolute('/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/')}): Create newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter layouts.`,
 `- [22 PageMaker 7 blank templates](${absolute('/pagemaker-7-blank-templates/')}): Verified page sizes, exact twips and direct PMD downloads.`,'',
 '## Recover existing PageMaker files (input)', 'PageMaker 7.0 .pmd, 6.0 .pm6 and 6.5 .p65. Legacy recovery is experimental; unsupported fonts, artwork or effects may differ.', ...reverseAllTools.map(tool=>`- [${tool.label}](${absolute(tool.path)}): ${tool.description}`),'', '## Design and templates', `- [Shadi / wedding invitation and visiting card designs](${absolute('/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/')}#studio-designs): Browse Invitation and Visiting card publication types; edit a new Studio draft.`, `- [Editorial templates](${absolute('/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/')}?purpose=Editorial#studio-designs): Filter for Editorial designs.`, `- [Blank page sizes](${absolute('/pagemaker-7-blank-templates/')}): 22 native PMD blanks, including custom-size workflows for creating a bill book layout. There is no dedicated bill book template category.`,'',
 '## Tutorials',...tutorials.map(e=>`- [${e.data.title}](${absolute(pathFor(e))}): ${e.data.description}`),'',
 '## Guides',...blog.map(e=>`- [${e.data.title}](${absolute(pathFor(e))}): ${e.data.description}`),'',
 '## Privacy, storage and offline tools',
 'No document-upload conversion endpoint is used. Studio projects and original images autosave in IndexedDB on the current browser origin. Project backups include editable data and image assets and import as new drafts. Use backups to move from a temporary hosting domain to a permanent domain.',
 'The hosted PWA verifies a live same-origin endpoint before conversion/export. Installed CLI, module, local static HTML/CSS/JS workspace and local Studio work offline after installation. Native Python image/PDF conversion uses Pillow and PDFium without Node. Word conversion and the visual editor require a browser. Both pmdconverter and pmd-converter launch the terminal toolbox.',
 'A double-sided visiting card exports front.pmd and back.pmd at 85 × 55 mm. Each side remains editable in its Studio draft. The gallery includes 50 editable publications and 100 editions across ten categories, with a separate purpose filter including Editorial. Choose an edition to open a new Studio draft; replace all sample details before printing.','',
 '## Project sources','- [Engine, CLI and offline app](https://github.com/gulshanhex/pmdconverter)','- [Website and Studio source](https://github.com/gulshanhex/pmdconverter-site)',
 `- [FAQ](${absolute('/faq/')})`,`- [Privacy](${absolute('/privacy/')})`,`- [Sitemap index](${absolute('/sitemap-index.xml')})`,
 `- [Full Markdown guide](${absolute('/llms.md')})`];
 if(full)lines.push(detailedGuide,'','## Website FAQ reference',
 ...faqEntries.flatMap(item=>[`### ${item.question}`,faqPlainText(item),'']),
 ...[...homeAnswers,...studioAnswers,...imageAnswers,...wordAnswers,...installAnswers,...existingFileAnswers].flatMap(item=>['### '+item.question,item.answer,'']),
 '## Template reference',...templatesList.map(t=>`- [${t.name}](${absolute(t.pagePath)}): ${t.mmW} × ${t.mmH} mm; ${t.w} × ${t.h} twips.`),
 '','## Public page index',...staticPages.map(path=>`- ${absolute(path)}`));
 return lines.join('\n')+'\n';
}
