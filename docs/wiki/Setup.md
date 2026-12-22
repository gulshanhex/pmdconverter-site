# Open, install or build the website

| Mode | Start here | Offline behavior |
| --- | --- | --- |
| Hosted in a browser | Open the public site | Fresh conversion/export requires an online check |
| Hosted PWA | Use your browser's Install app or Add to Home Screen option, where available | Cached guides/templates can open; export still requires the online check |
| Local bundled workspace | Install the engine and run `pmd-converter web` | Conversion and Studio run offline after setup |

Before switching browser, device, domain or local port, download a Studio project backup.

For the public site, open [PMD Converter](https://pmdconverter.app/) in a modern browser. A PWA installation caches fixed app assets; hosted conversion/export still requires online verification.

For the offline workspace, install the [engine toolbox](https://github.com/gulshanhex/pmdconverter/wiki/Setup), then run `pmdconverter web`. Node serves bundled static files on loopback; no documents are uploaded and no Astro build is required on the installed machine.

For site development:

```sh
git clone https://github.com/gulshanhex/pmdconverter-site.git
cd pmdconverter-site
npm ci
npm run check
npm run dev
```

Use the Node version in `.nvmrc`. `prebuild` syncs assets from the exact pinned engine dependency. `site.config.json` controls the canonical origin; use `SITE_ORIGIN` when changing domains. Back up Studio drafts before moving browser origins.

[Usage](Usage) · [Developer-guide](Developer-guide)

Read [the hosted/self-hosted setup tutorial](https://pmdconverter.app/tutorials/install-self-hosted-tools/). The latest tested build and source ZIP are available from [site releases](https://github.com/gulshanhex/pmdconverter-site/releases). Check the published SHA-256 checksum before using release artifacts.

