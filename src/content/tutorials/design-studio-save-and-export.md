---
title: "Save, Back Up, Preview and Export a PMD Studio Layout"
description: "Keep an editable Studio draft, move it with a project backup, verify dimensions in print preview and download PageMaker 7 PMD pages safely."
slug: "design-studio-save-and-export"
draft: false
published: 2026-12-22
cta:
  text: "Keep the editable backup as well as your finished PMD."
  label: "Open Design Studio"
  href: "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
faq:
  - question: "What is the difference between a Studio project backup and a PMD download?"
    answer: "The .pmd-studio.json backup preserves editable layers, original images and imported fonts. A PMD export contains one flattened artwork image per page for desktop PageMaker."
  - question: "Can I move a Studio project from a phone to a laptop?"
    answer: "Download Project backup on the phone, transfer that file to the laptop, and choose Import project backup in the laptop’s Studio. This opens a new editable local draft."
  - question: "Can the hosted Studio export PMD while offline?"
    answer: "Hosted export requires an online verification check. Draft work can stay on the device, so retry after reconnecting. The installed local toolbox can export offline after installation."
---

**For: Phone and desktop.** Before submitting a layout, keep one editable Studio project backup and separately download the PMD required for Adobe PageMaker 7. The two files serve different purposes.

## 1. Verify the local draft was saved

1. Open your [Studio project](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/) and finish the current edit.
2. Wait for **Saved on this device**. The current browser stores the editable document, page order, layer properties, images and imported fonts in local IndexedDB storage.
3. Select **All drafts** when finished. Reopen its entry under **Continue editing**. Your draft is still editable after PMD export.
4. If you see a failed-save message, use **Retry save**, or download an editable backup. Keep the backup before leaving or clearing any storage.

A locked draft opened in another tab may require the separate-copy action. Autosave keeps the previous complete saved revision if a save fails; do not rely on every browser to show a close warning.

## 2. Make a portable project backup

1. Choose **Project backup** in the project bar to download a .pmd-studio.json file. On a phone you can also find the backup command through **Quick actions**.
2. Save the file outside the browser, such as in your Documents or Downloads folder. It holds the layout, original images and imported fonts.
3. To move devices or browsers, transfer that file to the new device.
4. Choose **Restore backup** in the editor or **Import project backup** on Studio home. Import opens a new local draft. Confirm it displays the original layout, including editable text and photo crop, before relying on the copy.

Drafts do not automatically migrate across domains, browsers, profiles or devices. Clearing site storage can remove them. Keep a verified backup for important work.

## 3. Check output dimensions and preview

1. Open **Page setup** and confirm width, height and orientation. The selected dimensions are the finished PMD page dimensions. A typical visiting card is 85 × 55 mm, but custom sizes are possible.
2. If you change the dimensions, decide whether artwork should keep its existing positions or scale proportionally. Resizing applies to all pages/sides of the draft. Content outside the sheet is cropped at export.
3. Choose **Preview** and review the sample page at the intended dimensions; guides and the Snap grid are not part of the artwork. Move through each page or card side in Pages & layers and inspect it before export.
4. Verify names, phone numbers, fonts, colors, and image crop. Replace all sample publication details before printing.

<figure class="media-figure">
  <a href="/media/docs/studio-guide-desktop-preview.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-desktop-preview.webp" width="1440" height="900" alt="Print preview dialog displaying the image-based page and exact output dimensions" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Preview shows the artwork and physical size; editable elements remain in the Studio draft.</figcaption>
</figure>

## 4. Download PMD

1. Choose **Export PMD** and review the dialog’s physical size.
2. Use **Export options** if you need only certain pages (for example 1-3, 5), a custom download name, or want to check the adaptive render target. Choose **Download PMD / ZIP**. The dialog also offers **Download editable backup**, and after the download you can continue editing, start another layout or open the PageMaker guide.
3. Wait for the download to finish. A single page produces a PMD; multiple pages download as one ZIP. A two-sided visiting card includes front.pmd and back.pmd; other multi-page projects have ordered page filenames.
4. Open the exported files in desktop Adobe PageMaker to check the delivered publication. Studio itself cannot open the exported PMD as editable layers.

Hosted export requires a live connection to verify the engine before rendering the files locally; the document is not uploaded to a conversion server. If you need offline PMD export after installing the local toolbox, see the [self-hosted tools guide](/tutorials/install-self-hosted-tools/).

<figure class="media-figure">
  <a href="/media/docs/studio-guide-desktop-editor.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-desktop-editor.webp" width="1440" height="900" alt="An editable sample project open in the Studio canvas" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Keep a project backup alongside exported PMDs; the draft remains editable after export.</figcaption>
</figure>

## Common problems

- **The export needs an internet connection:** reconnect and retry. Your editable draft remains on your device.
- **The download is a ZIP rather than one PMD:** it contains separate PMD publications for multiple pages or card sides. Extract the files before opening them.
- **The output dimensions or placement are wrong:** reopen Page setup, confirm exact units and dimensions, inspect content that extends beyond the page, then preview and export again.
- **I need to edit one word inside the exported artwork:** reopen the .pmd-studio.json backup or the saved draft. The PMD copy is flattened; it does not recreate separately editable PageMaker text.
- **I no longer see my local draft:** confirm you are using the same origin/browser profile. Import the most recent project backup if available. A finished .pmd is not an editable Studio backup.

**Related:** [Studio guide](/tutorials/design-studio/) · [working on a phone](/tutorials/design-studio-phone/) · [desktop layout workflow](/tutorials/design-studio-desktop/) · [what can be edited in image-based PMD output](/blog/what-you-can-change-in-an-image-based-pmd/).
