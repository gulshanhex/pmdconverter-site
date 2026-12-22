---
title: "Edit Text, Colors, Shapes and Layers in PMD Design Studio"
description: "Change text, pick colors, position shapes and manage layer order in an editable Studio draft, with separate steps for the phone and desktop workspace."
slug: "design-studio-edit-and-arrange"
draft: false
published: 2026-12-22
cta:
  text: "Try these controls on an editable design or a blank practice page."
  label: "Open Design Studio"
  href: "/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/"
faq:
  - question: "What is the difference between text alignment and Align to page?"
    answer: "Text alignment changes the way words are aligned inside a text frame. Align to page positions the selected object on the page, without changing its text alignment."
  - question: "Why can I not change a layer’s properties?"
    answer: "Select the layer on the canvas or from Pages & layers. If it is locked, unlock it before changing it. The available properties depend on the selected object type."
  - question: "Does a hidden layer appear in PMD output?"
    answer: "No. Hidden layers stay in the editable Studio project, but do not appear in the preview or PMD image."
---

**For: Phone and desktop.** This task guide starts after you open a Studio draft. Try a sample new flyer or card using the [phone guide](/tutorials/design-studio-phone/) or [desktop guide](/tutorials/design-studio-desktop/). The actions below change Studio objects, not native elements inside an existing PageMaker PMD.

## 1. Select and edit text

1. Choose **Text** from the design tools to add a text frame.
2. On a **phone**, select the text and tap **Edit text** to type using the keyboard. Open **Properties** for font and other text settings. On a **desktop**, double-click the text or select it and choose Edit text; Properties stays beside the canvas when the window is wide enough.
3. Set the typeface, size (in points), bold, italic or text alignment. Expand **Advanced typography** for line spacing and local font import.
4. Import a TTF/OTF font if you have the original font and want an exact match. Studio includes the imported font in its editable project backup; ordinary browser fonts depend on your device.
5. Finish typing by tapping/clicking outside the frame or, on desktop, pressing Ctrl/Cmd+Enter. Undo can restore a previous text edit.

<figure class="media-figure" style="max-width: 420px; margin-inline: auto;">
  <a href="/media/docs/studio-guide-phone-properties.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-phone-properties.webp" width="390" height="844" alt="Text selected in the Studio phone Properties panel" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Text controls belong to the selected text layer. They are different from page alignment.</figcaption>
</figure>

## 2. Change colors and opacity

1. Add or select a rectangle, ellipse, line or text. Open **Color** in Properties.
2. Choose text color for text, fill color for a shape, or border color for a shape or rule. Use the visual picker or type a hexadecimal color, such as `#6B46A2`; commit a valid hex value by pressing Enter or leaving the field.
3. Adjust **Layer opacity** to make the entire selected object more transparent. For example, 50% fades both a colored rectangle and its border. Use **Transparent fill** when you only want the outline. Use the stroke settings to choose a border width and solid, dashed or dotted style.
4. To correct an edit, choose Undo. Changes to the selected object do not change the rest of your design.

<figure class="media-figure">
  <a href="/media/docs/studio-guide-desktop-shape.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-desktop-shape.webp" width="1440" height="900" alt="Selected shape with Color and Align to page controls in desktop Properties" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Fill, border and opacity change the layer, not the entire page.</figcaption>
</figure>

### Paint the whole page instead

Open **Page background** in Properties, choose a **Background color** with the visual picker or HEX field, and review the page. This option changes the current page only, including its preview and exported artwork. Choose **Reset to white** to restore the default, or Undo to reverse the last change. The background is included in the editable draft and backup. It is separate from the fill color of a shape, and you can set different colors on different pages.

## 3. Move, size and align an object

1. Select the object on the canvas. Drag to move it; drag near the lower-right corner to resize. If the phone selection is small, zoom in or use numeric controls instead.
2. Use **Align to page** for Left, Center, Right, Top, Middle or Bottom. It aligns one object to the page; text alignment inside a text frame is a separate control.
3. Expand **Position & size** for exact X/Y/width/height values in points, rotation or numeric opacity. You can use a 1, 5 or 10 pt Snap grid for drag alignment. On desktop, focus the canvas and use arrow keys (1 pt; Shift = 10 pt).
4. Review the canvas and use Undo if you moved or resized an object incorrectly. Multi-object distribution is not provided; work on one layer at a time.

## 4. Control the order and visibility of layers

1. Open **Pages & layers**. On a phone, use the workspace button; on desktop use the left-hand panel. The selected page has its own layer list.
2. Select an object by name, then use **Arrange layer** in Properties. Duplicate creates a separate object. Bring forward or Send backward moves one step; Bring to front or Send to back moves across the stack.
3. Lock a layer to protect its position and content from accidental editing. To unlock an object, select that layer in the list and choose Unlock layer.
4. Hide a layer to remove it from the rendered page without deleting it. Select it from the layer list and choose Show layer to bring it back.
5. Use Delete layer only to remove the selected object. Undo can restore an accidental edit. Quick actions offers contextual layer and page commands, including copy/paste within the same draft.

<figure class="media-figure" style="max-width: 420px; margin-inline: auto;">
  <a href="/media/docs/studio-guide-phone-layers.webp" target="_blank" rel="noopener"><img src="/media/docs/studio-guide-phone-layers.webp" width="390" height="844" alt="Phone layer panel with a sample page and several selectable objects" loading="lazy" decoding="async" style="height: auto;"></a>
  <figcaption>Layers are listed top-first; choose a name to reach objects that overlap.</figcaption>
</figure>

## Common problems

- **A border is not visible:** the border may be set to 0 pt, or the layer may be hidden or transparent. Check the border width and layer opacity.
- **The text overflows its frame:** enlarge the frame, reduce the font size or adjust line spacing. Check the preview.
- **A color field rejects a typed value:** use a valid three- or six-digit hexadecimal color, including `#`, or select from the visual color picker.
- **I want to crop a photo, not change its frame size:** use [Crop photo](/tutorials/design-studio-photo-crop/) instead of resizing the whole object.
- **I need to revise the submitted PMD:** use the editable draft/project backup and export a fresh PMD; the exported file contains a flattened image.

**Related:** [Studio guide](/tutorials/design-studio/) · [crop photos](/tutorials/design-studio-photo-crop/) · [save and export](/tutorials/design-studio-save-and-export/).
