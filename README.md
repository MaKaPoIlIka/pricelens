# PriceLens

**Compare supplier price lists without uploading them to a server.**

[Open the live demo](https://pricelens-supplier-compare-dec09.frozendisco16.chatgpt.site/) · [Описание на русском](README.ru.md)

![PriceLens comparison report](docs/preview.jpg)

A small browser application for reviewing a new supplier CSV before updating a product catalog. Matches exact SKUs, flags price increases and decreases, and separates rows that cannot safely be compared.

## Try it

Open the demo and select **View ready example**. The included products are fictional; no registration or files are required.

For your own data, select the old and new CSV/TSV files, map their columns, confirm that their price basis is comparable, and run the comparison. Download the comparison and issue reports separately.

Replace both demo files before comparing your own data. Mixed real/demo inputs are blocked. Recalculating the sample keeps its fictional-data label; demo download filenames start with `pricelens-demo-`.

## What it handles

- CSV/TSV with quoted delimiters, multiline fields, UTF-8 BOM and Windows-1251 input.
- Leading zeroes in identifiers and exact decimal price differences using scaled integers.
- Added, missing, renamed and unchanged products.
- Duplicate SKUs, invalid prices and missing metadata, with source row numbers.
- Currency, unit and packaging changes that make prices incomparable.
- Russian/English interface and CSV exports with formula-like text escaped.

Files are processed in the browser. The application has no analytics, accounts, external dependencies or upload endpoint.

## Run locally

Requires Python 3 for the static server; no Python packages are needed.

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8000>. On Windows, `py` can replace `python`.

## Tests

Requires Node.js 22 or later. No dependency installation is needed.

```sh
node scripts/verify.cjs
```

This command checks application syntax and runs the same suites as GitHub Actions, with no package installation. Tests cover parsing, decimal arithmetic, duplicate and malformed rows, metadata mismatches, export safety and a 25,000-row comparison. Seeded batches check 2,048 generated price pairs against integer-cent expectations, with reordered inputs. Core logic also runs in a realm without browser or Node imports, and frozen inputs detect accidental mutation.

The lightweight controller fixture checks one-click demos in both languages, upload transitions, mixed-input rejection, download labels and optional scrolling/focus failures. It does not replace a real-browser layout/accessibility check. To smoke-test locally: open the demo, recalculate it, select only one real CSV and confirm comparison is blocked, then select both real files and verify comparison and export.

The verification approach follows [Lauren Tan's talk](https://www.youtube.com/watch?v=O_zcc6Xl12g&t=550s): turn corrections into executable checks (09:10), inspect evidence (09:40), and use property-based checks where useful (11:35). These checks establish software behavior; customer demand still needs separate validation.

## Design and limits

`dist/core.js` contains parsing, validation, comparison and export logic and is usable in both Node and a browser. `dist/app.js` handles file input, column mapping, translation and rendering. `dist/index.html` and `dist/style.css` form the static interface.

This is a portfolio prototype built with AI assistance, not a claim of paid client work. It compares files from one supplier using stable, case-sensitive SKUs. It does not infer equivalent products, convert currencies or units, or read XLSX/PDF/scans. Limits: 25,000 data rows and 8 MiB per file. Closing the page loses the session. Review excluded rows before using the report for a catalog update.
