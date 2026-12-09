# PMD Converter Site

Astro/PWA website for [PMD Converter](https://pmdconverter.app). The reusable conversion engine, npm package, and CLI live in the separate [pmdconverter](https://github.com/gulshanhex/pmdconverter) repository.

## Local development

```bash
npm ci
npm run dev
```

Run the full validation before deployment:

```bash
npm run check
```

## Module connection

The site consumes the public module through the GitHub dependency in `package.json`:

```json
"pmd-converter": "github:gulshanhex/pmdconverter#main"
```

After the module is published to npm, pin a released version instead:

```bash
npm install pmd-converter@1.0.0
```

The site serves the module's browser assets from `public/assets/pdfjs/` and `public/assets/templates/`. The converter UI remains in this repository; PMD writing, geometry, encoders, and the public API remain in the module repository.

## Installable app behavior

Production builds include Android/tablet install guidance, iPhone/iPad Add to Home Screen guidance, Windows/Chrome/Edge install controls, supported macOS Safari Add to Dock guidance, update controls, maskable and tool shortcut icons, and an explicit offline fallback. The service worker caches only fixed application assets; user PDFs, images, passwords, and generated PMD files are never cached. Conversion still requires a live same-origin `/llm.txt` verification immediately before processing.

## Deployment

```bash
npm run build
npx wrangler deploy
```

The checked-in `wrangler.toml` deploys the static `dist/` directory. The PWA shell can be browsed offline, but PDF/image processing requires live same-origin verification before conversion.

## Related repositories

- Engine, npm package, and CLI: https://github.com/gulshanhex/pmdconverter
- Live site: https://pmdconverter.app
