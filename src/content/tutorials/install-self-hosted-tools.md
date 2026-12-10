---
title: "Install PMD Converter with Clear Setup Feedback"
description: "Install the terminal toolbox, packaged offline web app, Design Studio and native Python package with visible progress and verification."
slug: "install-self-hosted-tools"
draft: false
published: 2026-12-09
updated: 2026-12-09
---

Internet is needed for the first download and dependency installation. The installed CLI, reusable module, browser converters and local Design Studio then work offline. The hosted PWA has its own online verification policy.

## macOS and Linux

Install Node.js 24.22.3 or newer, npm and Git, then:

```sh
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter doctor
pmd-converter
```

The installer shows four numbered steps, dependency logs, the detected version and **INSTALLATION COMPLETE**. It prints the exact command path and checks whether its folder is on PATH. If a step fails, fix that error and rerun; no false success message is shown.

![Real installation progress and verification](/media/docs/cli-setup.png)

## A Git checkout or Windows

```sh
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
node scripts/setup.mjs
npm run cli
```

Setup reports elapsed time and a heartbeat during slow commands. `npm run cli` works immediately inside the checkout. To add a global `pmd-converter` command, use `npm install --global . --foreground-scripts`.

Windows PowerShell can use the repository’s `install.ps1`; a local checkout also includes `install.cmd`. Read the launcher/PATH message printed at the end rather than assuming the command is globally available.

## Open the offline browser workspace

```sh
pmd-converter web --port 4177
pmd-converter studio --port 4178
```

Open the printed loopback URL. Keep the terminal running. Studio is a browser editor; its installed runtime does not need internet. Drafts belong to that browser, host and port. Use project backups to move drafts.

## Python and Android

The native Python package uses Pillow/PDFium without Node or a JavaScript subprocess:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter input.png --output output.pmd
```

For Android/Termux, install the available Node.js, Git and curl packages, run the shell installer, and check `pmd-converter doctor`. Native decoder availability depends on the device/build environment. See the engine repository’s [Termux guide](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md). The local browser launcher supports `--no-open` for opening its printed URL manually.

See the [CLI tutorial](/tutorials/pmd-converter-terminal-cli/) and [Studio tutorial](/tutorials/design-studio/) for the complete workflow.

Both `pmdconverter` and `pmd-converter` open the same installed toolbox. The local browser frontend is shipped as static HTML, CSS and JavaScript; Node only serves those files on loopback.
