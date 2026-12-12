# Search and AI-readable discovery

The current deployment origin is centralized in `site.config.json`. Override it with `SITE_ORIGIN` when moving to a custom domain; canonical URLs, social URLs, sitemap and AI-readable guides all use the same configuration. Drafts remain browser-origin scoped and should be transferred with a project backup.

Every indexable page has a title, description, page-specific meta keywords, canonical, social preview, robots directives, WebPage/WebSite structured data, and appropriate article/FAQ/breadcrumb metadata. The homepage also covers relevant phrases across the tools and learning guides. Tool pages each have one WebApplication node with factual capabilities and a free offer. The keyword map is maintained in src/seo/keywords.ts. No third-party analytics or advertising IDs are copied into the site. There are no invented ratings or ranking claims.

- `/sitemap-index.xml` references `/sitemap.xml`, which lists canonical pages, 22 template detail pages and published guides/tutorials.
- `/robots.txt` uses standard allow/disallow and Sitemap directives. Normal production pages and assets are crawlable; project/verification query URLs are excluded. Preview builds keep their noindex policy.
- `/llms.txt` is the concise Markdown-formatted site index. `/llms.md` and `/llms-full.txt` include detailed factual capabilities, limitations, privacy/offline distinctions, source repositories, tutorials and the template reference.
- Legacy `/llm.txt` remains available so older verification clients continue working.

## Descriptive tool URLs

| Old route | Canonical route |
| --- | --- |
| `/studio/` | `/adobe-pagemaker-7-layout-maker-and-editor-online-in-browser/` |
| `/image-to-pmd/` | `/jpg-png-jpeg-image-to-pagemaker-7-pmd-converter/` |
| `/templates/` and its detail pages | `/pagemaker-7-blank-templates/` and the matching detail slug |
| `/tutorials/cli/` | `/tutorials/pmd-converter-terminal-cli/` |
| `/tutorials/browser-module/` | `/tutorials/javascript-pmd-converter-module/` |

`src/seo/build.mjs` generates canonical static copies and Cloudflare 301 rules. Old files remain in the installed bundle for backward compatibility. Navigation, cards, search, canonical links and sitemaps point to descriptive routes. The homepage covers the PMD toolkit and brand. PDF conversion has its own dedicated canonical URL: /pdf-to-pagemaker-7-pmd-converter/.

Crawler files and structured data improve discovery and clarity. They do not guarantee search positions or inclusion in AI answers. Validate published responses and submit the sitemap index in the relevant webmaster tools after deployment.

## Keyword evidence (9 December 2026)

The supplied Ahrefs screenshots inform wording; they are historical, regional snapshots, not verified current traffic forecasts. Primary clusters are **PDF to PMD converter**, **PDF to PageMaker converter**, **PDF to PageMaker 7.0**, **JPG to PMD**, **convert PNG to PMD**, **JPG to PageMaker**, **Word to PMD converter**, **DOC to PMD**, **DOCX to PMD** and **Word to PageMaker converter online free**. Screenshots include India, United States and Pakistan variants, mostly below 100 searches, with some Indian PDF terms above 100. No precise search volume or rank promises appear in the product.

Use one concise primary title per tool and natural supporting language in descriptions, search keywords, FAQs and tutorials. Do not create duplicate regional doorway pages. DOC/DOCX support and flattened output limitations belong in answer text and structured data. Search/answer/AI discovery (SEO, AEO, AGO and GEO) share the same factual canonical pages, social cards, sitemap and generated `llms` guide.
