# Scheduled articles and tutorials

This Astro site builds static files; a date in frontmatter does not by itself change the live website.

- Add a Markdown entry under `src/content/blog/` or `src/content/tutorials/`. Set `draft: false` and `pubDate: YYYY-MM-DD` (date-only values are midnight UTC). Existing entries that use `published` remain valid. Do not set conflicting dates.
- `publishedEntries()` is the single publication gate for static article routes, article lists, related/pager links, language hubs, social cards, search, sitemap, RSS and the human/AI site guide. Drafts and dates after the build's clock are excluded.
- The new FAQ format is `faqs:` with `q`, `a`, and an optional internal `link: { href, label }`. Existing `faq:` entries still work. Use one spelling per entry. FAQ questions and answers are rendered on the article and included in the single FAQPage JSON-LD block.
- GitHub Actions `Scheduled content publish` requests a Cloudflare build every Tuesday and Friday at 03:30 UTC (09:00 IST). The configured `CF_DEPLOY_HOOK_URL` repository secret must target the production branch. The workflow also has a manual **Run workflow** option. Never commit or print the hook URL.
- Allow for GitHub scheduling/Cloudflare build delays. A date makes an article eligible, not an exact-second live publication. A manual or ordinary deployment on that date can publish the article earlier than the scheduled rebuild.
- Run `npm run check` and then `node scripts/verify-scheduled-content.mjs` to check the actual static output. The smoke test checks eligible and future-dated articles against HTML, social cards, sitemap, RSS, search, related links and the site guide.
- RSS is available at `/rss.xml` and uses the same scheduling gate.
