---
title: "How to Convert a PDF to .pmd and Open It in Adobe PageMaker 7"
description: "Convert single or multi-page PDFs into one-page PageMaker 7 (.pmd) publications in your browser, understand image-based output, and inspect guides in PageMaker 7."
slug: "convert-pdf-to-pmd-and-open-in-pagemaker-7"
draft: false
published: 2026-12-07
updated: 2026-12-22
---

**Quick answer:** Open the [PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/), drop your PDF, pick the pages you want, and click **Convert**. Each selected PDF page exports as one separate `.pmd` publication — for example, selecting `1-3, 5` produces four `.pmd` files (skipping page 4) plus a single ZIP archive — ready to open directly in Adobe PageMaker 7.

Need the desktop app to open your export? See [how to install Adobe PageMaker 7.0 on Windows 7, 10 and 11](/tutorials/install-pagemaker-7-windows-10-11/).

## Before you start: what each `.pmd` contains

- **One `.pmd` file per selected page:** Multi-page selections create one independent one-page PageMaker publication per page so large books never exceed the converter's 109 FAT sector (~6.75 MB) stream budget.
- **Image-based nonblank pages:** Text, tables, fonts, and vectors on nonblank PDF pages are flattened into an embedded DPI-tagged JFIF JPEG and uncompressed RGB TIFF preview inside a movable, resizable PageMaker graphic frame.
- **Native blank pages:** Completely white pages matching one of the 22 preset sizes export as 28,160-byte native blank publications.

## Step 1: Load a PDF and choose pages

On either device, the numbered picker controls are:

1. **Try sample PDF** opens the built-in two-page sample without using your own document.
2. **Output page size** chooses the original size or a standard PageMaker sheet before the PDF is opened. For example A4 Portrait fits a landscape source proportionally on A4 without stretching. Clear the loaded queue to change the target size.

<figure class="media-figure"><a href="/media/docs/pdf-guide-phone-picker.webp" target="_blank" rel="noopener"><img src="/media/docs/pdf-guide-phone-picker.webp" width="390" height="844" alt="Phone PDF picker with numbered arrow 1 at Try sample PDF and 2 at Output page size" loading="lazy" decoding="async" style="height:auto;"></a><figcaption>Phone picker: 1 opens the sample; 2 chooses a sheet before opening the PDF.</figcaption></figure>

<figure class="media-figure"><a href="/media/docs/pdf-guide-desktop-picker.webp" target="_blank" rel="noopener"><img src="/media/docs/pdf-guide-desktop-picker.webp" width="1280" height="900" alt="Desktop PDF picker with numbered arrow 1 at Try sample PDF and 2 at Output page size" loading="lazy" decoding="async" style="height:auto;"></a><figcaption>Desktop picker: the same two controls are available beside the introduction.</figcaption></figure>


1. Open the [PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/) and drop or browse one or more `.pdf` files. Your browser loads the local PDF.js engine and renders thumbnails without uploading any file.
2. To add more PDFs without losing your existing page choices, click **Add PDF(s)** inside the Document & Pages panel.
3. For multi-page documents, uncheck individual thumbnails or type a comma-separated range such as `1-3, 5` and press **Apply**. Selecting five pages exports five separate `.pmd` files.

## Step 2: Check layout placement and resolution

**Desktop:** The numbered controls in the workbench are:

1. **Page thumbnails** show the selected pages. Choose a thumbnail to preview; check or uncheck the pages to convert.
2. **Preview** shows the selected page, including the chosen placement and margins.

<figure class="media-figure"><a href="/media/docs/pdf-guide-desktop-workspace.webp" target="_blank" rel="noopener"><img src="/media/docs/pdf-guide-desktop-workspace.webp" width="1280" height="900" alt="Actual PDF desktop workspace with arrows 1 at the page thumbnail area and 2 at the preview paper" loading="lazy" decoding="async" style="height:auto;"></a><figcaption>Desktop: choose pages on the left; inspect the preview on the right.</figcaption></figure>

**Phone:** Scroll down to Export Settings. Numbered arrows show:

1. **Image placement:** position the artwork inside margins or full page.
2. **Target resolution:** the automatic target normally balances size and clarity.
3. **JPEG quality:** adjust compression when necessary; the writer still enforces its safe format limit.

<figure class="media-figure"><a href="/media/docs/pdf-guide-phone-settings.webp" target="_blank" rel="noopener"><img src="/media/docs/pdf-guide-phone-settings.webp" width="390" height="844" alt="Actual PDF phone Export Settings with arrows 1 placement, 2 target resolution and 3 JPEG quality" loading="lazy" decoding="async" style="height:auto;"></a><figcaption>Phone: scroll down to the highlighted export controls; preview is below the workbench.</figcaption></figure>


> **Convert now:** [Open the PDF to PageMaker 7 (.pmd) tool](/pdf-to-pagemaker-7-pmd-converter/) to preview your selected pages and margins.

- **PageMaker Margins (default):** Scales the rendered page proportionally inside PageMaker's pink/blue margin guide rectangle.
- **Uniform 0.5 in Margins / Full Page:** Use **Uniform 0.5 in** for symmetric outer borders, or **Full Page (No Margins)** for borderless slides and pre-margined artwork.
- **Target resolution & JPEG quality:** Keep **Auto Best Fit (up to 300 DPI)** and **92%** quality unless you specifically want smaller **Compact File** outputs (96 DPI / 82%).

## Step 3: Convert, download, and verify in PageMaker 7

1. Click **Convert to PMD**. For two or more successful pages, download individual `.pmd` files or click **Download All (.zip)**.
2. In Adobe PageMaker 7.0, choose **File → Open** and open a downloaded `.pmd` file.
3. Open **File → Document Setup** to verify page size and orientation. For a standard A4 page (`595.2 × 841.92 pt`), Document Setup reports **1 page** at **8.267 × 11.693 inches** (Tall / Portrait).
4. Press `Ctrl+;` (**View → Show Guides**) and `Ctrl+0` (**Fit in Window**) to see the pink/blue margin guides framing the embedded graphic box.

Because both the JPEG stream and RGB TIFF preview are embedded inside the `.pmd` container with no external link path, the artwork continues to display after moving the `.pmd` file or opening it without the original PDF present. Read [what you can change in an image-based PMD](/blog/what-you-can-change-in-an-image-based-pmd/) for practical editing tips inside PageMaker 7.

Converting from Android? Follow the [phone-first PDF to PMD tutorial (Hinglish)](/tutorials/phone-se-pdf-ko-pmd-kaise-banaye/).

> **Ready to export?** [Go to the PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/).

**New: Try sample PDF** before selecting an original document. The Output page size selector lets you keep the original page size or choose a standard PageMaker sheet before opening a PDF. Different source sizes are fitted proportionally.
