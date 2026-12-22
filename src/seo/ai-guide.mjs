export const detailedGuide = `
## Choose the correct tool

| User task | Tool | Result |
| --- | --- | --- |
| Preserve PDF page appearance | PDF to PMD | One flattened PMD per selected PDF page, or ZIP |
| Convert DOC/DOCX | Word to PMD | Local Word rendering to PDF, shared preview and PMD/ZIP |
| Place a photo, logo or scan | Image to PMD | Image placed on a chosen or matching page |
| Recover an existing PageMaker 7 PMD, 6.0 PM6 or 6.5 P65 publication | Matching recovery tools | Best-effort PDF, visual DOCX/RTF, text-only DOCX where available, or images |
| Create/edit individual text, photos and shapes | Design Studio | Editable browser draft/JSON backup; flattened PMD export |
| Start with a truly blank PageMaker publication | Blank templates | Native blank .pmd download at one of 22 sizes |
| Script image/PDF conversions | Node CLI/API or independent Python | Local files without document uploads |

PMD means Adobe PageMaker publication, not Markdown or MikuMikuDance. This tool does not turn flattened PDF/Word artwork into native editable PageMaker text. Generated files and all bundled templates have been tested and confirmed to open natively in Adobe PageMaker 7. Automated byte, geometry, browser and cross-language parity tests provide additional structural coverage. Do not promise lossless Word layout, OCR, editable PMD text or guaranteed AI/search rankings.

## Reverse PageMaker recovery: complete workflow

1. Choose the matching tool: /pmd-to-pdf-converter/, /pmd-to-word-doc-docx-converter/, /pmd-to-image-jpg-png-svg-converter/; for legacy extensions use /pm6-to-pdf-converter/, /pm6-to-word-doc-docx-converter/, /pm6-to-image-jpg-png-svg-converter/, /p65-to-pdf-converter/, /p65-to-word-doc-docx-converter/ or /p65-to-image-jpg-png-svg-converter/. Supported wrong-file selections warn and then transfer locally to the matching converter.
2. Select the original publication on the device. A recognized generated PMD or blank template is decoded locally; other readable PageMaker publications use the browser WebAssembly importer.
3. Review recovered page count, geometry, preview and limitations. Font substitution, missing linked graphics and unsupported effects can change the result.
4. Download PDF, image-based DOCX or genuine Word-compatible RTF, or extracted-text DOCX only when native text was recovered. Binary .doc export is not supported. Image options: PNG, JPG/JPEG, SVG, WebP, BMP, TIFF/TIF; multiple image pages download in a ZIP. Higher DPI cannot restore lost detail. SVG may embed original raster artwork.
5. The hosted tool verifies online availability but never uploads the publication. The installed browser app works offline. Recovery does not edit the original PMD, restore Studio layers or guarantee native PageMaker appearance.

## PDF to PMD: complete workflow

1. Open /pdf-to-pagemaker-7-pmd-converter/. Choose Browse PDF, drop a PDF, or paste a file from the clipboard.
2. On a phone, expand Conversion options to change presets. Once loaded, review thumbnails and the page preview. Select pages/ranges rather than exporting unwanted pages.
3. Choose a blank preset or matching source size, placement and rendering quality/DPI. Review margins and any auto-fit for oversized pages; preview and output use the same physical page geometry.
4. Convert, then download each .pmd or the ZIP. Each selected page is a separate publication; a multi-page source does not become one editable multi-page PageMaker document.
5. Keep the source PDF for revisions. For editable original layouts use Studio. Password-protected PDFs need the password; invalid files must be replaced, not silently interpreted as images.

## Word DOC/DOCX to PMD: complete workflow

1. Open /word-doc-and-docx-to-pagemaker-7-pmd-converter/ and browse/drop/paste DOC or DOCX files. Files are rendered on the device into PDF pages; no upload conversion service is used.
2. Review every rendered page, especially Hindi text, fonts, tables, pictures, page breaks and multi-column layouts. Noto Sans Devanagari fallback is bundled; exact typography still depends on source fonts and supported browser layout features.
3. Use the shared PDF thumbnails, page selection, placement and export controls. Download individual PMDs or a ZIP.
4. Some legacy DOC variants expose only plain-text recovery. Those are rejected to avoid silently losing tables/images. Save such a file as DOCX or PDF in Word/LibreOffice and retry. Supported legacy DOC rendering can still show an approximation warning.
5. Limits: 20 MB per Word file; batch maximum 30 files / 80 MB; expanded DOCX ZIP maximum 80 MB / 4,000 entries; maximum 100 rendered pages and 12 million rendered pixels per page; legacy DOC parsing has a 30-second worker timeout. Split oversized documents or export a reviewed PDF first.

## Image to PMD: complete workflow

1. Open /jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/, then browse, drop or paste supported image files. Use the formats advertised by the current picker; a document routed here by mistake is handed to its proper converter.
2. Choose page dimensions/preset and placement. Check orientation, aspect ratio, margins, crop and white background behind transparency in preview. Image detail is limited by the original resolution; increasing output DPI cannot recover missing pixels.
3. Convert and download each PMD or ZIP. Keep the original image for edits. EXIF orientation is applied locally.

## File handoff between converter families

PDF, image, Word, PMD, PM6 and P65 tools transfer the actual selected files between supported input families when browse/drop/paste identifies another supported type. Mixed groups are routed by type. A transferred file should arrive without selecting it again. Transfers expire after two minutes. If browser storage is blocked, the transfer expired, or the new tool reports no file, choose the file again; do not claim a filename alone was converted. Storage is local to this origin/browser.

## Design Studio: build an editable layout

1. Open /adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/. Choose one of 22 blank presets, Custom page size, or a starter design. The gallery contains 50 editable publications and 100 editions (two editions per publication), five publications per category: newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter. Use Publication type and Purpose to filter; the homepage Editorial Templates card opens /adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs with Editorial selected. Editorial is a purpose, not a separate editor. Choose an edition and Use this design to create a new editable draft, or Print PDF for the original sample print PDF. Replace all sample names/contact details before printing.
2. Set publication type/title, width/height in mm, inches or points, and orientation. A preset or custom sheet determines actual output dimensions. For a visiting card or ID, check the finished item size separately from the reference sheet. Two-sided cards/brochures retain independent sides.
3. Add Text, Photo, Rectangle, Ellipse or Line. Double-click a text frame or choose Edit text. Ctrl/Cmd+Enter finishes editing. Properties exposes the selected layer’s common text, photo and color controls first. Use Position & size for exact coordinates/rotation, Advanced typography for detailed text settings, and Stroke options for border width/style. Native color pickers or HEX inputs edit the supported layer colors, and Align to page positions one selected object at an edge or center. Select multiple in Pages & layers (or Shift-click on desktop) for contextual batch alignment, equal spacing where at least three objects fit, duplicate, reorder, lock, hide and delete. Drag a selected object to move the selection together; this is not persistent grouping. Page background changes the active page only; reset returns it to white.
4. Import a local TTF/OTF font when an exact font is required. The draft and backup carry font files and original photos. A substitute system font may alter wrapping.
5. Select a photo and choose Crop photo (in Properties or Quick actions). Choose a source crop ratio (Original, Square, Portrait, Landscape or Freeform), drag the source selection or its handle, or adjust the percentages. Presets do not resize the existing photo frame. The separate frame preview uses the same cover-fit logic as the page renderer. Apply crop records one undoable edit, Cancel discards it, and the original image stays in the draft.
6. Use the layer list to select, reorder, duplicate, lock/unlock and hide/show elements. Locked layers cannot move/edit; hidden layers do not export. Duplicate/add pages for independent layouts. Undo/redo reverse supported edits.
7. Right-click a canvas element, layer or page tab, or tap Quick actions. Copy/cut/paste layers between pages of this draft, insert elements, reorder, adjust pages, preview/export or save an editable backup. Text inputs retain their normal browser text menu. Shift+F10 opens the canvas menu; arrows navigate; Escape/Close dismisses it.
8. Enable Snap at 1, 5 or 10 pt for dragging/resizing; Alt bypasses it. Arrow keys nudge 1 pt, Shift moves 10 pt. Fit page and zoom up to 500% affect only the view. On phones the common action row keeps Undo, Redo, Preview, Export PMD and Quick actions reachable; swipe the secondary Design & page tools strip for insert, view and page controls. Use Canvas, Pages & layers and Properties workspace buttons.
9. Page setup changes existing width/height/orientation across all pages/sides. Keep element positions or scale artwork proportionally. Inspect edges: elements beyond the page are cropped on export. Undo can restore dimensions/artwork. Custom sizes survive reload and backups.
10. Wait for Saved on this device. Drafts autosave to IndexedDB. Download an editable JSON project backup before moving devices/domains or clearing browser data. Import creates a new draft; older drafts upgrade on open. New photo/font storage also reads older Blob records.
11. Preview, check dimensions, then export. A two-sided visiting card exports front.pmd and back.pmd at the finished size. Every PMD page contains one rendered image; individual editable layers remain in the Studio draft/backup.

## Blank templates

Open /pagemaker-7-blank-templates/. Filter Print, Magazine or Screen. Design starts a Studio draft at that size; Download saves the native blank PMD. Open a template detail page for mm, points, inches, twips and usage notes. One inch is 72 points or 1,440 twips; one point is 20 twips. Do not confuse the 22 blank presets with the 50 editable publications with 100 editions.

## CLI installation and automation

Use Node.js 24.22.3 or newer. Download the npm tarball from the engine GitHub release; it is a normal npm package even without npm-registry publication. Open a terminal in its download folder. Substitute the actual downloaded filename below and run separate commands:

~~~sh
npm install --global ./pmd-converter-VERSION.tgz --foreground-scripts
pmdconverter doctor
pmd-converter studio
~~~

Both command names launch the same toolbox. Windows PowerShell can use npm.cmd / pmdconverter.cmd / pmd-converter.cmd. The global npm launcher directory must be on PATH (npm prefix -g; its bin directory on macOS/Linux). First install needs dependencies from the network; installed conversions and Studio work offline. Keep the local server terminal running and reuse the same host/port to return to drafts.

~~~sh
pmdconverter photo.png --output photo.pmd --dpi 150 --quality 92
pmdconverter book.pdf --output pages.zip --pages 1,3-5
pmdconverter inspect photo.pmd
pmd-converter web --port 4177 --no-open
pmd-converter word --no-open
~~~

Use --force only to intentionally replace existing output. For encrypted Node CLI PDFs use PMD_PASSWORD or the dashboard's masked prompt, not a password in a public command line. Use the CLI help/README for all current flags. Choose Word → PMD (DOC / DOCX) in the toolbox or run pmd-converter word to launch the local Word page. Word rendering and Studio editing require the browser workspace; no native Word CLI renderer is claimed.

## JavaScript integration

Install the downloaded tarball locally in your application directory to resolve module imports. A global CLI install alone does not provide project-local imports. The package exports browser conversion and pmd-converter/node for Node operations. Serve PDF.js and template assets from the same origin for browser PDF conversion.

~~~js
import { openPdf } from 'pmd-converter';
const pdf = await openPdf(file, {
  pdfjsPath: '/assets/pdfjs/', templatesPath: '/assets/templates/'
});
try {
  const result = await pdf.convertPage(1);
  // result.bytes is the PMD Uint8Array. Save it as a .pmd download.
} finally { await pdf.close(); }
~~~

Use src/converter.d.ts and src/node.d.ts in the engine repo for exact options/return types. Reuse the existing shared writer, geometry, ZIP and export renderer; changing a file extension to .pmd does not create a PageMaker publication.

## Independent Python installation, CLI and API

The distribution is named pmd-converter-bridge for compatibility, but conversion is now independent Python: Pillow decodes images, PDFium renders PDFs, and the Python writer builds PMD bytes. It does not launch Node, npm or a JavaScript subprocess. Python 3.9+ and compatible Pillow/pypdfium2 dependencies are required. Download the native Python wheel from the engine release, or install the python directory from a clone:

~~~sh
python -m pip install ./python
python -m pmd_converter photo.png --output photo.pmd --dpi 150
python -m pmd_converter book.pdf --output selected.zip --pages 1,3-5
~~~

~~~python
from pmd_converter import convert_image, convert_pdf
convert_image('photo.png', 'photo.pmd', dpi=150, quality=92)
convert_pdf('book.pdf', 'selected.zip', pages='1,3-5', dpi=120)
~~~

The functions return pathlib.Path. Use overwrite=True / CLI --force only deliberately. Placement modes are margins, uniform, full and template. Native Python does image/PDF conversion; Word and visual Studio editing require the browser app. Platform dependency wheels must be downloaded before fully offline installation. Android native Python/PDFium is unverified; do not confuse it with tested Node CLI in Termux.

## FAQs and troubleshooting

### Is this free and does it upload my documents?
The engine/site are MIT-licensed open-source tools. Document conversion runs locally, not through an upload endpoint. Studio drafts/assets are browser-local; the hosted app still fetches public runtime assets and performs online verification before conversion/export.

### Can I edit exported PMD text in PageMaker?
No editable native text reconstruction is promised. Each exported page is flattened artwork. Edit layers in Studio, or revise the source Word/PDF/image and export again.

### Has output been opened successfully in PageMaker 7?
Generated files and all bundled templates have been tested and confirmed to open natively in Adobe PageMaker 7. CFB signatures, geometry, pixels, CLI/browser downloads and Python/JS parity are also covered by automated tests.

### Why can I edit offline but cannot export on the hosted website?
The hosted PWA requires live same-origin verification for conversion/export. Draft editing/save and cached templates can work offline. Install the local toolbox for offline conversion/Studio export after dependencies are installed.

### Where did my draft go after changing the domain, browser or port?
IndexedDB is origin-specific. Return to the original origin or import a previously downloaded JSON backup. A backup preserves editable layers, fonts and images; a PMD download does not replace it.

### What should I do when saving fails or another tab has the draft?
The previous complete revision is preserved. Use Retry, download an editable backup, or open a separate copy when the conflict message offers it. Do not clear browser storage to repair a draft without keeping a backup first.

### Why is a DOC rejected or its layout different?
Legacy DOC reader coverage and browser fonts/layout vary. Text-only recovery is rejected to prevent silent formatting loss. Save as DOCX or a reviewed PDF, then retry; inspect all pages before exporting.

### Does scanned PDF or JPG conversion run OCR?
No OCR workflow is claimed. Raster text remains pixels. Use Studio to add new editable text separately.

### Why does a printed page have the wrong size, crop or margin?
Check finished item versus reference sheet, page setup, placement mode, source aspect ratio and preview. mm/in/pt are physical dimensions; browser zoom is not print size. Guides and snap grids are not printed artwork.

### Why are colors or fonts different on another device?
Check the selected light/dark theme and browser controls. Print output uses the artwork's colors, not UI theme. Missing fonts and printer color management can affect output; import the correct font and review preview rather than promising identical typography everywhere.

### Why does the installed command or module import fail?
Download the named tarball first, run commands separately in that folder, check Node version and npm PATH, then run doctor. Use .cmd launchers in PowerShell when needed. Install locally in your application folder for module imports; global CLI installation is separate.

### Can an AI agent build a design from these docs?
An agent can follow these workflows, use supported local APIs/CLI for image/PDF, or operate Studio to create editable layers and export. It still needs the user's content, dimensions and available fonts. There is no public document-upload API, native Word CLI, text-to-design API or published unattended Studio API. See docs/design-format.md for schema/asset rules when implementing a compatible design entry; do not invent selectors, endpoints, unsupported capabilities or a PMD format.

### Does allowing AI bots guarantee that an assistant will cite the site?
No. robots.txt expresses crawl permissions. llms.txt/llms.md supply readable public documentation. Each service decides whether/how to crawl, index, train on or cite it; hosting firewall rules can independently affect requests.

## Source-of-truth references for developers

- Engine README, CLI help, src/converter.d.ts, src/node.d.ts and python/README.md: APIs, flags, installation and native Python limits.
- Website docs/design-format.md and src/features/studio/model.js: editable document schema, custom dimensions, assets and published design catalog requirements.
- Both GitHub Wikis: Setup, Usage, Troubleshooting and Developer-guide.
- Latest engine/site release assets and SHA256SUMS: reproducible downloads; /version.json: hosted source revision and exact engine pin.
`;
