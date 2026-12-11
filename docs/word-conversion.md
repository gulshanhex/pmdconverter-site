# Local Word to PMD conversion

The [Word tool](https://pmdconverter-site.joanyadams3.workers.dev/word-doc-and-docx-to-pagemaker-7-pmd-converter/) accepts unlocked DOCX and Word 97–2003 DOC files. The installed `pmdconverter web` app includes the same renderer, fonts and worker assets and bypasses the hosted connectivity check. Documents are never uploaded.

## Pipeline and compatibility

Legacy DOC is converted in a module Worker using MIT-licensed `@quirekit/lit-doc`. A 30-second limit terminates unsupported or unusually expensive parsing. DOCX is rendered by Apache-2.0 `docx-preview`, browser text shaping and local/embedded fonts. Noto Sans Devanagari is bundled for Hindi fallback. HTML pages are captured with `html-to-image` into a local PDF created by `pdf-lib`. That PDF enters the existing PDF.js preview, page selection, geometry, PMD and ZIP pipeline.

Each final PMD page contains one rendered image. Source text, table cells and images are not independent editable PageMaker elements. Explicit and saved Word page breaks are honored. Natural overflow is split into additional pages, avoiding paragraph/table-row breaks where practical; a block taller than a page can cross a boundary. Headers, complex fields, floating layouts and font substitutions can differ from Microsoft Word. Review every preview page. Save a PDF in Word when exact Word pagination is required.

The reader reports legacy approximations visibly. If a DOC can only recover plain text, conversion is rejected with save-as-DOCX/PDF guidance, preserving tables/images rather than silently discarding them. Encrypted DOC/DOCX, Word 6/95 and macros are outside this release.

## Resource boundaries

- 20 MB per Word input; 30 files / 80 MB per batch.
- DOCX preflight checks ZIP central-directory sizes, rejects ZIP64/split archives and caps 4,000 entries / 80 MB expanded data.
- Streaming decompression checks actual output bytes too, including archives with forged declared lengths.
- Up to 100 rendered pages per document, standard-size pages with bounded dimensions, and 12 million pixels per capture. Temporary canvases and document hosts are released.
- External package relationships are removed before rendering; HTML altChunks are disabled. Embedded media/fonts remain local.

Split large batches on phones. Browser/system memory can impose a lower practical limit. A failed Word load preserves the previous preview and results.

## File handoff

All PDF/image/Word pickers accept browse, drop and paste. The shared IndexedDB queue stores structured-cloned File objects on the same origin. Pure cross-tool selections navigate only after storage succeeds. Mixed selections load the current format and display links for all other recognized groups. Unsupported files are reported. Queues expire after two minutes and are consumed once. Expired or blocked storage produces explicit recovery guidance; a failed save keeps the current page open.

## Validation

Run `npm run build`, `node --test test/word-handoff.test.js` and `python test/browser/word-smoke.py` with Playwright installed. The suite covers:

- Generated two-page DOCX with Hindi, table and images, actual PMD signature and ZIP downloads.
- A real Word-authored DOC fixture and visible approximation warning.
- Five-page natural overflow and explicit rejection of a DOC requiring text-only recovery.
- Corrupt and oversized inputs; mixed files; all six browse/drop/paste handoffs; blocked and expired storage.
- No browser page errors or external document requests.

Set `PMD_TEST_BASE=http://127.0.0.1:PORT PMD_TEST_OFFLINE=1` to run the same flows against an installed app while `navigator.onLine` is false. The local HTTP server remains reachable, as it does without a WAN connection.

Dependency licenses and notices are retained in `public/assets/word/` and summarized in [THIRD_PARTY.md](../THIRD_PARTY.md).

![Actual browser preview of the synthetic acceptance document](../public/media/docs/word-preview.png)
