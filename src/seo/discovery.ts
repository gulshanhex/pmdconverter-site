import {absolute,brand,staticPages}from'../config/site';
import {templatesList}from'../data/templates';
import {publishedEntries,pathFor}from'../config/editorial';
export async function siteGuide(full=false){
 const [tutorials,blog]=await Promise.all([publishedEntries('tutorials'),publishedEntries('blog')]);
 const lines=[`# ${brand}`,'','> Browser-local PDF and image to Adobe PageMaker 7 PMD conversion, blank page templates, and an editable PMD Design Studio. Open-source MIT tools.','',
 'The hosted web application processes documents in the browser. Each exported PMD page contains one image; PDF text is not reconstructed as editable PageMaker text. Studio drafts retain editable text, shapes, image crops, pages and sides.','',
 '## Tools',`- [PDF to PMD converter](${absolute('/')}): Select PDF pages, preview, export individual PMDs or a ZIP.`,
 `- [Image to PMD converter](${absolute('/image-to-pmd-converter/')}): Convert images into PageMaker publications.`,
 `- [PMD Design Studio](${absolute('/pmd-design-studio/')}): Create newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter layouts.`,
 `- [22 PageMaker 7 blank templates](${absolute('/pagemaker-7-blank-templates/')}): Verified page sizes, exact twips and direct PMD downloads.`,'',
 '## Tutorials',...tutorials.map(e=>`- [${e.data.title}](${absolute(pathFor(e))}): ${e.data.description}`),'',
 '## Guides',...blog.map(e=>`- [${e.data.title}](${absolute(pathFor(e))}): ${e.data.description}`),'',
 '## Privacy, storage and offline tools',
 'No document-upload conversion endpoint is used. Studio projects and original images autosave in IndexedDB on the current browser origin. Project backups include editable data and image assets and import as new drafts. Use backups to move from a temporary hosting domain to a permanent domain.',
 'The hosted PWA verifies a live same-origin endpoint before conversion/export. Installed CLI, module, local static HTML/CSS/JS workspace and local Studio work offline after installation. The visual editor requires a browser. Both pmdconverter and pmd-converter launch the terminal toolbox.',
 'A double-sided visiting card exports front.pmd and back.pmd at 85 × 55 mm. Each side remains editable in its Studio draft. Ready-made artwork is future work; only published designs can enter the gallery.','',
 '## Project sources','- [Engine, CLI and offline app](https://github.com/gulshanhex/pmdconverter)','- [Website and Studio source](https://github.com/gulshanhex/pmdconverter-site)',
 `- [FAQ](${absolute('/faq/')})`,`- [Privacy](${absolute('/privacy/')})`,`- [Sitemap index](${absolute('/sitemap-index.xml')})`,
 `- [Full Markdown guide](${absolute('/llms.md')})`];
 if(full)lines.push('','## Template reference',...templatesList.map(t=>`- [${t.name}](${absolute(t.pagePath)}): ${t.mmW} × ${t.mmH} mm; ${t.w} × ${t.h} twips.`));
 return lines.join('\n')+'\n';
}
