---
title: "Create and Recover a Layout in PMD Design Studio"
description: "Design cards, newspapers, brochures and more with editable local drafts, automatic recovery, project backups and exact-size PageMaker exports."
slug: "design-studio"
draft: false
published: 2026-12-09
---

[Open PMD Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) from Tools to create a new design, or choose **Start designing** on a [blank template](/pagemaker-7-blank-templates/) to carry that exact sheet preset into a separate project. Previous drafts are preserved.

![A real two-sided visiting card project in Studio](/media/docs/studio-desktop.png)

## Choose a sheet and a publication

Start with one of the same 22 blank presets used by the converters. Then choose newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead or newsletter and create from scratch.

Visiting cards can have separate Front and Back sides. A selected A4 sheet remains a reference; the finished visiting card exports at 85 × 55 mm, while an ID card uses 85.6 × 54 mm. Other publication types use the full selected sheet. Check the **PMD output** dimensions before downloading.

Newspaper and newsletter guides mark columns, headline and photo areas. Brochure guides mark three panels and fold positions. Guides are editor aids and never appear in exported artwork.

## Add and arrange elements

Use Text, Photo, Rectangle, Ellipse and Line. Select a layer on the canvas or in the layers panel. Drag to move it and drag near its bottom-right corner to resize; the Properties panel also offers numeric X, Y, width and height in points. Arrow keys move a selected canvas layer by 1 pt; Shift uses 10 pt.

## Type on the canvas

Choose **Text** and type over the selected placeholder. Double-click an existing frame, or select its layer and choose **Edit text**. On a phone, tap **Edit text** to open the keyboard. Press **Ctrl/Cmd+Enter** or tap outside to finish. Undo restores the previous text.

Set font size in points, line spacing, alignment, bold and italic in Properties. The font list uses families available on your device. For an exact match, select **Import TTF / OTF font** and choose a local font file up to 10 MB. Studio saves a copy in the draft and project backup.

## Draw rules and transparent frames

Choose **Line**, then set its width, rotation, border color, thickness and stroke style. Use 90° for a vertical rule. For an outline, add a rectangle or ellipse and check **Transparent fill**. Adjust **Layer opacity** to fade the entire object, including any border. Set it to 100% for an opaque photo or filled box.

Use **Lock layer** to keep an object fixed while you work around it. Select it in Pages & layers to unlock it. **Hide layer** removes it from both preview and exported artwork; **Show layer** restores it. Lock and visibility states remain in autosave and project backups. **Duplicate this page** copies every element into a new page with independent layer IDs. Undo also restores a duplicated or changed page.

On a phone, three workspace buttons keep the panels close to the canvas. Use **Pages & layers** or **Properties** when you need them, and **Canvas** to close the panels. Swipe the tool strip sideways for more tools. **Fit page** brings the whole page into view.

Use **Bring to front** or **Send to back** to move a layer across the stack. Press **Ctrl/Cmd+D** to duplicate the selected layer outside a text field. Crop photos by percentage of their original dimensions. Zoom up to **500%** for detail, then use **Fit page** to see the layout at its original print dimensions in the preview.

![A fitted visiting card on a phone, captured from the actual Studio canvas](/media/docs/studio-mobile-canvas.png)

## Let autosave protect your work

Wait for **Saved on this device**. Metadata, layer order, active side and original images and fonts commit together into IndexedDB. Reloading or reopening that project URL restores the latest complete revision. Studio home lists drafts with their titles and last-saved times.

Pending or failed saves trigger the native reload/close warning where supported. Mobile browsers can skip that warning, so regular autosave is the main recovery mechanism. If storage fails, the previous complete revision stays intact: use Retry, or **Download project backup** to preserve the latest edits. Two tabs cannot silently overwrite the same draft; open a separate copy to keep both.

## Back up and move domains

**Project backup** downloads an editable JSON document containing its original images and imported font files. Import it from Studio home to create a new local draft. This is also how to move from the temporary domain to the permanent domain or between browsers and devices. Browser storage never transfers automatically across origins.

Deleting a draft requires confirmation. Exporting PMDs or creating a second project does not delete earlier drafts. Keep backups for work you cannot afford to lose; clearing browser site storage also removes its local drafts.

## Preview and export

> **Design along:** [Open Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) to preview your draft on the page.

Preview uses the same renderer, wrapping, fonts, crops and layer order as export. Confirm the physical dimensions in the export dialog. A single page creates one PMD. A two-sided visiting card creates a ZIP containing **front.pmd** and **back.pmd**; other multi-page projects use ordered filenames.

**You can edit each element in your Studio draft. Each exported PMD page contains one image.** Return to the draft to change individual elements and export again.

The hosted PWA verifies its online engine at export time. If the connection drops, the draft remains on the device and you can retry. The installed local web/Studio version works offline after installation. All layout, image decoding, saves, backups and PMD generation run on your device.

![Current phone navigation with PDF, image, Word and Studio tools](/media/docs/mobile-navigation.png)

## Ready-made designs

Studio includes 50 editable starter designs, five in each publication category. Filter the gallery, preview a layout and choose **Use this design**. It opens as a separate draft with editable text and shapes. Visiting cards have separate front and back designs; brochures have outside and inside panels. Replace the sample details before printing.

The thumbnails are rendered from the actual editable layouts. Fonts use families available on your device; import a local font for an exact match. Blank presets remain separate from the design gallery. Contributors can reproduce or extend the catalog using `docs/design-format.md`.


![Five editable flyer starters, rendered from the actual Studio documents](/media/docs/starter-designs.png)

## Custom page dimensions

Choose **Custom page size** from Studio home, or choose any blank preset and adjust its width/height before creating. Use millimetres, inches or points and switch portrait/landscape. The fields describe the actual canvas and PMD output, including a custom visiting card or ID card size.

In an existing draft, choose **Page setup**. Resizing applies to every page/side. Keep artwork positions or enable **Scale artwork to the new page**. Review content near the edges; anything beyond the page is cropped on export. Undo restores the previous dimensions and artwork. Backups preserve custom sizes, and geometry is rounded once to PageMaker twips so preview and export agree.

Turn on **Snap** to align dragging/resizing to a 1, 5 or 10 pt grid. Hold Alt to bypass snapping temporarily. The grid and guides do not appear in exported artwork. Use arrow keys to nudge a selected layer; Shift moves 10 pt. Layer locks also protect against these movements.

## Right-click quick actions

Right-click a canvas element, a layer in the list or a page tab. The menu selects that item and offers editing actions: copy/cut/paste, duplicate, lock/unlock, hide/show, bring to front/back and delete. Copied layers can be pasted onto any page in the same draft, including their existing photo and font references. Locked layers must be unlocked before changing them.

Use **Quick actions** in the toolbar on a phone. The same menu inserts text, photos, rectangles, ellipses and lines, opens page setup, adds/duplicates pages, fits the view, undoes/redoes edits and opens preview/export or an editable backup. The menu stays inside the screen and scrolls on small devices; its Close button stays visible. Shift+F10 opens it from the canvas; use arrow keys and Escape. Text fields retain the browser's regular text-editing menu.

![Current Studio right-click quick actions](/media/docs/studio-quick-actions.png)

> **Start a layout:** [Open Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/).
