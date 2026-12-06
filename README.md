# gnvia v3.0 — Standalone, Text-First AI Co-Pilot

![gnvia demo](./gnvia.gif)

**gnvia** is an ultra-minimalist, Apple-inspired embeddable AI Co-Pilot compiled into **a single self-contained file (`dist/gnvia.js`)**. Add it to any website or SaaS app with one `<script>` tag — no external API keys, no heavy frameworks, and complete Shadow DOM style encapsulation.

---

## ⚡ 1-Minute Quick Start (Zero API Key Required)

Drop one `<script>` tag into any HTML page — **gnvia runs 100% client-side in the browser** with zero API keys or backend required:

```html
<script src="https://genvia-ink.netlify.app/gnvia.js"></script>
```

### Docs-Aware Setup (`llms.txt` / Markdown Knowledge)

Point `data-docs-url` to your `/llms.txt` or Markdown documentation so gnvia fuses your product docs with live page controls:

```html
<script
  src="https://genvia-ink.netlify.app/gnvia.js"
  data-gnvia-key="your-site-id"
  data-docs-url="/llms.txt"
></script>
```

You can also embed inline docs directly in HTML:

```html
<script type="text/gnvia-docs">
# Product Guide
## Billing & Invoices
1. Open **Billing** from the top navigation bar.
2. Click **Download PDF** to export your GST invoice.
</script>
```

### Optional Server / Gemini Proxy Override

If you want to connect a custom domain-locked backend proxy (`api/guide.js`), pass `data-api-url`:

```html
<script
  src="https://genvia-ink.netlify.app/gnvia.js"
  data-gnvia-key="your-site-id"
  data-api-url="https://your-api.com/api/guide"
  data-docs-url="/llms.txt"
></script>
```

---

## 🚀 Key Capabilities (v3.0)

- **Chain of Thought (CoT) Reasoning & Live Streaming UI:** Features a 4s+ animated staggered 3-part Chain of Thought (CoT) monospace reasoning accordion (`Parsing intent`, `Scanning page structure`, `Evaluating workflow & memory`, `Insight ready`) followed by smooth word-by-word streaming inside clean white conversational cards.
- **Trilingual Native NLU (`English` + `Hindi` + `Hinglish`):** Understands English, Hindi (Devanagari), and Hinglish (Romanized Hindi) queries with phonetic/typo normalization (`kese` -> `kaise`, `kahan` -> `kaha`, `invoic` -> `invoice`) and auto-language switching.
- **Zero-API-Key, Privacy-First Architecture:** Runs 100% locally inside the user's browser — no customer DOM data leaves the browser unless you explicitly configure a proxy.
- **Docs-Aware Fusion (`src/docsEngine.js`):** Parses Markdown headings, numbered steps, and `/llms.txt` into cached knowledge chunks with content-hash change detection, fusing documentation steps with live UI controls.
- **Self-Learning Brain (`src/selfLearner.js`):** Discovers domain synonyms from DOM scans, learns from 60-second query reformulations, and reinforces rankings via explicit **Helpful** / **Not clear** feedback stored in `localStorage`.
- **Non-Overlapping Push Side Panel (`src/ui.js`):** Smooth Gemini-style push layout (`Ctrl + Shift + G` / `⌘ + Shift + G`), automatic `fixed`/`sticky` navbar protection (`syncHostFixedElements`), real-time resizable width + mobile bottom sheet, and built-in Web Speech API voice input.
- **Complete CSS Isolation:** Mounted inside an `open` Shadow DOM (`#gnvia-root`) so host styles never clash with gnvia and gnvia never alters host page styling.

---

## 🏗️ Architecture

```
├── dist/
│   └── gnvia.js           # Single self-contained IIFE bundle (JS + CSS + embedded logo)
├── src/
│   ├── gnvia.js           # Entry point, Shadow DOM host mounter & window.Gnvia API
│   ├── index.js           # ESM / npm package entrypoint
│   ├── domScanner.js      # SPA MutationObserver, modal boost & page section scanner
│   ├── localEngine.js     # Zero-API-key trilingual, phonetic, & multi-turn engine
│   ├── docsEngine.js      # Markdown / llms.txt parser & content-hash cache
│   ├── selfLearner.js     # DOM synonym discovery & feedback reinforcement brain
│   ├── ui.js              # Push side panel, CoT accordion, streaming cards & voice input
│   ├── aiClient.js        # Local-first client with optional backend proxy override
│   ├── analytics.js       # Stuck-point query analytics tracker
│   ├── styles.js          # Encapsulated Apple-minimalist light CSS inside Shadow DOM
│   └── icons.js           # Crisp inline UI SVG icons
├── api/
│   └── guide.js           # Optional domain-locked serverless Gemini proxy
├── test/
│   └── verify.js          # Automated v3.0 build, NLU, CoT, Docs & sandbox test suite
├── demo.html              # Interactive demo page
└── package.json           # Build & npm export configuration
```

---

## 🛠️ Build & Test

```bash
# Install dependencies
npm install

# Run local dev server
npm run dev

# Build single-file dist/gnvia.js bundle
npm run build

# Run automated verification test suite
node test/verify.js
```

---

## 💻 Public JavaScript & npm API

Use via `window.Gnvia` in any `<script>` embed or import via ESM (`import { Gnvia, initGnvia, loadDocs, getLearningStats } from 'gnvia'`):

```javascript
// Panel controls
window.Gnvia.open();
window.Gnvia.close();
window.Gnvia.toggle();

// Programmatic query & DOM scan
const { snapshot, count } = window.Gnvia.scan();
window.Gnvia.guide('Features dikhao');

// Load Markdown / llms.txt docs dynamically
window.Gnvia.loadDocs('# Billing\n## GST Invoice\n1. Open Billing.\n2. Click Download PDF.');

// Inspect analytics & self-learning stats
console.log(window.Gnvia.getInsights());
console.log(window.Gnvia.getLearningStats());

// Export / import learned brain JSON
const backup = window.Gnvia.exportBrain();
window.Gnvia.importBrain(backup);
```
