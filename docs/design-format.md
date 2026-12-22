# Maintain the editable starter design catalog

`public/assets/designs/catalog.json` contains 50 published publication families, with a primary and an alternate edition for each (100 total): five families each for newspaper, visiting card, ID card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter. These are editable starting points with sample copy, not blank presets. Primary entries contain their own metadata and an `alternate` summary; the alternate document loads from `public/assets/designs/editions/<id>.json`. Each edition has a label and purpose (including Editorial), while the family category remains its publication type. Visiting cards and brochures have independent front/back or outside/inside pages.

Run `node scripts/generate-starter-designs.mjs` to reproduce the catalog and `python scripts/render-design-thumbnails.py` in a Playwright environment to render its actual Studio previews. The rendering check rejects text frames that clip their sample copy. Layouts use original text/shapes and common device fonts; catalog artwork is served as local JPEGs under `public/media/publications/`. Imported project backups carry the original assets. Import your chosen font when exact cross-device typography matters. Landscape brochure, certificate and invitation item dimensions are independent of the reference A4 sheet.

`test/fixtures/studio-design.json` remains a development-only draft fixture for legacy document migration.

## Version 1 entry

Each entry contains:

- `format: "pmd-studio-design"`, `version: 1`, a stable lowercase `id`, a publication `category`, and `status: "draft" | "published"`.
- `compatibleTemplates`: validated identifiers from the existing 22-size preset catalog.
- `compatibleItemSizes`: allowed finished dimensions in points, such as `{ "width": 240.9448818897638, "height": 155.90551181102364 }` for an 85 × 55 mm card.
- `sideCount`, a local `/media/designs/...` thumbnail path, and a full editable `document` matching schema version 2. User backups also support `templateId: "custom"` and bounded custom sheet/page dimensions; the published starter gallery retains its declared preset compatibility. Studio upgrades version 1 documents when opening a draft or importing a backup.
- Optional per-page `background` in six-digit HEX format (defaults to white when absent); this is included in preview and flattened PMD export.
- Optional per-layer `locked` and `hidden` booleans. Missing values in older drafts mean unlocked and visible. Hidden elements are omitted from preview and PMD output; locked elements remain printable.
- `assets`: image and font IDs mapped to base64 data URLs. Imported font entries carry `kind: "font"`, a unique `PMDStudio-` family, a filename and a `font/ttf` or `font/otf` MIME type. The document’s `assets` metadata and image-layer `assetId` fields reference those IDs. The current published gallery can also load its referenced JPEG artwork from the same origin; downloaded user backups include the original image files, so a restored draft does not depend on the gallery staying online.

The loader validates the schema, compatible sizes, category, side count, geometry, fonts/colors, layers, referenced assets and publication status. Only published entries are shown. A design loads through the validated backup path into a separate local draft; it never overwrites a student’s existing draft.

## Add or replace designs

1. Create five layouts for one category in Studio, starting from the intended template/item size. For a visiting card, design Front and Back independently.
2. Download each project backup. Put its `document` and `assets` into an entry modeled on `test/fixtures/studio-design.json`. Use unique design IDs such as `flyer-01` through `flyer-05`, set the compatible preset/item sizes and keep `status: "draft"` while reviewing.
3. Render and crop a thumbnail from the actual preview. Save it under `public/media/designs/` and reference its local path. Use only artwork, fonts and photos you have permission to distribute.
4. Validate with `validateDesign(entry, TEMPLATE_CATALOG)`, `npm run check`, and the browser import/export flow. Check wrapping, crops, independent sides, physical PMD dimensions and backup restore on a fresh origin.
5. Add the five entries to `catalog.json` and change their status to `published` only when finished. Repeat for newspaper, visiting-card, id-card, brochure, flyer, poster, certificate, invitation, letterhead and newsletter: keep at least five finished entries in each category.

Only published entries appear. Loading a design never overwrites an existing draft. Run `test/browser/starter-designs.py` against a build to verify all primary catalog imports, ten category exports, mobile panels, layer state, page duplication and template action containment in both themes.
