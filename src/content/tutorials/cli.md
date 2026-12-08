---
title: "Use the PMD Converter CLI from a Clean Checkout"
description: "Clone the public repository, run the verification command, and convert a raster image to an Adobe PageMaker 7 PMD file from a terminal."
slug: "cli"
draft: false
published: 2026-12-08
---

The CLI is the terminal entry point for repeatable image-to-PMD conversion. It uses the same PMD image writer as the web application and keeps the input file on the machine running the command.

## 1. Clone and verify the repository

These commands work from a fresh checkout on a machine with the Node version in `.nvmrc`:

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm ci
npm run check
npm run cli -- --help
```

`npm run check` runs the tests and Astro production build. If your Node version manager is available, select the version from `.nvmrc` before running `npm ci`.

## 2. Convert an image

Pass an image path and an output path. PNG, JPEG, WebP, GIF, TIFF, and other formats supported by Sharp can be decoded by the CLI:

```sh
npm run cli -- ./input.png --output ./output.pmd
```

The command automatically chooses a page size from the image aspect ratio and reduces resolution or JPEG quality when the PageMaker stream limit requires it. You can choose a starting DPI and JPEG quality:

```sh
npm run cli -- ./poster.jpg --output ./poster.pmd --dpi 150 --quality 92
```

The output is a standalone PageMaker 7 publication. Open it with **File → Open** in PageMaker 7 and verify the page setup and embedded artwork before production use.

## 3. Use the installed executable

After installing the repository as a local package, the same entry point is available as `pmd-converter`:

```sh
npm install .
npx pmd-converter ./input.png --output ./output.pmd
```

PDF conversion remains available in the [Web UI](/#converter-app) and the [reusable browser module](/tutorials/browser-module/), where PDF.js and browser canvas are available.
