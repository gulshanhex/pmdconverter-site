# Deployment

## Cloudflare Workers static assets

This project is an Astro **static** site. Build it first, then deploy the generated `dist/` directory through the checked-in `wrangler.toml`:

```bash
npm ci
npm run build
npx wrangler deploy
```

Do not run `astro add cloudflare` for this project. That changes the static build into a Cloudflare adapter build and can make the prerender worker look for the native `sharp` module, producing `Module not found: file:///bundle/chunks/sharp`.

## PWA connectivity behavior

The PWA service worker caches the app shell so visitors can open and browse the site offline. PDF/image loading and PMD export intentionally require a live same-origin verification request to `/llm.txt`; this confirms that the hosted site is reachable without uploading document contents. If verification fails, the app shows a reconnect message and does not process or export the file.

The same manifest and responsive icon family works with Android/tablets, Windows installed apps, and macOS/iOS home-screen installation. Platform-specific tile/touch behavior is supplied through the PNG sizes, `browserconfig.xml`, and Apple touch icon route.
