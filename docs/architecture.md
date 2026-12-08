# Architecture

PMD Converter is maintained as two connected public repositories with a clear boundary between the web product and reusable conversion engine.

## Website / PWA repository

This repository contains the Astro static site in `src/pages/`, `src/components/`, `src/layouts/`, and `src/features/`. It provides the browser-local PDF and image workflows, template catalog, FAQ, tutorials, PWA install behavior, offline shell, live same-origin verification, and deployment configuration. PDF.js and PageMaker template assets are served from `public/assets/` on the same origin.

The site imports the public `pmd-converter` package from the engine repository through the GitHub dependency in `package.json`. It does not duplicate the PMD writer, geometry, image encoders, or CLI.

## Engine / npm package / CLI repository

The companion [pmdconverter repository](https://github.com/gulshanhex/pmdconverter) owns the reusable browser APIs, TypeScript declarations, PMD/OLE2 publication assembly, PageMaker geometry, JPEG/TIFF encoders, ZIP helpers, deterministic tests, and the Sharp-powered image CLI. It publishes releases independently from the website.

The site uses the module's public exports for writer, geometry, image-writer, TIFF, JPEG, and ZIP functionality. When a compatible npm release is available, the website dependency can be pinned to that version instead of the GitHub `main` ref.

## Runtime and verification boundary

PDF and image processing stays in the browser. The service worker may keep the shell and documentation available offline, but conversion is blocked until the site verifies the live same-origin `/llm.txt` endpoint. This preserves offline browsing/installability while ensuring conversion runs only when the server is reachable.

## Asset and license boundary

PDF.js, CMaps, fonts, ICC profiles, WASM decoders, and supplied PageMaker templates are shipped assets with their own notices. Preserve the files and notices when changing the asset pipeline. The `.gitattributes` file marks bundled runtime/generated assets so GitHub language statistics represent project source more accurately.
