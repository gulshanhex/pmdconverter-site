# PMD Converter branding

The main mark is a clean vector version of the selected folded-paper logo: gold,
plum and lilac papers labeled PDF, DOC and IMG around a circular arrow and PMD label. The labels are branding, not a claim that a DOC converter is live. It appears in the header and
footer, browser favicon, phone and desktop app icons, and brand position on
social cards. It is not the icon for an individual conversion direction.

- **Editable master:** `public/favicon.svg` (64 × 64 viewBox, `id="mark"`).
- **Generated app icons:** Run `node scripts/generate-brand-icons.mjs` after
  editing the master. Commit the generated ICO, Apple touch PNG, and app PNGs.
  The maskable PNG keeps the artwork within the central safe area.
- **Tool icons:** PDF → PMD uses a document; Image → PMD uses a picture.
  Templates use a separate page-stack icon. The vectors live in
  `public/icons/tools/` and are shared by navigation and page artwork.
- **Social cards:** Astro builds the 1200 × 630 cards using the main mark in
  the brand position and the appropriate tool icon where applicable.
