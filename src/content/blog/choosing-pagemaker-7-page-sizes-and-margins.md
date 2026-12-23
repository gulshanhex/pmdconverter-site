---
title: "Choosing PageMaker 7 Page Sizes, Blank Templates, and Margin Modes"
description: "How to pick between Inside Margin Box, Uniform 0.5 in, and Full Page placement, handle Portrait vs Landscape PDFs, and download standalone blank .pmd templates."
slug: "choosing-pagemaker-7-page-sizes-and-margins"
draft: false
published: 2026-12-07
---

When preparing a PDF for **Adobe PageMaker 7**, getting the paper size, orientation flag, and pink/blue margin guides right prevents clipped edges and awkward manual resizing later.

## 1. Three practical placement modes

- **Inside Margin Box (recommended default):** Proportionally aligns your PDF inside PageMaker's pink (top/bottom) and blue (left/right) margin box so headlines and page numbers stay clear of printer trim margins.
- **Uniform 0.5 in Margins:** Centers the rendered page inside an equal half-inch (720 twips) border on all four sides — helpful for symmetric handouts and double-sided booklets.
- **Full Page (No Margins):** Spans edge-to-edge across 100% of the sheet (`marginBox` aligned to page edges) for borderless posters, slides, or PDFs that already include generous outer margins.

## 2. Portrait (Tall) vs. Landscape (Wide) orientation

You do not need separate templates for rotated PDFs. Every page's effective CropBox/MediaBox dimensions are measured independently in twips:

- When `height >= width`, the setup record sets PageMaker's **Tall (Portrait)** mode.
- When `width > height`, it switches the flag to **Wide (Landscape)** and synchronizes the master spread margin coordinates automatically.

## 3. Standalone blank templates across 22 PageMaker sizes

Need a clean starting publication in PageMaker 7 without converting a PDF first? Visit the [22 Blank PageMaker 7 Templates directory](/pagemaker-7-blank-templates/) to inspect proportional previews, exact millimeter/inch/twips measurements, and download ready-to-open `.pmd` files across:

- **Print & Paper (10):** [A4 Portrait](/pagemaker-7-blank-templates/a4-portrait/), [A3 Portrait](/pagemaker-7-blank-templates/a3-portrait/), [A5 Portrait](/pagemaker-7-blank-templates/a5-portrait/), [US Letter](/pagemaker-7-blank-templates/us-letter-portrait/), [US Legal](/pagemaker-7-blank-templates/us-legal-portrait/), Tabloid, B5, Custom 173 × 241 mm, Letter Half, and Legal Half.
- **Magazine & Disc (5):** Magazine Standard, Narrow, Wide, Broad, and square [Compact Disc Insert](/pagemaker-7-blank-templates/compact-disc-insert/).
- **Screen & Video (7):** Browser Small/Large, VGA, SVGA, XGA, plus static broadcast title-card canvases [NTSC Video 648 × 486](/pagemaker-7-blank-templates/ntsc-video-648x486/) and [PAL Video 768 × 576](/pagemaker-7-blank-templates/pal-video-768x576/) (PageMaker builds static page layouts, not moving video).

Ready to convert a multi-page document? Try the [PDF to PageMaker 7 (.pmd) Converter](/pdf-to-pagemaker-7-pmd-converter/) or read the [batch page-range export guide](/tutorials/export-selected-pages/).
