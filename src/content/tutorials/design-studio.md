---
title: "Create and Recover a Layout in PMD Design Studio"
description: "Design cards, newspapers, brochures and more with editable local drafts, automatic recovery, project backups and exact-size PageMaker exports."
slug: "design-studio"
draft: false
published: 2026-12-09
---

[Open PMD Design Studio](/pmd-design-studio/) from Tools to create a new design, or choose **Start designing** on a [blank template](/pagemaker-7-blank-templates/) to carry that exact sheet preset into a separate project. Previous drafts are preserved.

![A real two-sided visiting card project in Studio](/media/docs/studio-desktop.png)

## Choose a sheet and a publication

Start with one of the same 22 blank presets used by the converters. Then choose newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead or newsletter and create from scratch.

Visiting cards can have separate Front and Back sides. A selected A4 sheet remains a reference; the finished visiting card exports at 85 × 55 mm, while an ID card uses 85.6 × 54 mm. Other publication types use the full selected sheet. Check the **PMD output** dimensions before downloading.

Newspaper and newsletter guides mark columns, headline and photo areas. Brochure guides mark three panels and fold positions. Guides are editor aids and never appear in exported artwork.

## Add and arrange elements

Use Text, Photo, Rectangle and Ellipse. Select a layer on the canvas or in the layers panel. Drag to move it and drag near its bottom-right corner to resize; the Properties panel also offers numeric X, Y, width and height in points. Arrow keys move a selected canvas layer by 1 pt; Shift uses 10 pt.

Edit text while it is focused, choose a system font, font size, color, bold/italic and alignment. Crop photos using percentages of the original image. Use alignment controls, layer order, duplicate/delete and undo/redo. Pages/sides have their own layers. Zoom only changes the view, not physical output size.

## Let autosave protect your work

Wait for **Saved on this device**. Metadata, layer order, active side and original image Blobs commit together into IndexedDB. Reloading or reopening that project URL restores the latest complete revision. Studio home lists drafts with their titles and last-saved times.

Pending or failed saves trigger the native reload/close warning where supported. Mobile browsers can skip that warning, so regular autosave is the main recovery mechanism. If storage fails, the previous complete revision stays intact: use Retry, or **Download project backup** to preserve the latest edits. Two tabs cannot silently overwrite the same draft; open a separate copy to keep both.

## Back up and move domains

**Project backup** downloads an editable JSON document containing its original image assets. Import it from Studio home to create a new local draft. This is also how to move from the temporary domain to the permanent domain or between browsers and devices. Browser storage never transfers automatically across origins.

Deleting a draft requires confirmation. Exporting PMDs or creating a second project does not delete earlier drafts. Keep backups for work you cannot afford to lose; clearing browser site storage also removes its local drafts.

## Preview and export

Preview uses the same renderer, wrapping, fonts, crops and layer order as export. Confirm the physical dimensions in the export dialog. A single page creates one PMD. A two-sided visiting card creates a ZIP containing **front.pmd** and **back.pmd**; other multi-page projects use ordered filenames.

**You can edit each element in your Studio draft. Each exported PMD page contains one image.** Return to the draft to change individual elements and export again.

The hosted PWA verifies its online engine at export time. If the connection drops, the draft remains on the device and you can retry. The installed local web/Studio version works offline after installation. All layout, image decoding, saves, backups and PMD generation run on your device.

![Mobile navigation with the third creation tool](/media/docs/mobile-navigation.png)

## Ready-made designs

Finished artwork is being prepared separately. Unpublished categories do not appear as selectable designs. Contributors can use the versioned format and example in the site repository’s `docs/design-format.md`; loading a published design creates a new editable draft.
