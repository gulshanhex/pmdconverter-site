# IndexNow for PMD Converter

This is the configuration for **pmdconverter.app only**. Never reuse its proof key
on another host, including LaTeXPreview. [IndexNow protocol](https://www.indexnow.org/documentation)
and [FAQ](https://www.indexnow.org/faq) define the verification and submission requirements.

## Configure once

1. Generate a random key following the protocol (8–128 ASCII letters, digits or
   hyphens). Save it securely; do not commit or print it.
2. In the **pmdconverter-site GitHub repository** settings, add an Actions
   repository secret named `INDEXNOW_KEY_PMD`.
3. In the Cloudflare production Worker's **Builds** variables/secrets, add the
   same value with the same name, `INDEXNOW_KEY_PMD`. This must be available
   to the **build command** `npm run build`, not merely at Worker runtime.
4. Trigger a new successful production build. The npm postbuild hook writes
   `dist/<key>.txt` with only the key as UTF-8 text. The file is intentionally
   public for host verification, but the key is never hardcoded or printed in
   logs. Without a key, ordinary development/CI builds still succeed and omit
   the file. Preview environments should omit the production credential.
5. Verify the production HTTPS URL `https://pmdconverter.app/<key>.txt`
   returns HTTP 200 and that the body contains only the same key before any
   submission; the script checks this automatically. Do not share the key
   file's URL in logs or commit it.

## Validate and notify

Run locally with Node (no dependency install is required for this script):

```sh
npm run indexnow -- --dry-run
npm run indexnow -- --dry-run --expect-revision=<full-deployed-git-sha>
```

Dry-run collects the production sitemap index recursively, selects unique
HTTPS same-host URLs, checks each raw HTML canonical and noindex directives, and
prints eligible URLs. It never posts notifications. If a key is configured,
it also validates the live proof; if it is missing, it says so.

In GitHub Actions, open **IndexNow (PMD)** → **Run workflow** on main, retain
the default dry run, optionally specify the full deployed commit SHA shown
by `https://pmdconverter.app/version.json`, and review the count. For an
explicit initial submission or after a significant successful deployment,
run once more with dry run unchecked and preferably the exact production SHA.
The equivalent CLI command, with the secret already exported securely, is:

```sh
npm run indexnow -- --expect-revision=<full-deployed-git-sha>
```

Submission is deliberately manual; repository pushes and scheduled rebuilds do
not repeatedly send all URLs. A future deploy-success automation may invoke
the command after independently confirming the new live revision and selecting
changed URLs. Do not add an unconditional full-sitemap notification per push.

The script verifies the matching proof before POST, sends at most 10,000 URLs
per POST to the global IndexNow endpoint, and reports HTTP 200/202 acceptance
(including pending validation), or exits nonzero on failures. No automatic
retries are made on HTTP 429 or uncertain outcomes. The proof only confirms
host control; receipt is not an indexing guarantee. IndexNow supplements the
existing sitemap and does not replace Google Search Console.
