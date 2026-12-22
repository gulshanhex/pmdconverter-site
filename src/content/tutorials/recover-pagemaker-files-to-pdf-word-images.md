---
title: "Recover PageMaker PMD, PM6 and P65 Pages to PDF, Word or Images"
description: "Use the browser-local PageMaker recovery tools on phone or desktop, inspect recovered pages, and export to PDF, DOCX, RTF or image formats."
slug: "recover-pagemaker-files-to-pdf-word-images"
published: 2026-12-22
cta:
  text: "Have a PageMaker publication you need to inspect?"
  label: "Open PMD to PDF recovery"
  href: "/pmd-to-pdf-converter/"
faq:
  - question: "Will my original publication be changed?"
    answer: "No. The recovery tool reads your selected file and creates a separate download. It never overwrites your original publication."
  - question: "Can the conversion rebuild editable Word tables and text?"
    answer: "Visual DOCX and RTF output consists of recovered page images. Text-only DOCX is available only where the parser recovers readable text. It does not rebuild the source tables or exact layout."
  - question: "Are PM6 and P65 files the same as PDF?"
    answer: "No. They are legacy PageMaker extensions. Use the corresponding recovery tools, and review the recovered pages and fidelity warnings."
---
**Both phone and desktop:** The browser recovery tools read supported existing PageMaker publications and export recoverable content. Keep an original copy of the file. Missing font files or linked artwork, unsupported document features and damaged data may cause incomplete results. Never submit or print a recovered page without reviewing it.

## 1. Choose the correct recovery tool

If you select, drop or paste a supported file into the wrong converter, a warning appears and the site moves that file locally to the matching tool. When switching between PMD, PM6 and P65, it preserves the selected PDF, Word or image output family. No document is uploaded; unknown formats stay on the same page with an explanation.

| Input and goal | Open |
| --- | --- |
| PMD to PDF | [PDF recovery](/pmd-to-pdf-converter/) |
| PMD to Word document | [Word recovery](/pmd-to-word-doc-docx-converter/) |
| PMD to PNG, JPG, SVG or other images | [Image recovery](/pmd-to-image-jpg-png-svg-converter/) |
| PageMaker 6.0 PM6 | [PDF](/pm6-to-pdf-converter/) · [Word](/pm6-to-word-doc-docx-converter/) · [Images](/pm6-to-image-jpg-png-svg-converter/) |
| PageMaker 6.5 P65 | [PDF](/p65-to-pdf-converter/) · [Word](/p65-to-word-doc-docx-converter/) · [Images](/p65-to-image-jpg-png-svg-converter/) |

## 2. Open a publication

On desktop, click **Choose a PageMaker file** or drag the file onto the dashed upload area. On a phone, tap the file picker and choose the publication in the device's Files app or Downloads folder. Do not rename a file to another type to bypass the extension filter.

Wait for **Preview ready**. The file itself is not uploaded. Hosted conversion may require internet verification.

## 3. Inspect the recovered preview

Review the recovered count and any **Recovery notes**. Use **Previous** and **Next** to inspect each page. On a phone, scroll below the selection area to the preview, then down to export settings. Desktop places export settings alongside preview on wider screens.

Check the page proportions, text, graphics and page order against the original or an existing print proof. Some publications may not be supported; a recovery warning is not a guarantee the page is complete.

## 4. Choose a format and download

Choose **Output format**. PDF is appropriate for sharing recovered visual pages, DOCX for inserting page images into a Word document, and image formats for using recovered artwork elsewhere. RTF is Word-compatible but is not the historical binary .doc format. Text-only DOCX can recover readable text where available, but does not retain the original page layout.

For raster exports, choose a resolution: 96 DPI for screen use, 150 DPI for a general proof or 300 DPI for a larger raster. A higher DPI cannot reconstruct details missing in the source. SVG can contain embedded bitmap artwork rather than original vector objects.

Select **Convert and download**. Multiple image files are packaged in a ZIP. If a download is missed, use **Download again**. Check the saved result in your device's reader or Word before sharing.

<figure class="media-figure">
  <a href="/media/docs/reverse-desktop-preview.webp" target="_blank" rel="noopener"><img src="/media/docs/reverse-desktop-preview.webp" width="1240" height="946" alt="Desktop PageMaker recovery preview of actual sample document, with five numbered markers for preview, page count, format, resolution and convert button" loading="lazy" decoding="async" style="height:auto;"></a>
  <figcaption><strong>Desktop: preview and settings sit side by side; this sample has already been exported.</strong>
    <ol style="text-align:left; padding-inline-start:1.5em; margin-block:0.5em;">
      <li>Check recovered visual content carefully.</li>
      <li>Check the page number and use Previous or Next for multi-page files.</li>
      <li>Choose an output format.</li>
      <li>Set raster resolution as needed.</li>
      <li>Convert and download the recovered pages.</li>
    </ol>
  </figcaption>
</figure>

<figure class="media-figure">
  <a href="/media/docs/reverse-phone-preview.webp" target="_blank" rel="noopener"><img src="/media/docs/reverse-phone-preview.webp" width="358" height="1227" alt="Phone PageMaker recovery preview of actual sample document, with five numbered markers for preview, page count, format, resolution and convert button" loading="lazy" decoding="async" style="height:auto;"></a>
  <figcaption><strong>Phone: scroll from the recovered page preview to export settings; this sample is ready to convert.</strong>
    <ol style="text-align:left; padding-inline-start:1.5em; margin-block:0.5em;">
      <li>Check recovered visual content carefully.</li>
      <li>Check the page number and use Previous or Next for multi-page files.</li>
      <li>Choose an output format.</li>
      <li>Set raster resolution as needed.</li>
      <li>Convert and download the recovered pages.</li>
    </ol>
  </figcaption>
</figure>

## Troubleshooting

- **File type rejected:** verify the actual publication extension; use its matching recovery tool.
- **No readable pages:** preserve the original and ask its creator for a desktop export or an existing PDF.
- **Text is not editable:** visual exports preserve recovered page images; choose the text-only option if readable text was recovered.
- **Missing detail or font substitutions:** check the recovery notes and compare against a known proof.
- **Offline error:** reconnect and retry; the hosted app uses online verification and does not upload the file.

See the [desktop PageMaker PDF export guide](/tutorials/open-pagemaker-pmd-and-export-pdf/) for a fallback if you have a working licensed installation. To create a new editable layout instead, open [Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/).
