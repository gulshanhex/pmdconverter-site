---
title: "Use PMD Converter as a JavaScript Module in Your Own App"
description: "Install and integrate pmd-converter as an open-source MIT-licensed ES module in browser or Node.js applications, or use low-level OLE2/CFB writers with custom asset paths and ZIP batching."
slug: "browser-module"
draft: false
published: 2026-12-07
updated: 2026-12-18
---

The same browser-local JavaScript engine that powers the [PMD Converter web tool](/) is packaged as a standalone, MIT-licensed ES module (`pmd-converter`) with TypeScript definitions (`src/converter.d.ts`) and zero dependency on the Astro UI shell. Install it locally to embed conversion in a browser app, or use `pmd-converter/node` for headless Node.js scripts.

## 1. Install and host the static engine assets

Verify the repository from a clean checkout first:

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm ci
npm run check
```

To consume the module from another JavaScript application, install the public GitHub package:

```sh
npm install github:gulshanhex/pmdconverter#v1.4.0
```

Alternatively, download the release tarball and run `npm install /path/to/pmd-converter-1.4.0.tgz` in your application folder. Use a local installation for module imports; the global installation provides CLI commands.

Copy these two static directories from `node_modules/pmd-converter/public/` so your web server serves them from the **same origin** over HTTPS or `localhost`:

- `public/assets/pdfjs/` (PDF.js `6.5.438`, worker, CMaps, standard fonts, ICC profiles, and WASM decoders)
- `public/assets/templates/` (22 verified PageMaker 7 blank `.pmd` templates, `image-layout.bin`, `blank-sizes.json`, and `integrity.json`)

By default, `openPdf()` fetches from `/assets/pdfjs/` and `/assets/templates/`. If your app hosts static files elsewhere (for example `/vendor/pdfjs/`), pass `pdfjsPath` and `templatesPath` in `openPdf()`.

## 2. Quick start: convert a single PDF page

`openPdf(input, options)` accepts a `File`, `Blob`, `ArrayBuffer`, or `Uint8Array`. Always call `await pdf.close()` in a `finally` block to release the PDF.js worker memory.

```js
import { openPdf } from 'pmd-converter';

export async function convertFirstPage(fileInput, password) {
  const pdf = await openPdf(fileInput, {
    password,
    // Optional overrides if not hosted at /assets/...
    // pdfjsPath: '/assets/pdfjs/',
    // templatesPath: '/assets/templates/',
  });

  try {
    const result = await pdf.convertPage(1, {
      placementMode: 'margins',
      dpiPreset: 'auto',
      jpegQuality: 0.92,
      useBlankTemplates: true,
      autoFitOversized: true,
      includeAnnotations: true,
    });

    const blob = new Blob([result.bytes], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    return { url, result }; // Call URL.revokeObjectURL(url) after download
  } finally {
    await pdf.close();
  }
}
```

## 3. Multi-page batch export with progress and ZIP

Each selected page builds its own standalone one-page `.pmd` file. Catch errors per page so one oversized or failed page does not discard sibling results, then package successful pages with `buildZip()`.

```js
import { openPdf, buildZip } from 'pmd-converter';

export async function exportPagesAsZip(file, pageNumbers, onProgress = () => {}) {
  const pdf = await openPdf(file);
  const files = [];
  const errors = [];

  try {
    for (const number of pageNumbers) { // 1 .. pdf.pageCount
      try {
        const res = await pdf.convertPage(
          number,
          { placementMode: 'margins', dpiPreset: 'auto' },
          stage => onProgress(number, stage)
        );
        files.push({ filename: `page-${number}.pmd`, bytes: res.bytes });
      } catch (err) {
        errors.push({ page: number, message: err.message });
      }
    }

    const zipBlob = files.length > 1 ? buildZip(files) : null;
    return { files, errors, zipBlob };
  } finally {
    await pdf.close();
  }
}
```

## 4. Convert images directly to .pmd (`convertImageToPmd`)

If you only need image-to-PMD conversion without loading PDF.js, import `convertImageToPmd` directly (only requires `public/assets/templates/`):

```js
import { convertImageToPmd } from 'pmd-converter';

const { bytes } = await convertImageToPmd(imageFile, {
  pagePreset: 'a4-portrait', // or 'auto' to match image aspect ratio
  placementMode: 'margins',
  dpiPreset: 'auto',
  jpegQuality: 0.92,
});
```

## 5. API reference: settings and return fields

| Option (`convertPage` settings) | Values & default | Purpose |
|---|---|---|
| `placementMode` | `'margins'` (default), `'uniform'`, `'full'`, `'template'` | Sets the placed image box and pink/blue margin guide rectangle. |
| `dpiPreset` | `'auto'` (default, up to 300), `'150'`, `'120'`, `'96'`, `'72'` | Caps or selects rendering DPI inside the 6.75 MB container limit. |
| `jpegQuality` | `0` to `1` (default `0.92`) | JFIF JPEG compression passed to canvas encoding. |
| `useBlankTemplates` | `boolean` (default `true`) | Emits 28 KB native blank `.pmd` when white pixels match 22 sizes. |
| `autoFitOversized` | `boolean` (default `true`) | Proportionally scales sheets larger than 32,767 × 65,534 twips. |
| `includeAnnotations` | `boolean` (default `true`) | Renders stored PDF form fields, stamps, and markups. |

`convertPage()` resolves to `{ bytes, width, height, dpi, pixelsWide, pixelsHigh, blank, scaled, modeLabel }`, where `width` and `height` are in PageMaker twips (`1 pt = 20 twips`).

## 6. Node.js API (`pmd-converter/node`)

When there is no browser or server page, import the Node entry point. It uses PDF.js’s legacy build with the canvas and image dependencies installed by the package, and applies EXIF orientation to image inputs:

```js
import { openPdfNode, convertImageNode, inspectPmd } from 'pmd-converter/node';
import { writeFile } from 'node:fs/promises';

const image = await convertImageNode('photo.jpg', { dpiPreset: 150 });
await writeFile('photo.pmd', image.bytes);

const pdf = await openPdfNode('book.pdf');
try {
  const page = await pdf.convertPage(1);
  await writeFile('page-1.pmd', page.bytes);
} finally {
  await pdf.close();
}

console.log(await inspectPmd('photo.pmd'));
```

## 7. Low-level subpath exports

If you only need binary `.pmd` assembly, twips geometry, or encoding helpers without mounting PDF.js (including in Node.js scripts or custom pipelines), import the dedicated subpaths directly:

- `pmd-converter/writer`: `openTemplate`, `savePublication`, `blankPublication`, `PublicationTooLarge`
- `pmd-converter/image-writer`: `imagePublication`
- `pmd-converter/geometry`: `computePageGeometry`, `computePlacementAndMargins`, `twipsToMm`, `twipsToIn`, `MAX_TWIPS_W`, `MAX_TWIPS_H`
- `pmd-converter/tiff` & `pmd-converter/jpeg`: `encodeTiff`, `jpegBytes`
- `pmd-converter/zip`: `buildZip`

Read [Export a page range from several PDFs](/tutorials/export-selected-pages/) for multi-document batch UI workflows, or browse the [22 downloadable blank PageMaker 7 templates](/pagemaker-7-blank-templates/).
