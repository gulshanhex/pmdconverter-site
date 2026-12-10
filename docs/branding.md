# PMD Converter branding

The favicon is a bold cream P and gold conversion arrow on a plum square, with a pale edge visible on light and dark tabs. It uses paths instead of a tiny embedded bitmap or machine fonts.

- Editable master: `public/favicon.svg`, 64 × 64 viewBox.
- Run `node scripts/generate-brand-icons.mjs`. It generates 16, 32, 48, 180, 192 and 512 px PNGs, a three-size ICO, Apple touch icon and maskable icon entirely from the committed SVG.
- Maskable artwork remains inside the central safe area.
- Favicon and Apple links use `?v=2`; icons receive revalidation headers. The PWA cache fingerprint includes icon bytes, so an app update refreshes its cached icons.
- Existing selected full logo artwork remains in `public/media/`. Social cards use the compact mark; individual conversion tools keep their own icons.

Light mode declares `color-scheme: only light` to prevent automatic Android page darkening. The selected theme sets both page tokens and the browser toolbar `theme-color`; it takes precedence over the OS color preference. Checkbox colors and text-size adjustment are explicit to reduce platform differences. Physical display calibration can still affect perceived colors.
