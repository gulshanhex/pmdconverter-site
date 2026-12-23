---
title: "What You Can Change in an Image-Based .pmd File (and What Stays Flattened)"
description: "Understand flattened PMD pages exported from PDF, Word, image converters and Design Studio, what can be edited in PageMaker 7, and what remains editable in the source or Studio backup."
slug: "what-you-can-change-in-an-image-based-pmd"
draft: false
published: 2026-12-07
updated: 2026-12-22
faq:
  - question: "Can I edit text or shapes inside an exported PMD?"
    answer: "No. Nonblank exported pages are flattened artwork images. You can move, resize or crop the entire frame and add new PageMaker elements. Edit original documents or Studio drafts to change their original components."
  - question: "Does Design Studio open existing PMD files?"
    answer: "No. Design Studio creates new layouts, supports editable Studio drafts and backup files, and exports new image-based PMDs for desktop PageMaker."
---

**Quick answer:** When the [PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/) converts a nonblank PDF page, all original text, fonts, tables, and vector drawings are flattened into one embedded raster artwork frame inside the `.pmd` publication. In Adobe PageMaker 7, you can freely manipulate that artwork as a graphic frame and add new PageMaker elements on top, while individual PDF paragraphs remain flattened pixels.

<div class="callout-cta"><p>Want to make a new layout with independently editable text, shapes and photos? Start with Studio, not an existing PMD.</p><a class="btn-primary btn-compact" href="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/">Open Design Studio</a></div>

## What changes with each tool?

| Source | What the exported PMD contains | Where to edit original elements |
| --- | --- | --- |
| PDF | Flattened artwork from each selected page | Original PDF source document |
| Word DOC/DOCX | Flattened artwork from each rendered Word page | Original Word document |
| JPG, PNG, SVG | Flattened image artwork | Original photo or vector design |
| Design Studio | Flattened image of the newly created layout | Saved Studio draft or editable .pmd-studio.json backup |

A valid blank template is a different case: it contains no placed artwork and can be used as a clean native PageMaker publication.

## What you CAN change in PageMaker 7

- **Move, resize, and crop the page frame:** Click the page artwork with PageMaker's Pointer tool to drag it across the pasteboard, scale it proportionally inside margins, or trim margins with the Cropping tool.
- **Adjust document setup and margin guides:** Open **File → Document Setup** or drag pink/blue margin and ruler guides to line up print plates, bleed marks, or facing spreads.
- **Layer new PageMaker 7 objects on top:** Draw new native PageMaker text frames, page numbers, headers, rules, boxes, or callouts directly over the placed PDF plate.
- **Save As cleanly without external links:** Because both the DPI-tagged JFIF JPEG and the uncompressed RGB TIFF preview are embedded directly inside the `.pmd` stream with an empty external path, **File → Save As** preserves the artwork even when the original PDF is moved or deleted.

## What stays flattened (cannot be edited as native text)

- **Individual PDF words and fonts:** You cannot click into converted PDF paragraphs with PageMaker's Text tool to retype sentences or swap fonts.
- **Vector paths and tables:** Charts, borders, and mathematical equations render as pixels at the chosen export DPI (up to 300 DPI under the stream budget) so PageMaker 7 never substitutes missing fonts or breaks table alignment.

## When to use blank templates vs. source edits

- If you need to rewrite body paragraphs or change table values, edit the original document and re-export the PDF before running the [PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/).
- If a PDF page is completely empty white, leave **Smart blank-page detection** enabled so pages matching any of the 22 PageMaker presets export as native 28,160-byte blank `.pmd` layouts with zero raster artwork.
- Follow the [PDF to PageMaker 7 conversion tutorial](/tutorials/convert-pdf-to-pmd-and-open-in-pagemaker-7/) to walk through a full conversion and guide check.

## Troubleshooting: I need the original text to remain editable

For an existing source, edit it in the original program and reconvert. For a new layout, use Studio and retain its backup before exporting. An exported PMD is not a Studio backup or an editable reconstruction of source artwork.

<div class="callout-cta"><p>Open the Studio to create a new design and keep a portable editable project backup.</p><a class="btn-primary btn-compact" href="/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/">Create a new Studio layout</a></div>

## Can a flattened PageMaker PMD be converted back?

Yes, supported generated PMDs can be recovered into [PMD to PDF](/pmd-to-pdf-converter/), [PMD to Word](/pmd-to-word-doc-docx-converter/) or [PMD to images](/pmd-to-image-jpg-png-svg-converter/) in the browser. This is not an undo operation: the exported page contains flattened image pixels, so the original text, font objects and layout layers do not reappear. Use visual DOCX or RTF for a page-image document. Native text-only DOCX works only when readable text was actually recovered from a native publication. See the [recovery guide](/tutorials/recover-pagemaker-files-to-pdf-word-images/) for the new preview, output choices and automatic file routing.
