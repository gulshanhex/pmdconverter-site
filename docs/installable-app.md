# Installable PMD Converter

- Android Chrome: choose **Install app** or use the browser menu → **Add to Home screen**.
- iPhone/iPad Safari: **Share → Add to Home Screen**. Enable **Open as Web App** if offered.
- Desktop Chrome/Edge: use the browser install icon or the menu. On supported Macs Safari offers **File → Add to Dock**.

This is the same converter in an installed browser window, not an App Store/Play Store app. The site's HTTPS address needs to be reachable for first install and updates. Wait for “Ready offline” before disconnecting. The PDF and image tools, required PDF.js files and all bundled templates are cached. Editorial pages that need internet fall back to a page with offline tool links. The service worker caches only the app's explicit build output, not users' PDFs, images, passwords or converted files.

To update, download any results you want to keep, then choose **Restart to update**. The app does not automatically reload an active conversion. Browser storage can be cleared, in which case go online and open the app again.

## Verify changes

Run `npm ci`, `npm test`, `npm run build` and `npm run preview -- --port 4321`. The build generates `dist/sw.js` and a content-based cache version. `astro dev` intentionally does not register a worker. With Playwright Python and Chromium installed, run `python test/browser/pwa-smoke.py`. The generated PMD signature check verifies the download is a Compound File, not that Adobe PageMaker can open it. For that, open an image-based and a blank output in PageMaker 7 on Windows. Test real-device installation separately.
