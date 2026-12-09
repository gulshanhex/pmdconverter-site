# Search and AI-readable discovery

The current deployment origin is centralized in `site.config.json`. Override it with `SITE_ORIGIN` when moving to a custom domain; canonical URLs, social URLs, sitemap and AI-readable guides all use the same configuration. Drafts remain browser-origin scoped and should be transferred with a project backup.

Every indexable page has a title, description, canonical, social preview, robots directives, WebPage/WebSite structured data, and its appropriate existing article/FAQ/breadcrumb metadata. Tool pages add factual SoftwareApplication data. There are no invented ratings or ranking claims.

- `/sitemap-index.xml` references `/sitemap.xml`, which lists canonical pages, 22 template detail pages and published guides/tutorials.
- `/robots.txt` uses standard allow/disallow and Sitemap directives. Normal production pages and assets are crawlable; project/verification query URLs are excluded. Preview builds keep their noindex policy.
- `/llms.txt` is the concise Markdown-formatted site index. `/llms.md` and `/llms-full.txt` include detailed factual capabilities, limitations, privacy/offline distinctions, source repositories, tutorials and the template reference.
- Legacy `/llm.txt` remains available so older verification clients continue working.

## Descriptive tool URLs

| Old route | Canonical route |
| --- | --- |
| `/studio/` | `/pmd-design-studio/` |
| `/image-to-pmd/` | `/image-to-pmd-converter/` |
| `/templates/` and its detail pages | `/pagemaker-7-blank-templates/` and the matching detail slug |
| `/tutorials/cli/` | `/tutorials/pmd-converter-terminal-cli/` |
| `/tutorials/browser-module/` | `/tutorials/javascript-pmd-converter-module/` |

`src/seo/build.mjs` generates canonical static copies and Cloudflare 301 rules. Old files remain in the installed bundle for backward compatibility. Navigation, cards, search, canonical links and sitemaps point to descriptive routes. The homepage remains the primary PDF converter and uses a specific PDF-to-PageMaker title and description.

Crawler files and structured data improve discovery and clarity. They do not guarantee search positions or inclusion in AI answers. Validate published responses and submit the sitemap index in the relevant webmaster tools after deployment.
