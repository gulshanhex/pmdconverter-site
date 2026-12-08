# Contributing

Thanks for helping improve PMD Converter. The public project is split into two focused repositories:

- **Website / PWA:** [pmdconverter-site](https://github.com/gulshanhex/pmdconverter-site) — Astro routes, responsive UI, installability, offline shell, content, and deployment.
- **Engine / npm package / CLI:** [pmdconverter](https://github.com/gulshanhex/pmdconverter) — browser APIs, PMD/OLE2 writer, geometry, encoders, ZIP helpers, CLI, tests, and releases.

Keep changes focused on one repository and one user-visible problem at a time. When a change crosses the boundary, update the module first, then bump the site dependency or update its GitHub ref.

## Start from a clean checkout

Use the Node version in `.nvmrc`. For website work:

```sh
git clone https://github.com/gulshanhex/pmdconverter-site.git
cd pmdconverter-site
npm ci
npm run check
npm run dev
```

The site consumes the public engine through `pmd-converter` in `package.json`. For engine or CLI work, follow the [module repository contribution guide](https://github.com/gulshanhex/pmdconverter/blob/main/CONTRIBUTING.md).

## Repository map

The Astro site routes, components, layouts, features, and editorial content live under `src/`; PWA and static assets live under `public/`; deployment is described by `wrangler.toml`. The site intentionally does not duplicate the PMD writer or CLI. Those reusable pieces are imported from the `pmd-converter` GitHub dependency.

Keep browser conversion local and preserve the live same-origin verification requirement before conversion. Preserve third-party notices under `public/assets/` and update `THIRD_PARTY.md` when adding assets or dependencies.

## Pull requests

Before opening a site PR, run `npm ci`, `npm run check`, and any relevant responsive/PWA reproduction. Explain the user-visible change, exact reproduction steps, and compatibility impact. Do not commit personal documents, credentials, generated `dist/`, or `node_modules/`. Contributions are made under the MIT License; use the matching repository's issue forms for bugs and feature requests.
