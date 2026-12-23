---
title: "How to Add Tables, Borders, and Shapes in PageMaker 7 (Without Plugins)"
description: "Make simple native PageMaker 7 grid tables with lines and text, understand the bundled Adobe Table utility, and design borders and shapes without extra plugins."
slug: pagemaker-7-tables-borders-shapes-without-plugins
pubDate: 2027-03-12
language: en
draft: false
searchAliases: "PageMaker 7 create table without plugin Adobe Table Editor PageMaker borders and shapes PageMaker practical table grid DTP"
faqs:
  - q: "Does PageMaker 7 have an Insert Table command like modern Word?"
    a: "PageMaker uses a different table workflow from modern word processors. You can create a small grid with native text and drawing tools or prepare a table in the bundled Adobe Table utility when installed. Adobe describes PageMaker tables as prepared separately and imported into the publication."
  - q: "How do I create a table when Adobe Table Editor is unavailable?"
    a: "Draw horizontal and vertical lines to form the grid, then place individual text blocks or tab-aligned text within it. This works for simple timetables and price lists. The rows and columns are independent layout objects, so they do not act like automatically resizing spreadsheet cells."
  - q: "Can I convert a Word document containing tables into PMD?"
    a: "Yes, a supported DOC or DOCX file can be rendered and exported as image-based PMD pages. Check the Word preview for correct column widths, borders and text rendering. The table will be visible, but individual cells and text will not be recreated as native editable PageMaker objects."
    link:
      href: /word-doc-and-docx-to-pagemaker-7-pmd-converter/
      label: Convert a Word table document to PageMaker 7 (.pmd)
  - q: "Does the online Design Studio have a native editable table tool?"
    a: "Studio provides new layout tools for text, rectangles, circles, lines and photos. You can manually arrange those objects into a small visual grid and save an editable Studio backup. It does not provide native PageMaker table cells, spreadsheet calculations or individual editable table objects in its flattened PMD output."
---

To add a simple table in Adobe PageMaker 7 without installing extra plugins, draw a grid using native line and rectangle tools, then place text inside it. For larger structured tables, use the bundled Adobe Table utility if available. Borders and shapes can be created directly with PageMaker's drawing and formatting controls.

A college DTP exercise may require a weekly timetable with five columns, a certificate border or a box of service charges. A native grid is useful because you can demonstrate separate lines, text and shapes during a practical. For a long financial table, maintaining the content separately is often easier.

If you have already made a table in Word, try the [Word to PageMaker 7 (.pmd) Converter](/word-doc-and-docx-to-pagemaker-7-pmd-converter/) for a visual publication. Document processing is 100% private locally in your browser with no upload. Hosted export needs online verification; installed local tools operate offline.

## Choose the right approach

| Method | Suitable use | Editing behaviour |
| --- | --- | --- |
| Lines and text blocks | Small timetable or price list | Independent native layout objects |
| Tab-aligned text | Simple lists of numbers | Text with aligned tab stops |
| Adobe Table utility | Structured rows and columns | Edited through its own table workflow |
| Word-to-PMD conversion | Finished document appearance | Flattened image-based PMD |

Adobe's [PageMaker transition guide](https://wwwimages.adobe.com/www.adobe.com/products/pagemaker/pdfs/pm_id_conversionguide.pdf), in its Creating and Editing Tables section, distinguishes PageMaker's separate table preparation and import process from InDesign's built-in table editing. The same distinction explains why modern Word-style Insert Table instructions can be misleading when applied to PageMaker.

## Method 1: Create a simple grid manually

Suppose you need a 3-column, 4-row table for a campus stationery price list. Give the table a width of 150 mm and a height of 40 mm. Rows can be 10 mm high, and columns can be 25, 90 and 35 mm wide, respectively.

| Item number | Description | Price |
| --- | --- | --- |
| 1 | Notebook | ₹40 |
| 2 | Pen packet | ₹50 |
| 3 | Practical file | ₹70 |

These are fictional sample prices. The heading occupies one of the four rows, so the layout needs five horizontal boundaries and four vertical boundaries including its outside edges.

1. Open a native PageMaker publication and set the page dimensions and margins.
2. Draw a rectangle to form a grid outline or use the Line tool to create its four edges.
3. Add the remaining horizontal lines at consistent distances.
4. Draw the two inner vertical lines at the chosen column positions.
5. Use the Text tool to create and fill the heading and cell text blocks.
6. Align the text and verify spacing from the rules.

Keep the text clear of each line. Prices look consistent when aligned to the right. A heading row may use a light background rectangle placed behind the lettering. Avoid making the border excessively thick because it occupies the usable space around the small text.

Each line and text block remains a separate native object. If a cell needs a second line, adjust the row geometry manually rather than expecting automatic reflow.

## Method 2: Prepare a table in Adobe Table

Some PageMaker 7 installations include the separate Adobe Table 3.0 utility. Its availability and integration depend on the installed components. It is not a third-party add-on you need to download from an unknown website.

A [PageMaker teaching presentation by computer science lecturer K. Thamizhselvi](https://www.slideshare.net/slideshow/page-maker-working-with-text/231011966) demonstrates the Adobe Table 3.0 workflow through the Windows Insert Object integration. Adobe's own transition guide confirms the broader separate table creation and import approach.

If your authorised installation provides the utility:

1. Open Adobe Table through the installed program or the supported object integration.
2. Specify the required rows and columns.
3. Enter the information and adjust its cell layout, typography and borders.
4. Save the editable table source.
5. Use the supported placement or embedding method to bring the prepared table into the PageMaker publication.
6. Inspect the placed table and return to its source for structured corrections.

The exact menu and placement method depends on the installed utility and environment. If the utility is missing or unusable, create the small native grid described earlier rather than installing unfamiliar components.

## Add borders and shapes to a native publication

Choose the Rectangle tool for boxes, Ellipse for circular or elliptical shapes, and Line for dividers. Use PageMaker's native fill and stroke options to adjust appearance. A fill changes the interior of an object; a stroke controls its outline.

For a certificate, draw an outside rectangle inside the page margins, set a suitably visible stroke and add the title and text independently. Use alignment and ruler guides to keep the frame balanced. If a filled shape covers text, adjust its stacking order behind the lettering.

## Practise the visual layout in Design Studio

The browser [Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) lets you add text, rectangles and lines as independent layers. Use Select multiple and Align selected objects, or Equal spacing for three or more layers when there is room. Arrange a small practice grid, then save the editable Studio project. It does not contain native spreadsheet-like table cells and does not open existing PMD publications.

For longer tables prepared in an existing Word document, [convert the reviewed Word layout to PageMaker 7 (.pmd)](/word-doc-and-docx-to-pagemaker-7-pmd-converter/) with 100% private browser-local processing and no uploads. Hosted export requires online verification; installed local tools work offline. Inspect the preview and retain the original editable Word table because exported PMD artwork is flattened.
