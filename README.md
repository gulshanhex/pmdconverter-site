# PMD Converter Site

The Astro/PWA website and **PMD Design Studio** for [PMD Converter](https://pmdconverter.app/). The shared engine, color terminal dashboard, Node API, installers and packaged offline app live in [pmdconverter](https://github.com/gulshanhex/pmdconverter).

![PMD Design Studio with an editable two-sided card](public/media/docs/studio-desktop.png)

## Three ways to use PMD Converter

The engine, CLI, standalone web fallback and reusable module live in the [pmdconverter repository](https://github.com/gulshanhex/pmdconverter). This repository owns the full Astro/PWA website on top of that engine.

1. **CLI** — `pmd-converter` opens the arrow-key terminal dashboard. `pmd-converter convert input.pdf -o output.pmd` converts for automation; batch files, `--pages`, `templates`, `inspect`, `word`, `studio` and `doctor` are documented in the engine README. From a checkout, `npm run cli -- convert ...` runs the same entry point.
2. **Simple web UI** — `pmd-converter web` (or `npm start`, or `./start-web.sh 4177`) serves a lightweight local browser UI bundled with the engine. Before a full site build is bundled, the standalone `public/tool/` page includes PDF/image/template conversion plus links to the hosted site and GitHub repository. Releases serve the full Astro site snapshot from `public/app/`; both run on loopback, work offline for conversion, and never upload documents.
3. **Reusable module** — install `pmd-converter` locally and import `openPdf`, `convertImageToPmd` and `buildZip` in browser apps, or `openPdfNode`, `convertImageNode` and `inspectPmd` from `pmd-converter/node` in Node.js. Low-level writer/geometry subpaths and the native Python package in `python/` are also available. Read the [browser module tutorial](src/content/tutorials/browser-module.md) and [About → open-source modes](src/pages/about.astro).

The hosted site at [pmdconverter.app](https://pmdconverter.app/) adds Design Studio, 22 blank templates, guides, a dedicated FAQ (`/faq/`), Terms & Conditions (`/terms/`) and the custom 404 page (`src/pages/404.astro`).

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

Open Studio at `/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/`. Tools → Studio first asks for a blank size; “Start designing” on a template carries that size directly into a separate new project. Existing draft links resume by stable ID.

## Design Studio

Choose **Text** to type on the canvas. Double-click an existing text frame or select it and choose **Edit text**. Use **Ctrl/Cmd+Enter** to finish. Choose a system font or import a local TTF/OTF file to carry it with the draft and backup.

Use **Custom page size** or **Page setup** for width/height in mm, inches or points, orientation and optional artwork scaling. Resize, undo and recover custom pages like other draft changes.

Right-click the canvas, a layer or a page for **Quick actions**, or use the visible button on a phone. Copy/cut/paste layers between pages of the same draft, duplicate, lock/hide, reorder, insert elements, adjust pages, undo, preview/export or save a backup. Shift+F10 opens the canvas menu; arrows navigate and Escape closes it. Text fields keep their normal browser editing menu.

Use **Line** for solid, dashed or dotted rules. Enable **Transparent fill** for outline-only shapes. Layer opacity runs from 0% to 100%. **Fit page** and zoom up to 500% change the view while preserving print dimensions.

Ten publication categories, independently editable pages / card sides, text formatting, original imported image Blobs, shapes, dragging/resizing, numeric coordinates, alignment, layer ordering, duplicate/delete, undo/redo, guides, preview and PMD/ZIP export.

Drafts autosave into IndexedDB using versioned documents and atomic metadata/image transactions. A save status becomes **Saved on this device** only when the current revision commits. Storage errors preserve the previous revision and offer Retry / Backup. Browser locks plus revision checks prevent silent cross-tab overwrites. Backups include editable documents, imported fonts and images and import as new drafts, including on another origin.

**Each PMD export page contains one image.** Editing elements remains possible in the Studio draft. Finished card size and selected sheet size are shown separately; a two-sided visiting card exports `front.pmd` and `back.pmd` at 85 × 55 mm.

![Editable starter design catalog](public/media/docs/starter-designs.png)

![Studio phone canvas with compact panels](public/media/docs/studio-mobile-canvas.png)

## Hosted PWA versus installed tools

The hosted PWA requires live same-origin verification immediately before PDF/image/Word conversion and Studio export. Editing and saving stay on the device even if export cannot reach the server. The installed app bundled by the module repo runs on loopback, skips hosted verification and service workers, and works offline after installation. Studio still requires a browser for visual editing in either runtime.

Drafts are scoped to the browser’s origin; changing from the temporary domain to the permanent domain does not migrate IndexedDB automatically. Download a project backup and import it on the new origin. `site.config.json` records the production hosting origin; `SITE_ORIGIN` overrides it for a custom domain. This controls canonical URLs; internal tool links use route paths rather than a hard-coded hosting domain.

## Docs, screenshots and designs

- [Studio tutorial](src/content/tutorials/design-studio.md)
- [CLI tutorial](src/content/tutorials/cli.md)
- [Browser & Node module tutorial](src/content/tutorials/browser-module.md)
- [Installation / offline tools](src/content/tutorials/install-self-hosted-tools.md)
- [Studio architecture and recovery](docs/studio.md)
- [Starter design format and catalog](docs/design-format.md)
- [Verification and changed-file map](docs/verification.md)
- [Screenshot provenance](docs/screenshots/README.md)

The catalog ships **50 original editable starter designs**, five per category. Visiting cards and brochures have independent sides. Replace sample copy before printing; device fonts can be replaced by imported fonts in a draft. These layouts are separate from the 22 blank PMD presets.

## Browser checks

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright
python -m playwright install chromium
npm run build
python test/browser/studio-smoke.py
python test/browser/pwa-smoke.py
```

Use `PMD_TEST_CHROMIUM=/absolute/path/to/chromium` for an existing executable and `PMD_TEST_OUTPUT` to choose the Studio test’s output folder. Browser tests use synthetic files. They inspect PMD bytes and dimensions; they do not open Adobe PageMaker.

## Deployment and local app snapshots

Build with `npm run build`. Deploy `dist/` with the checked-in Wrangler configuration when ready. The GitHub-connected Cloudflare build publishes pushed main changes; check its deployed version before declaring a release live. To refresh the installed app, run the engine repo’s `npm run bundle:web -- ../pmdconverter-site/dist` after building the site. Preserve licenses for engine assets and supplied templates.

Both `pmdconverter` and `pmd-converter` open the same installed toolbox. The local browser frontend is shipped as static HTML, CSS and JavaScript; Node only serves those files on loopback.

## Current interface captures

![Current PDF web workspace](public/media/docs/site-home.png)

![Image converter](public/media/docs/image-tool.png)

![Word converter](public/media/docs/word-tool.png)

![Studio quick actions](public/media/docs/studio-quick-actions.png)

Web/Studio images are actual interface captures using synthetic sample content. CLI images preserve actual PTY output rendered in a terminal, rather than invented transcripts.

Choose **Word → PMD (DOC / DOCX)** in the CLI toolbox or run `pmd-converter word` to open the bundled local Word browser tool.

![Actual Word converter launcher](public/media/docs/cli-word.png)
