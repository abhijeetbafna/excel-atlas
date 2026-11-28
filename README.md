# Excel Shortcut Keys

An OS-aware, zero-dependency web application for mastering **Excel shortcut keys and formulas** across **Windows**, **macOS**, and **Excel for the Web**.

## Features

- **OS-Aware Shortcuts & Side-by-Side Comparison:** Auto-detects your OS and lets you switch between `Windows`, `macOS`, and `Web`, or view all three side-by-side (`Compare All`), including explicit workarounds for missing Mac `Alt`-ribbon sequences and browser-hijacked keys.
- **Formulas Reference:** Filterable function guide with Excel version badges (`All`, `2019`, `2021`, `365`), `,` vs `;` argument separator toggle, English/German/Spanish/French function name localization, copyable examples, and cross-linked shortcuts.
- **Instant Quick Jump (`Cmd/Ctrl + K`):** Fuzzy-style search across both shortcuts and formulas.
- **Shortcut Muscle-Memory Trainer:** Interactive flashcard mode that captures live keystrokes and tracks your score and streak.
- **Live Mini Formula Sandbox:** Editable `A1:D5` spreadsheet grid with instant formula recalculation (`SUM`, `AVERAGE`, `IF`, `SUMIF`, `COUNTIF`, `XLOOKUP`, `TEXTJOIN`, etc.).
- **My Cheat Sheet & Print Mode:** Pin favorite shortcuts/formulas to `localStorage` and export a clean print/PDF sheet.

## Run Locally

No Node.js or build step required—serve directly with Python or any static file server:

```bash
python3 -m http.server 8766
```

Then open `http://localhost:8766`.

## Project Structure

```text
excel-atlas/
├── index.html          # App entry point
├── styles/main.css     # Theme variables, keycaps, grid, print styles
├── data/
│   ├── shortcuts.js    # Windows / macOS / Web shortcut dataset
│   ├── formulas.js     # Formula syntax, examples, version tags
│   └── locales.js      # EN / DE / ES / FR formula translations
└── js/
    ├── app.js          # State management, routing, event delegation
    ├── search.js       # Weighted client-side search
    ├── trainer.js      # Interactive shortcut trainer
    └── sandbox.js      # Mini spreadsheet grid & formula evaluator
```
