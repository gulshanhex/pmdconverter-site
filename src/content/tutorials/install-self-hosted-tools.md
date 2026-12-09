---
title: "Install PMD Converter from GitHub, curl, or Termux"
description: "Run the PMD Converter terminal UI, standalone web tool, Python bridge, and Android Termux workflow without depending on the hosted website."
slug: "install-self-hosted-tools"
draft: false
published: 2026-12-09
---

The PMD Converter tools are open source. You can install them from GitHub or curl and run them on your computer or Android phone. Internet is needed for the first dependency install; conversion runs locally after installation.

## Install with curl

On Linux, macOS, or Termux after installing Node.js, Git, Python, and curl:

```bash
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

The command without arguments opens the guided terminal UI. It asks for an image path, output path, DPI, and JPEG quality.

## Install with GitHub

```bash
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm install
pmd-converter
```

The direct command remains available:

```bash
pmd-converter input.png --output output.pmd --dpi 150 --quality 92
```

## Run the standalone web tool

This tool is plain HTML, CSS, and JavaScript. It does not require Astro.

```bash
cd pmdconverter
./start-web.sh 8000
```

Open `http://localhost:8000/web/`. PDF pages and images are converted in the browser. Files are not uploaded by the standalone tool.

## Use Android with Termux

```bash
pkg update && pkg install nodejs git python curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
termux-setup-storage
pmd-converter /sdcard/Download/input.png --output /sdcard/Download/output.pmd
```

To use the phone browser, run `~/.local/share/pmd-converter/start-web.sh 8765` and open `http://127.0.0.1:8765/web/`.

## Use Python

```bash
cd pmdconverter
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter input.png --output output.pmd
```

The Python bridge calls the installed `pmd-converter` executable, so Node.js is installed once and Python scripts can use the same tested writer.

## Copy commands

Every command block on this site has a Copy button. The module repository also contains [complete installation instructions](https://github.com/gulshanhex/pmdconverter#readme), [Termux notes](https://github.com/gulshanhex/pmdconverter/blob/main/docs/termux.md), and the [Python bridge guide](https://github.com/gulshanhex/pmdconverter/blob/main/python/README.md).
