# PDF, image and Word conversion

Start by opening the tool for your source format. Choose a small, non-confidential file for your first run and keep the original after downloading.

| Tool | Workflow |
| --- | --- |
| [PDF to PMD](https://pmdconverter.app/pdf-to-pagemaker-7-pmd-converter/) | Browse/drop/paste, preview, select pages, export PMDs or ZIP. |
| [JPG/PNG to PMD](https://pmdconverter.app/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/) | Preview images, choose size/placement, convert individually or batch ZIP. |
| [Word to PMD](https://pmdconverter.app/word-doc-and-docx-to-pagemaker-7-pmd-converter/) | DOC/DOCX renders locally through PDF; inspect fonts/page breaks, select pages, export. |
| [Studio](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) | Pick an editable starter design or blank size, edit layers and export. |
| [22 blank templates](https://pmdconverter.app/pagemaker-7-blank-templates/) | Download genuine empty PageMaker presets; these are separate from finished starter designs. |

Wrong-tool files can be handed to their matching converter without selecting them again. For mixed batches, handle each file type in its matching tool. If browser storage is blocked, follow the displayed recovery instructions.

Studio includes 50 starter designs across ten categories. A PMD export flattens each page to one image. See [what you can edit after export](PageMaker-verification#what-you-can-edit-after-export).

**First conversion:** open or drop a file, confirm size and placement, inspect the preview, and export. For PDF and Word, select the intended pages before downloading a PMD or ZIP. For photos, verify orientation and margins. If an exact Word layout matters, export a PDF from Word and convert that instead.

[Design Studio workflow](Design-Studio) · [PageMaker acceptance checklist](PageMaker-verification)

[Tutorials](https://pmdconverter.app/tutorials/) · [Troubleshooting](Troubleshooting)

## Page setup and precise placement

Choose **Custom page size** on Studio home or **Page setup** in a draft. Set width/height in mm, inches or points, switch orientation and choose whether to scale artwork. The change applies to every side/page and supports undo, autosave and backup recovery. Turn on **Snap** for a 1, 5 or 10 pt grid; Alt temporarily bypasses snapping. Guides and grid do not appear in exported PMDs.

## Navigation and phone layout

The current section has a colored navigation pill. The sun/moon icon switches theme and keeps the preference on this device. Breadcrumbs appear above the page content. On phones the right-side menu uses 75% of the screen width and scrolls when needed. Template cards have separate Design and Download buttons; precise specifications stay on the detail page. Conversion options are collapsed on narrow layouts so the file picker appears first.

## Right-click and touch quick actions

Right-click a canvas element, layer or page tab, or use the Quick actions toolbar button on a phone. Copy/cut/paste layers between pages of the same draft; duplicate, lock/hide, reorder, insert elements, adjust pages, undo/redo, fit, preview/export and save an editable backup. Shift+F10 opens the canvas menu, arrow keys navigate, and Escape or Close dismisses it. Text inputs retain the browser editing menu. Photos and fonts are preserved through saves and backups, including older Blob-based drafts.

## Word from the terminal toolbox

Choose **Word → PMD (DOC / DOCX)** or run `pmd-converter word`. This launches the bundled local Word browser page for DOC/DOCX rendering, preview, page selection and PMD/ZIP export. It works offline after installation. It is not a native command-line Word renderer; native Python continues to handle image/PDF conversion independently.

## Try the tools before choosing your own document

Use the built-in **Try sample file** action on each converter to understand preview and download. PDF conversion supports a selected target size and proportionally fits source pages to it. Image Quick presets offer placement and sizing choices; inspect the preview. Word preview and output can differ from Microsoft Word if the necessary fonts are unavailable. The hosted site needs internet for export verification; file content remains local, without upload.

- [PDF tutorial](https://pmdconverter.app/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/)
- [Image tutorial](https://pmdconverter.app/tutorials/image-to-pagemaker-7-pmd/)
- [Hindi font troubleshooting](https://pmdconverter.app/tutorials/kruti-dev-devlys-unicode-mangal-pagemaker-font-fix/)

For exact printer source layouts, export a verified PDF from the original authoring application first. Use Studio to design a new editable project rather than to modify an existing PMD.


## Browser-local recovery of existing PageMaker files

[Open PMD Converter](https://pmdconverter.app/) or the installed browser workspace. Use [PMD to PDF](https://pmdconverter.app/pmd-to-pdf-converter/), [PMD to Word](https://pmdconverter.app/pmd-to-word-doc-docx-converter/), or [PMD to image](https://pmdconverter.app/pmd-to-image-jpg-png-svg-converter/). The [PM6](https://pmdconverter.app/pagemaker-6-pm6-file-converter/) and [P65](https://pmdconverter.app/pagemaker-6-5-p65-file-converter/) pages are experimental legacy import entry points.

Select a file (up to 64 MiB), review recovered pages and warnings, then choose an output. Visual PDF, DOCX and Word-compatible RTF preserve the recovered appearance as page images; native text can be exported separately to DOCX when available. Genuine binary DOC is not supported. Image formats: PNG, JPG/JPEG, SVG, WebP, BMP, TIFF/TIF; multi-page image outputs are ZIP archives. Native recovery can omit artwork, substitute fonts or change placement; inspect every page before printing. Generated PMD Converter pages are flattened and cannot recover original editable objects. This is not an existing PMD editor or a new Python/CLI reverse API. Hosted export uses its availability check, not document uploads; the installed browser workspace can run offline.

[Numbered phone and desktop recovery guide](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

### Legacy format tools and automatic file routing

The homepage lists nine reverse tools (PMD, PM6 and P65 × PDF, Word and Images). Together with the six existing tool/design/template cards, there are 15 cards. Existing combined legacy URLs remain available.

| Legacy input | PDF | Word | Images |
|---|---|---|---|
| PM6 (6.0) | [PDF](https://pmdconverter.app/pm6-to-pdf-converter/) | [Word](https://pmdconverter.app/pm6-to-word-doc-docx-converter/) | [Images](https://pmdconverter.app/pm6-to-image-jpg-png-svg-converter/) |
| P65 (6.5) | [PDF](https://pmdconverter.app/p65-to-pdf-converter/) | [Word](https://pmdconverter.app/p65-to-word-doc-docx-converter/) | [Images](https://pmdconverter.app/p65-to-image-jpg-png-svg-converter/) |

Selecting, dropping or pasting a supported file into a different converter displays a warning, then transfers it through short-lived browser-local storage and automatically opens the correct page. A wrong PageMaker version preserves the intended PDF, Word or image output family. Unknown files are not redirected; mixed batches present links for each destination. No document upload is involved. Native recovery limitations remain unchanged.

### Converter interface and 3D artwork

All forward and reverse converter pages share the original hero/dropzone, file browser, theme tokens, tool icons, preview frame and contextual export panels. Phone layouts keep safe gutters and show preview ahead of export settings. Wrong-file routing, native recovery and downloads are unchanged; failed replacements retain the previous usable preview.

The homepage and tool menus share the same fifteen tool identities. Nine original Blender-rendered transparent WebP reverse illustrations are below 20 KB each and match the tool-specific hero backgrounds in both themes. See [artwork build source](https://github.com/gulshanhex/pmdconverter-site/tree/main/scripts/brand-art).

[Updated numbered recovery tutorial](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/) includes actual phone and desktop screenshots. [Choosing PMD, PM6 and P65 output](https://pmdconverter.app/blog/pmd-pm6-p65-converter-pdf-word-images/) explains format tradeoffs.
