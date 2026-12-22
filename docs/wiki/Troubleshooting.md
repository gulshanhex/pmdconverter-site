# Troubleshooting the website and Studio

Keep a downloadable editable project backup before attempting recovery. If you report a problem, include the route, browser/version, device, and safe reproduction steps.

- **No export offline on hosted site:** reconnect for verification, or run the installed local workspace. Saving drafts does not require export verification.
- **Word output differs from Microsoft Word:** use locally available fonts, inspect the PDF preview and check page breaks/tables. For exact source layout, export a PDF from Word first. PMD output cannot edit individual Word text blocks.
- **Wrong converter/mixed files:** use the handoff banner. Handoff preserves the actual file temporarily; stale/failed transfers should display a recoverable message. Keep the original file until conversion completes.
- **Storage blocked or full:** download a backup, free space and retry. Private modes may restrict IndexedDB. Do not clear data before backing up unsaved projects.
- **Two tabs edit a draft:** switch to the active tab or create a conflict copy. Cross-tab revision checks avoid silent overwrites.
- **Phone controls:** use Fit page, layer/property panels and numeric fields; unlock a layer before moving it. Hidden layers are omitted from export.
- **Old app/icons:** accept the app update or reload online. The service worker fingerprint changes with bundled asset bytes.

- **File exports but won't open in PageMaker:** try a simple synthetic PMD and record the exact PageMaker error. See the [native verification checklist](PageMaker-verification).
- **Google isn't showing the site:** a live `robots.txt` and sitemap do not prove indexing. Check the intended domain and URL in your Search Console property rather than testing with a spoofed user-agent alone.

[Engine troubleshooting](https://github.com/gulshanhex/pmdconverter/wiki/Troubleshooting) · [Issues](https://github.com/gulshanhex/pmdconverter-site/issues)

- **First-time visitor sees update notice:** install/update controls respond to actual availability; browsers differ in install support. Save the draft before restarting an installed app.
- **Text boxes in a Hindi design:** diagnose font compatibility before converting. See [Kruti Dev, DevLys and Unicode font guide](https://pmdconverter.app/tutorials/kruti-dev-devlys-unicode-mangal-pagemaker-font-fix/).
- **Cannot edit a downloaded PMD in Studio:** the export is flattened. Return to the original editable Studio draft or import its backup.

