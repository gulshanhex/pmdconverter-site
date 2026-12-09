# Deployment

## Cloudflare static deployment

This project is an Astro **static** site. Build it first, then deploy the generated `dist/` directory through the checked-in `wrangler.toml`:

```bash
npm ci
npm run check
npx wrangler deploy
```

Do not run `astro add cloudflare` for this project. That changes the static build into a Cloudflare adapter build and can make the prerender worker look for the native `sharp` module.

The Wrangler configuration uses the static `dist/` asset directory and `404-page` fallback. Keep the production domain assignment in the Cloudflare dashboard and do not attach the same domain to two different Cloudflare projects.

## PWA connectivity behavior

The production build generates a content-versioned service worker. It explicitly precaches the app shell, converter routes, PDF.js runtime, bundled PageMaker templates, install icons, and template downloads. Uploaded PDFs, images, passwords, and generated PMD files are never added to the cache.

The PWA shell and documentation remain browseable offline. PDF/image conversion still performs a live same-origin verification request to `/llm.txt` immediately before conversion; if that check fails, the UI shows a reconnect message and does not process or export the file.

Android/tablet Chrome uses the install prompt or Add to Home screen. Windows and desktop Chrome/Edge use the browser install control. iPhone/iPad Safari uses Share → Add to Home Screen, and supported macOS Safari uses File → Add to Dock. The manifest, maskable icon, Apple touch icon, favicon, tool shortcut icons, and Windows browser configuration are all checked into the site repository.

For a local PWA smoke check, run the production build and preview server, then use `test/browser/pwa-smoke.py` with Playwright/Chromium when available. The Node PWA tests run automatically through `npm run check`.
