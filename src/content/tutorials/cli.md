---
title: "Use the PMD Converter Terminal Toolbox"
description: "Install with visible progress, use the color dashboard, convert PDF pages and images, export templates, and launch the offline web app or Design Studio."
slug: "cli"
draft: false
published: 2026-12-08
updated: 2026-12-09
---

The terminal toolbox includes PDF and image conversion, batch ZIP, blank templates, PMD inspection, a setup doctor and local web/Studio launchers. After installation, the CLI and local browser workspace work offline. Studio’s visual editor requires a browser; the installed version does not require an internet connection.

![Actual interactive terminal dashboard with all tools](/media/docs/cli-dashboard.png)

## Install and know when it has finished

Install Node.js 24.22.3 or newer, npm and Git, then:

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
node scripts/setup.mjs
npm run cli
```

Setup displays numbered steps, dependency output, verification results and **SETUP COMPLETE**. Slow operations print a heartbeat. A failed step exits with an error; the final success message is shown only when verification has passed. `npm run cli` works from the checkout. Install a global command only when you want one:

```sh
npm install --global . --foreground-scripts
pmd-converter doctor
pmd-converter
```

![Real setup output with completed installation checks](/media/docs/cli-setup.png)

## Convert PDFs and images

```sh
pmd-converter convert book.pdf --pages 1-3,5 --output pages.zip
pmd-converter convert photo.png --output photo.pmd --dpi 150 --quality 92
pmd-converter convert a.png b.jpg --out-dir pmd-pages
```

Choose PDF or Image in the dashboard for a guided workflow. Encrypted PDFs use a masked password prompt; automation can provide `PMD_PASSWORD` through the process environment. Do not paste a private password into a public command log.

Each page produces one PMD. For more than one page, use ZIP or an output directory. Existing outputs are protected; use `--force` only when you intend to replace them. `--json` returns a machine-readable final result and errors use a nonzero exit status. Colors automatically turn off for redirected output; `--no-color` or `NO_COLOR` also selects plain text.

## Templates and inspection

```sh
pmd-converter templates
pmd-converter templates a4-portrait --output blank.pmd
pmd-converter inspect blank.pmd
```

Inspection checks the OLE2 container and stored dimensions. Open a sample in Adobe PageMaker 7 to verify native compatibility before a print production workflow.

## Run the local browser tools

```sh
pmd-converter web
pmd-converter studio
# For a manual browser launch or an SSH session:
pmd-converter web --port 4177 --no-open
```

![The packaged local web workspace](/media/docs/local-web.png)

Keep the terminal running and open the printed loopback URL. The local app includes PDF/image converters, blank templates and Design Studio. It accepts no document uploads and skips the hosted PWA’s online verification. Keep using the same browser, host and port to find your drafts; download a project backup before switching origins.

The [Studio guide](/tutorials/design-studio/) covers editable layouts, autosave and two-sided cards. Read the [installation guide](/tutorials/install-self-hosted-tools/) for curl, Windows, Python and Termux entry points.

Both `pmdconverter` and `pmd-converter` open the same installed toolbox. The local browser frontend is shipped as static HTML, CSS and JavaScript; Node only serves those files on loopback.

## Open the local Word converter

Choose **Word → PMD (DOC / DOCX)** in the interactive toolbox, or run `pmd-converter word`. Select DOC/DOCX files in the opened local browser tool, review the PDF pages and export PMD/ZIP. This launcher does not perform native command-line Word rendering.

![Actual terminal Word converter launcher](/media/docs/cli-word.png)
