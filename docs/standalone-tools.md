# Installed tools

The module repository ships a color terminal dashboard, native PDF/image conversion, templates, batch ZIP, inspection, a setup doctor, the native Python package, and a prebuilt local browser/Studio app.

Use the [current installation tutorial](https://pmdconverter.app/tutorials/install-self-hosted-tools/) and [CLI guide](https://pmdconverter.app/tutorials/pmd-converter-terminal-cli/). For Android, consult the engine repository’s [Termux guide](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md); native dependency compatibility varies by device. The supported local launcher is `pmd-converter web` or `pmd-converter studio`; the older source `web/` entry point remains in the module repo for compatibility.

Installed conversion and Studio export work offline after dependencies/assets are installed. Hosted PWA conversion/export still verifies its online endpoint. Visual Studio editing always requires a browser.

Each site release pins an exact tested engine commit in both `package.json` and `package-lock.json`. Verify it with a clean `npm ci`; do not rely on a moving `#main` declaration with an older lockfile.
