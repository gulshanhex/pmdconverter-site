---
title: "PageMaker 7 Booklet Printing & Page Imposition Guide (A4 to A5 Booklet)"
description: "Learn A4-to-A5 booklet printing, page imposition, eight-page printer spreads, duplex orientation, and practical PageMaker and PDF workflows."
slug: pagemaker-7-booklet-printing-page-imposition-a4-to-a5
pubDate: 2027-01-26
language: en
draft: false
searchAliases: "PageMaker 7 booklet printing page imposition A4 to A5 booklet printing 8 page booklet layout printer spreads DTP book printing duplex PageMaker"
faqs:
  - q: "How many A4 sheets are needed to print an eight-page A5 booklet?"
    a: "You need two A4 sheets printed on both sides, with two A5-size pages arranged on each printed side. Fold the sheets together so the outer sheet contains pages eight, one, two and seven. Check the exact orientation and page order on a folded proof before printing more copies."
  - q: "Does the PDF to PMD converter automatically impose pages for booklet printing?"
    a: "No. The converter packages selected PDF pages as image-based PMD output. It does not automatically calculate booklet signatures, printer spreads, creep or duplex orientation. Prepare the desired reader-order pages or properly imposed sheet-side PDF in separate software before converting the relevant pages and checking their physical size."
    link:
      href: /pdf-to-pagemaker-7-pmd-converter/
      label: Convert prepared PDF pages to PageMaker 7 (.pmd)
  - q: "Can I print a booklet if my document has only six pages?"
    a: "Yes, a simple folded saddle-stitched booklet requires page positions in multiples of four. For six content pages, plan two extra blank or useful pages to form an eight-page booklet. Decide where the added pages belong before imposing the document so the cover and back remain in their intended positions."
  - q: "Should A4 landscape booklet printing flip on the short or long edge?"
    a: "Short-edge duplex flipping is a common starting point for an A4 landscape sheet containing two upright A5 pages. However, driver orientation, printer feed and application settings can vary. Print one marked test sheet, fold it and verify that both sides read upright before choosing the final setting."
---

To print an A5 booklet on A4 paper, create the document as individual A5 pages in reading order, then impose two pages per side on landscape A4 sheets. Print both sides, fold the sheets and check pagination. For simple saddle stitching, plan a total page count divisible by four, including cover and blank pages.

A college event programme, short practical handout or small community newsletter might need an eight-page booklet rather than eight separate sheets. Ordinary two-pages-per-sheet printing will not produce the correct sequence when folded. The imposition step determines which page sits beside which other page on each sheet.

If your teacher or printer requests PMD files from a prepared PDF, the [PDF to PageMaker 7 PMD converter](/pdf-to-pagemaker-7-pmd-converter/) processes pages 100% privately and locally in your browser, with no upload. Hosted export needs online verification; installed local tools support offline use. It does not perform automatic booklet imposition.

## Understand A4 and A5 dimensions

An A4 sheet measures 210 × 297 mm. In landscape orientation, its width is 297 mm and height is 210 mm. Folding the sheet in half yields two page positions approximately 148.5 × 210 mm. Standard A5 measures 148 × 210 mm; the half-millimetre difference is a consequence of standard paper-size rounding.

| Item | Dimensions or value |
| --- | --- |
| Finished A5 page | 148 × 210 mm |
| Open A4 sheet | 297 × 210 mm, landscape |
| Page positions per side | 2 |
| Page positions per duplex sheet | 4 |
| Eight-page booklet | 2 sheets |

A normal home printer may have unprintable edges. Keep essential content within safe margins. If edge-to-edge artwork needs bleed and trimming, ask a print shop to use suitably oversized stock or a process designed for the finish.

## Reading spreads versus printer spreads

Reader order is the sequence in which someone reads the booklet: page 1, then 2, then 3, continuing to the back cover. A reader spread is a pair of pages visible together inside an open booklet, such as pages 2 and 3.

Printer spreads are arranged for physical folding rather than reading order. The first side contains the front and back covers. For an eight-page left-to-right booklet, the outside sheet places page 8 next to page 1.

### Eight-page imposition chart

Viewed with each printed side upright and horizontal, use this layout for two nested sheets, with the front cover on the right:

| Sheet | Side | Left page | Right page |
| --- | --- | --- | --- |
| Outer sheet | Outside | 8 | 1 |
| Outer sheet | Inside | 2 | 7 |
| Inner sheet | Outside | 6 | 3 |
| Inner sheet | Inside | 4 | 5 |

The centre spread is pages 4 and 5. For a simple one-signature, left-bound booklet, paired numbers add up to the total page count plus one; in this example, every pair adds up to nine.

Test with handwritten paper numbers first. Fold two blank landscape sheets, nest one inside the other and number all pages in reading order. Unfold them and compare their positions with the chart. This is an inexpensive way to detect arrangement errors before preparing production files.

## Method 1: Design the pages in desktop PageMaker

1. Create a publication using A5 portrait dimensions.
2. Establish margins and text areas. Allow sufficient space at the fold.
3. Prepare pages in ordinary reading order, with the cover first and back cover last.
4. Use native master-page features for repeated headers and page numbers where appropriate.
5. Save the editable PMD and proofread the complete document.
6. Export or produce a correctly sized reader-order PDF using a PDF workflow supported by your installed PageMaker setup.

Keep the original publication in reading order, so future editing is straightforward. Avoid assuming that every legacy PageMaker installation can create PDFs identically; available printer drivers, PDF software and system compatibility vary.

## Method 2: Print an existing PDF as a booklet

If your final PDF already has A5 portrait pages in reading order, a PDF reader with booklet printing support can arrange the spreads at print time.

1. Open the PDF and verify the page count and dimensions.
2. Select an A4 printer and paper size.
3. In Adobe Acrobat or Reader, select the Booklet printing option when available.
4. Choose the appropriate binding direction and printing sides for your printer.
5. Print an eight-page sample, fold both sheets and check page numbers and orientation.
6. Confirm the result before printing many copies.

Adobe's [Acrobat booklet printing documentation](https://helpx.adobe.com/acrobat/desktop/print-documents/booklets-posters-banners/print-booklets.html) explains the booklet mode. Professional layouts may require additional compensation for paper thickness and binding. Adobe's [booklet imposition guide](https://helpx.adobe.com/indesign/desktop/print/print-booklets/impose-documents-for-booklet-printing.html) explains that separate prepress operation.

### Duplex orientation

For A4 landscape, short-edge flipping is often appropriate when pages should remain upright after turning the sheet. However, printer controls and physical paper feed vary. If the back prints upside down, change the driver setting and test one sheet again. Do not print the entire job until the proof folds correctly.

With a manual duplex printer, use the application's front-side and back-side settings if supported. Follow the printer's re-insertion method, making a pencil mark on the test sheet to establish which side faces up.

## Method 3: Prepare sheet-side PDF files for PMD

If the receiver explicitly wants A4 PMD sheet-side artwork rather than an A5 reader-order publication, prepare an imposed PDF first in suitable publishing or imposition software. Confirm each PDF page is one landscape A4 side and contains the two correctly positioned pages.

Then [convert your prepared PDF to PageMaker 7 (.pmd)](/pdf-to-pagemaker-7-pmd-converter/) and confirm the output size. Processing is 100% private in the browser without file uploads. Hosted export verification requires internet; installed local tools can work offline. The result contains flattened page artwork, not individually editable text or an automatically imposed booklet. Keep the original source and a folded proof.
