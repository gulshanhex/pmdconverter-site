# Studio architecture and recovery

Use [PMD Converter Design Studio](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/), the [numbered phone guide](https://pmdconverter.app/tutorials/design-studio-phone/) and [numbered desktop guide](https://pmdconverter.app/tutorials/design-studio-desktop/).

Studio loads only on `/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/` (with a legacy `/studio/` alias); converters do not import its editor. The preset catalog is shared with the 22-template library. Template links use validated slugs; project links use stable local IDs.

| Module | Responsibility |
| --- | --- |
| `model.js` | Versioned document model, ten categories, points/twips sizes, validation and independent draft copies |
| `editor.js` | UI, selection, pointer/keyboard editing, numeric properties, page/side state, undo/redo, lifecycle guards |
| `text-editing.js` | Inline text editing, focus, keyboard controls and undo boundaries |
| `crop.js` | Local, transactional source photo crop editing, ratio presets and frame preview |
| `selection.js` | Rotation-aware batch object bounds, alignment and equal-gap distribution |
| `colors.js` | Shared HEX input validation |
| `fonts.js` | Validate local font files, register project fonts and release them when switching drafts |
| `storage.js` | IndexedDB projects/assets, atomic commits, serialized autosave, revision comparison, browser locks |
| `backup.js` | Editable JSON plus original images and font files; strict import validation and new-draft identity |
| `renderer.js` | One Canvas2D implementation for preview/export; clipping, text wrapping, crops, rotations and stacking |
| `export.js` | Hosted verification policy, physical-size render, public image-to-PMD API, shared ZIP helper |
| `catalog.js` | Versioned ready-made design validation, publication filtering and new-draft loading |

## Save protocol

Studio opens schema 1 projects with their original image assets and filled shapes. It saves the upgrade as schema 2 using the previous revision for conflict detection. The backup envelope stays at version 1.

A completed edit increments the revision and schedules a short coalesced save. Text inputs save even while focused; changes/blur/pointer-up flush promptly. Hiding the page also attempts a flush. The beforeunload listener is attached only while pending/failed and removed after a current successful save. Native warnings are supplementary and are not guaranteed on mobile.

A single readwrite transaction checks the stored revision, writes referenced image and font Blobs and commits a document snapshot. Failure aborts the transaction and preserves the previous complete version. Saves are serialized; an older asynchronous save cannot overwrite a newer snapshot. The UI reports success only if its current revision has committed.

Web Locks give one active editor per draft when available. Atomic revision comparisons remain in effect without Web Locks. A second tab is offered a separate copy. Backups work even after a save failure and include the current in-memory edits.

## Rendering and export

Coordinates are points; the selected sheet is independent of a small finished card. The shared renderer draws the same text wrapping, fonts, crop, rotation, opacity, page background and layer order into preview and export. Optional per-page `background` is a six-digit HEX color; older documents without it render white. The crop dialog keeps the original image asset and edits only its normalized source rectangle. Apply creates one undoable change; Cancel or Escape discards the candidate. The source selection is cover-fitted into the existing frame by the same photo renderer used for export. Guides/selection boxes are separate DOM overlays. Export passes exact twips into the public image API using full-page placement, so print margins are not applied twice. A PMD page contains one image; it is not an editable text/frame reconstruction.

The hosted runtime verifies the same-origin endpoint at export. The packaged loopback runtime has an installed marker and does not require internet. Drafts stay in IndexedDB in both cases and never enter the service-worker cache.

## Custom page setup

`pageSize()` converts mm/in/pt once to integer PMD twips and validates the writer's width/height bounds. Projects may use `templateId: "custom"` with validated sheet and output dimensions; existing preset/schema-1 drafts remain supported. `resizeProject()` changes every page together, keeps positions by default and optionally scales artwork. The editor records this as one undoable, autosaved revision. Backups and fresh imports preserve the custom geometry.

## Temporary multi-selection

Selection is editor state, not a new document layer or permanent group. Multiple selected layers use contextual batch operations, which mutate the existing independent layers in one undoable, autosaved revision. The shared renderer and backups retain the individual objects. Batch geometry uses visible rotated bounds; spacing keeps the outer objects fixed when positive equal gaps are possible. Locked/hidden objects must be unlocked/shown for geometry-changing operations.

## Contextual editing and Editorial entry

The [Editorial Templates homepage shortcut](https://pmdconverter.app/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/?purpose=Editorial#studio-designs) initializes the existing purpose filter after the catalog loads. Each edition opens a new local copy; navigating back restores the requested gallery filter. Direct lock/visibility controls operate on an individual layer without replacing the selection. The rotation handle, bundled Unicode Hindi font and contextual preview/export actions operate on the same draft model. The [export/backup guide](https://pmdconverter.app/tutorials/design-studio-save-and-export/) covers ranges, optional names, automatic safe resolution and restoration.
