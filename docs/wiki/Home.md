# PMD Converter website and Design Studio

Use the [hosted workspace](https://pmdconverter.app/) to turn documents or images into PMD, or design a publication from scratch. For scripted or fully offline conversion, see the [engine Wiki](https://github.com/gulshanhex/pmdconverter/wiki).

| I want to… | Start here |
| --- | --- |
| Convert PDF, JPG/PNG, or DOC/DOCX | [Conversion workflows](Usage) |
| Create or recover an editable design | [Design Studio](Design-Studio) |
| Install as an app or work offline | [Setup](Setup) |
| Fix an export, layout, or storage problem | [Troubleshooting](Troubleshooting) |
| Maintain the Astro site, PWA, or deployment | [Developer guide](Developer-guide) |
| Open and check a PMD on Windows | [PageMaker verification](PageMaker-verification) |

**Keep both files when editing matters:** a Studio project backup preserves layers; a PMD export contains flattened artwork. The hosted site processes your documents in the browser and requires online verification for conversion/export; the installed local workspace can run offline after setup.

[Website source](https://github.com/gulshanhex/pmdconverter-site) · [Website releases](https://github.com/gulshanhex/pmdconverter-site/releases) · [Live build identity](https://pmdconverter.app/version.json)

## Current workspace

The homepage links to PDF, image and Word converters, Design Studio, blank-page presets, and the Editorial-purpose publication gallery. [Open Editorial layouts directly](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs). A Studio starter has editable text and art; a blank PMD is an empty native PageMaker publication. Studio exports are flattened images.

See [feature-by-feature illustrated tutorials](https://pmdconverter.app/tutorials/) or browse the [source repository](https://github.com/gulshanhex/pmdconverter-site).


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
