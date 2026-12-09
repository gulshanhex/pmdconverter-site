# Add the first five ready-made designs per category

Production artwork is intentionally not part of this feature. `public/assets/designs/catalog.json` starts empty. `test/fixtures/studio-design.json` is a development-only draft fixture using the exact document model used by scratch projects.

## Version 1 entry

Each entry contains:

- `format: "pmd-studio-design"`, `version: 1`, a stable lowercase `id`, a publication `category`, and `status: "draft" | "published"`.
- `compatibleTemplates`: validated identifiers from the existing 22-size preset catalog.
- `compatibleItemSizes`: allowed finished dimensions in points, such as `{ "width": 240.9448818897638, "height": 155.90551181102364 }` for an 85 × 55 mm card.
- `sideCount`, a local `/media/designs/...` thumbnail path, and a full editable `document` matching schema version 2. Studio upgrades version 1 documents when opening a draft or importing a backup.
- `assets`: image and font IDs mapped to base64 data URLs. Imported font entries carry `kind: "font"`, a unique `PMDStudio-` family, a filename and a `font/ttf` or `font/otf` MIME type. The document’s `assets` metadata and image-layer `assetId` fields reference those IDs. Original image content must be included so a new draft can work offline.

The loader validates the schema, compatible sizes, category, side count, geometry, fonts/colors, layers, referenced assets and publication status. Only published entries are shown. A design loads through the validated backup path into a separate local draft; it never overwrites a student’s existing draft.

## Author five designs

1. Create five layouts for one category in Studio, starting from the intended template/item size. For a visiting card, design Front and Back independently.
2. Download each project backup. Put its `document` and `assets` into an entry modeled on `test/fixtures/studio-design.json`. Use unique design IDs such as `flyer-01` through `flyer-05`, set the compatible preset/item sizes and keep `status: "draft"` while reviewing.
3. Render and crop a thumbnail from the actual preview. Save it under `public/media/designs/` and reference its local path. Use only artwork, fonts and photos you have permission to distribute.
4. Validate with `validateDesign(entry, TEMPLATE_CATALOG)`, `npm run check`, and the browser import/export flow. Check wrapping, crops, independent sides, physical PMD dimensions and backup restore on a fresh origin.
5. Add the five entries to `catalog.json` and change their status to `published` only when finished. Repeat for newspaper, visiting-card, id-card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter: the eventual minimum is 50 finished entries.

An unpublished category has no selectable production designs. No empty gallery cards are generated for future work. Scratch editing is always available.
