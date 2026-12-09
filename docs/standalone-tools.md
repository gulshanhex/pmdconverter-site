# Standalone tools

PMD Converter can be used without the hosted website. The public module repository contains the reusable JavaScript engine, terminal UI, standalone HTML/CSS/JS web tool, and Python bridge.

## One-line install

```bash
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

## GitHub install

```bash
git clone https://github.com/gulshanhex/pmdconverter.git
cd pmdconverter
npm install
pmd-converter
```

## Android Termux

```bash
pkg update && pkg install nodejs git python curl
curl -fsSL https://raw.githubusercontent.com/gulshanhex/pmdconverter/main/install.sh | bash
export PATH="$HOME/.local/bin:$PATH"
pmd-converter
```

## Local web tool

```bash
./start-web.sh 8000
```

Open `http://localhost:8000/web/`. The tool is plain HTML, CSS, and JavaScript. It does not require Astro or a hosted server.

## Python bridge

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install ./python
python -m pmd_converter input.png --output output.pmd
```

See the [module repository](https://github.com/gulshanhex/pmdconverter) for the full API and installer documentation.
