---
title: "How to Add and Crop a Photo in PMD Design Studio"
description: "Add a photo to a Studio layout, preview the crop, adjust percentages or drag the crop area, and apply or cancel without changing the original image."
slug: "design-studio-photo-crop"
draft: false
published: 2026-12-22
cta:
  text: "Add a photo to a draft and try changing only what the frame shows."
  label: "Open Design Studio"
  href: "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
faq:
  - question: "Do the crop ratio buttons resize my photo frame?"
    answer: "No. Original, Square, Portrait, Landscape and Freeform choose the source crop region. The existing object frame dimensions remain unchanged; the visible-frame preview may trim additional edges to fill that frame."
  - question: "Does cropping remove pixels from my original photo?"
    answer: "No. Studio preserves the original image in the editable draft and project backup. Crop settings control the part of that image used in the layout."
  - question: "Why is a little more of my photo trimmed even when the crop is reset?"
    answer: "Studio fills the current photo frame without stretching the image. If the crop and frame have different aspect ratios, the frame can trim additional edges. Review the visible-frame preview and adjust the frame if needed."
  - question: "Why can I not crop the embedded artwork inside a PMD file?"
    answer: "Studio does not open existing PMD publications. Crop controls work on photo layers within a Studio draft."
---

**For: Phone and desktop.** Photo cropping changes which part of an image appears inside a photo layer. It is useful for showing a face in an ID card, focusing on one object in a flyer, or fitting a picture into a newspaper column.

## 1. Add and select the photo

1. Open or create an editable project in [Design Studio](/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/).
2. Choose **Photo** and select a JPG, PNG or SVG file from your device. Studio keeps the original image as an asset in the draft.
3. Select the photo on the canvas. If another object overlaps it, find the photo layer in Pages & layers.
4. On a **phone**, tap **Properties**. On a **desktop**, use the Properties panel next to the canvas. Choose **Crop photo** in the Photo section, or use the corresponding Quick actions command.

## 2. Adjust the crop and review the visible frame

1. In the **Crop photo** dialog, choose **Original**, **Square (1:1)**, **Portrait (3:4)**, **Landscape (4:3)**, or **Freeform** to set the source crop. A preset changes the region of the source image, not the dimensions of the existing photo frame. Then, in the dialog, the **Original · crop area** view shows the source image and the chosen region. Drag inside the selected area to move it; drag the bottom-right handle to change the region size. You can do this with mouse or touch.
2. Reposition the selection as needed; dragging its resize handle or typing a width/height switches to Freeform. For precise changes, adjust the **Left**, **Top**, **Width**, and **Height** percentages. Left and Top are the offset from the original image edges; Width and Height are the size of the chosen region relative to the original image. The selected region must stay inside the original image; each dimension must be at least 1%.
3. Watch the **Visible in photo frame** preview. This shows how the cropped source fills the photo’s current frame. A crop with a different aspect ratio from the frame may have its edges trimmed further to avoid stretching.

<figure class="media-figure">
  <a href="/media/docs/studio-guide-desktop-crop.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-desktop-crop.webp" width="1440" height="900" alt="Desktop Crop photo dialog showing original crop area, exact percentage fields, and visible frame preview" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>The selected source crop and the visible part of the photo frame are separate views.</figcaption>
</figure>

<figure class="media-figure" style="max-width: 420px; margin-inline: auto;">
  <a href="/media/docs/studio-guide-phone-crop.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-phone-crop.webp" width="390" height="844" alt="Phone Crop photo dialog with a crop area and visible-frame preview" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Drag the crop area or enter the percentages; scroll if necessary to reach the dialog actions on a small screen.</figcaption>
</figure>

## 3. Apply, cancel or reset

- Choose **Apply crop** to update the photo layer. That crop is one undoable edit.
- Choose **Cancel** (or Escape with a desktop keyboard) to close the dialog without changing the photo’s previous crop.
- To start from the whole original image, choose **Reset crop** in the dialog. Review the visible-frame preview before applying because the frame itself can still trim a differently shaped image.
- Discard an applied crop with Undo. Studio retains the original photo rather than replacing it with a permanently cropped file.

For the existing percentage fields in Properties, expand **Advanced crop percentages**. These change the crop directly as you edit them. The crop dialog is recommended for trying several changes before applying them together.

## 4. Check the final layout

1. Return to the canvas. The crop changes the photo inside its frame, while resizing changes the frame’s dimensions.
2. Choose **Preview** and inspect the resulting page at the intended output size.
3. Wait for **Saved on this device**, and keep a **Project backup** if you may want to change the crop later.
4. Export when ready. The final PMD contains the flattened artwork chosen in Studio.

## Common problems

- **The photo is clipped more than expected:** compare the crop region with the visible frame. Resize the frame to suit the aspect ratio you want, rather than continuing to trim the source percentages.
- **The crop tool is missing or disabled:** make sure that a photo layer (not a rectangle or text layer) is selected and unlocked.
- **I want a larger photo without changing what it contains:** resize the photo layer, rather than adjusting the source Crop fields.
- **The photo is blurry:** use a better-resolution original and check the finished print size. Cropping cannot restore missing source detail.
- **I want to restore the untouched image:** use Undo, or **Reset crop** in the crop dialog. The source image remains in the Studio draft/backup.

**Related:** [Start on phone](/tutorials/design-studio-phone/) · [start on desktop](/tutorials/design-studio-desktop/) · [arrange layers](/tutorials/design-studio-edit-and-arrange/) · [preview and export](/tutorials/design-studio-save-and-export/).
