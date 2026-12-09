---
title: "How PMD Converter Builds Native PageMaker 7 Files in Your Browser"
description: "Inside the browser-local OLE2/CFB binary writer, twips coordinate geometry, dual JPEG + RGB TIFF embedding, and adaptive 109-sector DPI solver."
slug: "how-browser-local-pdf-to-pmd-works"
draft: false
published: 2026-12-07
---

Most online converters upload documents to remote servers or wrap incompatible formats. **PMD Converter** compiles real, binary **Adobe PageMaker 7 (`.pmd`)** publications directly inside your browser tab using pure JavaScript and a locally bundled PDF.js engine.

## 1. Real OLE2 / Compound File Binary structure

Adobe PageMaker 7 publications use Microsoft's **Compound File Binary (CFB / OLE2)** container format (`D0 CF 11 E0 A1 B1 1A E1`), organized into 512-byte sectors with a `PageMaker` stream inside the root directory.

- For **matching blank white PDF pages**, the converter verifies the integrity manifest (`integrity.json`) against one of the [22 PageMaker 7 blank templates](/pagemaker-7-blank-templates/), updates its commit state flags, and outputs a clean 28,160-byte `.pmd` file.
- For **nonblank PDF pages**, the writer builds the page setup record, spread margin guides, placed graphic frame record (`shape`), link record with an empty external path, chunked image tables, and FAT chain in memory.

## 2. Signed 16-bit twips and coordinate scaling

PageMaker 7 measures every edge and guide in **twips** (*twentieth of a point*: `20 twips = 1 pt`, `1,440 twips = 1 inch`). Because coordinates are stored as signed 16-bit integers centered around zero, page bounds cap at **32,767 × 65,534 twips** (`22.75 × 45.51 in`).

When **Auto-fit oversized pages** is enabled, large CAD plans or posters scale proportionally inside valid twip coordinates before rendering so PageMaker 7 opens them without coordinate overflow.

## 3. Dual JFIF JPEG + uncompressed RGB TIFF preview

Why does each nonblank `.pmd` store two image streams?

- **DPI-tagged JFIF JPEG:** Holds your crisp rendered artwork with physical DPI tags patched into its `APP0` header.
- **Uncompressed 24-bit RGB TIFF preview:** Paired alongside the JPEG so Adobe PageMaker 7 draws the full-color frame reliably on screen and preserves it across **File → Save As** even when the source PDF is removed.

## 4. Adaptive solver under the 109 FAT sector ceiling

This CFB writer intentionally keeps every publication within **109 FAT sectors (~6.75 MB total stream capacity)**. Before rendering, the solver computes `maxSafeDpi` from the page area (up to 300 DPI). If a dense page still exceeds the stream budget, it steps down DPI and JPEG quality across up to six passes automatically.

Want to integrate this same engine into your own web app? Follow the [JavaScript module tutorial](/tutorials/javascript-pmd-converter-module/) or inspect the MIT-licensed source code.
