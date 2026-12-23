# PMD Converter Site

The Astro/PWA website and **PMD Design Studio** for [PMD Converter](https://pmdconverter.app/). The shared engine, color terminal dashboard, Node API, installers and packaged offline app live in [pmdconverter](https://github.com/gulshanhex/pmdconverter).

[![Current Design Studio desktop controls with an editable sample layout](public/media/docs/studio-guide-desktop-editor.webp)](https://pmdconverter.app/tutorials/design-studio-desktop/)

## Three ways to use PMD Converter

The engine, CLI, standalone web fallback and reusable module live in the [pmdconverter repository](https://github.com/gulshanhex/pmdconverter). This repository owns the full Astro/PWA website on top of that engine.

1. **CLI** — `pmd-converter` opens the arrow-key terminal dashboard. `pmd-converter convert input.pdf -o output.pmd` converts for automation; batch files, `--pages`, `templates`, `inspect`, `word`, `studio` and `doctor` are documented in the engine README. From a checkout, `npm run cli -- convert ...` runs the same entry point.
2. **Simple web UI** — `pmd-converter web` (or `npm start`, or `./start-web.sh 4177`) serves a lightweight local browser UI bundled with the engine. Before a full site build is bundled, the standalone `public/tool/` page includes PDF/image/template conversion plus links to the hosted site and GitHub repository. Releases serve the full Astro site snapshot from `public/app/`; both run on loopback, work offline for conversion, and never upload documents.
3. **Reusable module** — install `pmd-converter` locally and import `openPdf`, `convertImageToPmd` and `buildZip` in browser apps, or `openPdfNode`, `convertImageNode` and `inspectPmd` from `pmd-converter/node` in Node.js. Low-level writer/geometry subpaths and the native Python package in `python/` are also available. Read the [browser module tutorial](src/content/tutorials/browser-module.md) and [About → open-source modes](src/pages/about.astro).

## Use the live website

| Tool | Open online | What it does |
| --- | --- | --- |
| PDF → PMD | [PDF converter](https://pmdconverter.app/pdf-to-pagemaker-7-pmd-converter/) | Select pages, keep the original sheet or choose an exact standard target, fit proportions and export individual PMDs or ZIP |
| Word → PMD | [Word converter](https://pmdconverter.app/word-doc-and-docx-to-pagemaker-7-pmd-converter/) | Render supported DOC/DOCX, review Hindi/text/tables and export selected pages |
| Image → PMD | [Image converter](https://pmdconverter.app/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/) | Convert JPG, JPEG, PNG or SVG with real placement and quality presets |
| Design Studio | [Design Studio](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) | Create a new editable browser layout; retain a Studio backup |
| Blank PMD Templates | [22 blank templates](https://pmdconverter.app/pagemaker-7-blank-templates/) | Download native blank publications or start a new draft at that size |
| Editorial Templates | [Editorial gallery](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs) | Open the filtered Editorial-purpose editions in the same Studio gallery; choose an editable design or its sample print PDF |

All three converters provide a **Try sample** action, preview, native-format PMD downloads, a ZIP for multiple outputs and a clear Convert another action. User document processing takes place locally; the hosted export requires an online same-origin verification. The packaged loopback app supports offline export once installed.

> Studio creates **new layouts**, not an Adobe PageMaker emulator or an existing PMD editor. Each nonblank export contains one flattened page image. Individual text, photos and shapes remain editable in an on-device Studio draft or its .pmd-studio.json backup, not as native objects in the finished PMD. Blank templates are native empty publications.

## Run and verify

```sh
npm ci
npm run check
npm run dev
```

Use the Node version in `.nvmrc` or newer supported Node. `predev` / `prebuild` copy PDF.js and template assets from the pinned engine package, so the runtime and its assets stay aligned. The engine dependency is pinned to a specific Git commit. There is no CLI command in this repo’s CI; CLI tests belong to the engine repo.

## Tools and source ownership

| Surface | Source |
| --- | --- |
| PDF converter | `src/features/converter/` — UI, selection, previews; engine adapters re-export the package |
| Word converter | `src/features/word-converter/` — local DOC/DOCX to PDF, then shared PDF preview/export |
| Image converter | `src/features/image-converter/` — UI/preview, public package API for export |
| PMD Design Studio | `src/features/studio/` — model, editor, persistence, backup, renderer, export, catalog |
| Template entry points | `src/components/converter/TemplateCatalog.astro`, template directory/detail routes |
| Navigation / responsive behavior | `src/components/site/Header.astro`, `src/styles/responsive.css` |
| PWA / runtime policy | `src/features/site/pwa.js`, `src/pwa/` |

Open [Studio](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) and choose a blank size, custom dimensions or an editable publication. The home Editorial card applies the Editorial purpose filter and scrolls to the gallery. Design on a blank template carries its size into a separate new project. Existing draft links resume by stable local ID.

## Design Studio

Choose **Text** to type on the canvas. Double-click an existing text frame or select it and choose **Edit text**. Use **Ctrl/Cmd+Enter** to finish. Choose a system font or import a local TTF/OTF file to carry it with the draft and backup.

Use **Custom page size** or **Page setup** for width/height in mm, inches or points, orientation and optional artwork scaling. Resize, undo and recover custom pages like other draft changes.

Right-click the canvas, a layer or a page for contextual **Quick actions**, or use the visible Quick actions button on a phone after selecting an object or page. Copy/cut/paste layers between pages of the same draft, duplicate, lock/hide, reorder, insert elements, adjust pages, undo, preview/export or save a backup. Shift+F10 opens the canvas menu; arrows navigate and Escape closes it. Text fields keep their normal browser editing menu.

On desktop, Shift/Ctrl/Cmd-click selects more than one layer. On phones, use **Pages & layers → Select multiple** and **Done selecting**. Three or more unlocked visible layers can be equally spaced when room permits; use alignment and arrange actions in Properties. Each layer has a direct lock and eye icon, and a selected object has a rotation handle. Photos have an undoable Crop photo dialog with ratio presets and Apply/Cancel; original images stay intact. Color controls include a visual picker and HEX input. Noto Sans Devanagari is bundled for Unicode Hindi text in Studio. Page backgrounds, advanced position/size and exact typography options are contextual.

In **Export PMD**, check page dimensions and artwork, open Export options for a page range and download name, then download PMD or ZIP. Resolution adapts within the format budget. Save an editable backup alongside the result; use Restore backup to import it as a new draft.

Use **Line** for solid, dashed or dotted rules. Enable **Transparent fill** for outline-only shapes. Layer opacity runs from 0% to 100%. **Fit page** and zoom up to 500% change the view while preserving print dimensions.

Ten publication categories, independently editable pages / card sides, text formatting, original imported image Blobs, shapes, dragging/resizing, numeric coordinates, alignment, layer ordering, duplicate/delete, undo/redo, guides, preview and PMD/ZIP export.

Drafts autosave into IndexedDB using versioned documents and atomic metadata/image transactions. A save status becomes **Saved on this device** only when the current revision commits. Storage errors preserve the previous revision and offer Retry / Backup. Browser locks plus revision checks prevent silent cross-tab overwrites. Backups include editable documents, imported fonts and images and import as new drafts, including on another origin.

**Each PMD export page contains one image.** Editing elements remains possible in the Studio draft. Finished card size and selected sheet size are shown separately; a two-sided visiting card exports `front.pmd` and `back.pmd` at 85 × 55 mm.

[![Editable Editorial publication catalog](public/media/docs/studio-guide-editorial.webp)](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs)

[![Studio phone canvas with compact panels](public/media/docs/studio-guide-phone-canvas.webp)](https://pmdconverter.app/tutorials/design-studio-phone/)

## Hosted PWA versus installed tools

The hosted PWA requires live same-origin verification immediately before PDF/image/Word conversion and Studio export. Editing and saving stay on the device even if export cannot reach the server. The installed app bundled by the module repo runs on loopback, skips hosted verification and service workers, and works offline after installation. Studio still requires a browser for visual editing in either runtime.

Drafts are scoped to the browser’s origin; changing from the temporary domain to the permanent domain does not migrate IndexedDB automatically. Download a project backup and import it on the new origin. `site.config.json` records the production hosting origin; `SITE_ORIGIN` overrides it for a custom domain. This controls canonical URLs; internal tool links use route paths rather than a hard-coded hosting domain.

## Docs, screenshots and designs

- [All illustrated Studio guides](https://pmdconverter.app/tutorials/design-studio/) • [Phone](https://pmdconverter.app/tutorials/design-studio-phone/) • [Desktop](https://pmdconverter.app/tutorials/design-studio-desktop/)
- [Edit, align and arrange objects](https://pmdconverter.app/tutorials/design-studio-edit-and-arrange/) • [Crop photos](https://pmdconverter.app/tutorials/design-studio-photo-crop/) • [Back up and export](https://pmdconverter.app/tutorials/design-studio-save-and-export/)
- [Image converter](https://pmdconverter.app/tutorials/image-to-pagemaker-7-pmd/) • [Word converter](https://pmdconverter.app/tutorials/word-to-pmd-converter/) • [Hindi font troubleshooting](https://pmdconverter.app/tutorials/kruti-dev-devlys-unicode-mangal-pagemaker-font-fix/)
- [Terminal CLI tutorial](https://pmdconverter.app/tutorials/pmd-converter-terminal-cli/) • [Browser & Node module](https://pmdconverter.app/tutorials/javascript-pmd-converter-module/) • [Offline install, including Termux](https://pmdconverter.app/tutorials/install-self-hosted-tools/)
- [Site Wiki](https://github.com/gulshanhex/pmdconverter-site/wiki) • [Site releases](https://github.com/gulshanhex/pmdconverter-site/releases) • [Engine Wiki](https://github.com/gulshanhex/pmdconverter/wiki) • [Engine releases](https://github.com/gulshanhex/pmdconverter/releases)
- [Studio architecture and recovery](docs/studio.md)
- [Starter design format and catalog](docs/design-format.md)
- [Verification and changed-file map](docs/verification.md)
- [Screenshot provenance](docs/screenshots/README.md)

The catalog ships **50 original editable publication families and 100 editions**, five families per category. Editorial is a purpose filter within the gallery, not a separate editor. Visiting cards and brochures have independent sides. Replace sample copy before printing; device fonts can be replaced by imported fonts in a draft. These layouts are separate from the 22 blank PMD presets.

## Browser checks

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright pillow reportlab
python -m playwright install chromium
npm run build
python test/browser/studio-smoke.py
python test/browser/pwa-controls-smoke.py
python test/browser/studio-upgrade-smoke.py
python test/browser/studio-polish-smoke.py
python test/browser/converter-samples-smoke.py
python test/browser/template-target-smoke.py
python test/browser/article-language-smoke.py
python test/browser/editorial-home-smoke.py
python test/browser/studio-guides-smoke.py
python test/browser/seo-smoke.py
```

Use `PMD_TEST_CHROMIUM=/absolute/path/to/chromium` for an existing executable and `PMD_TEST_OUTPUT` to choose the Studio test’s output folder. Browser tests use synthetic files. They inspect PMD bytes and dimensions; they do not open Adobe PageMaker.

## Deployment and local app snapshots

Build with `npm run build`. Deploy `dist/` with the checked-in Wrangler configuration when ready. The GitHub-connected Cloudflare build publishes pushed main changes; check its deployed version before declaring a release live. To refresh the installed app, run the engine repo’s `npm run bundle:web -- ../pmdconverter-site/dist` after building the site. Preserve licenses for engine assets and supplied templates.

Both `pmdconverter` and `pmd-converter` open the same installed toolbox. The local browser frontend is shipped as static HTML, CSS and JavaScript; Node only serves those files on loopback.

## Current interface captures

[![Six live homepage tools including Editorial Templates](public/media/docs/site-home-editorial.webp)](https://pmdconverter.app/)

[![Dark phone view of the Editorial Templates card](public/media/docs/site-home-editorial-phone.webp)](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs)

![Current PDF web workspace](public/media/docs/site-home.png)

[![Image converter live sample and export settings](public/media/docs/image-guide-desktop.webp)](https://pmdconverter.app/tutorials/image-to-pagemaker-7-pmd/)

![Word converter](public/media/docs/word-tool.png)

[![Studio layers and lock controls on phone](public/media/docs/studio-guide-phone-layers.webp)](https://pmdconverter.app/tutorials/design-studio-edit-and-arrange/)

Web/Studio images are actual interface captures using synthetic sample content. Numbered arrows in the live guides match the adjacent written steps. CLI images preserve actual PTY output rendered in a terminal, rather than invented transcripts. Browser tests are not independent native PageMaker or physical phone tests.

Choose **Word → PMD (DOC / DOCX)** in the CLI toolbox or run `pmd-converter word` to open the bundled local Word browser tool.

![Actual Word converter launcher](public/media/docs/cli-word.png)

## Browser-local recovery of existing PageMaker files

[Open PMD Converter](https://pmdconverter.app/) or the installed browser workspace. Use [PMD to PDF](https://pmdconverter.app/pmd-to-pdf-converter/), [PMD to Word](https://pmdconverter.app/pmd-to-word-doc-docx-converter/), or [PMD to image](https://pmdconverter.app/pmd-to-image-jpg-png-svg-converter/). The [PM6](https://pmdconverter.app/pagemaker-6-pm6-file-converter/) and [P65](https://pmdconverter.app/pagemaker-6-5-p65-file-converter/) pages are experimental legacy import entry points.

Select a file (up to 64 MiB), review recovered pages and warnings, then choose an output. Visual PDF, DOCX and Word-compatible RTF preserve the recovered appearance as page images; native text can be exported separately to DOCX when available. Genuine binary DOC is not supported. Image formats: PNG, JPG/JPEG, SVG, WebP, BMP, TIFF/TIF; multi-page image outputs are ZIP archives. Native recovery can omit artwork, substitute fonts or change placement; inspect every page before printing. Generated PMD Converter pages are flattened and cannot recover original editable objects. This is not an existing PMD editor or a new Python/CLI reverse API. Hosted export uses its availability check, not document uploads; the installed browser workspace can run offline.

[Numbered phone and desktop recovery guide](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

[![Actual desktop recovery preview](public/media/docs/reverse-desktop-preview.webp)](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

[![Actual phone recovery preview](public/media/docs/reverse-phone-preview.webp)](https://pmdconverter.app/tutorials/recover-pagemaker-files-to-pdf-word-images/)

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

### IndexNow notifications

See [the PMD-specific IndexNow setup](docs/indexnow.md) for the build-time
`INDEXNOW_KEY_PMD` variable, safe dry runs and manual post-deployment notices.
The key is never committed or included in runtime JavaScript.
