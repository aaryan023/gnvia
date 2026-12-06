# gnvia v3.0

Zero-API-key, docs-aware AI onboarding co-pilot for web & SaaS in English, Hindi & Hinglish.

![gnvia demo](./gnvia.gif)

---

## Key Features

- **4s+ Live Chain of Thought (CoT) Reasoning Accordion:** Animated 3-part staggered loader paired with a collapsible monospace reasoning trace (`Parsing intent`, `Scanning page structure`, `Evaluating workflow & memory`, `Insight ready`).
- **Word-by-Word Streaming Responses:** Smooth conversational answer cards with bold action labels, interactive step guidance, and clean copy/feedback controls.
- **Zero-API-Key Browser-Side Privacy:** Runs 100% client-side inside your user's browser with zero mandatory backend calls or exposed keys.
- **`/llms.txt` Documentation Awareness:** Automatically parses `/llms.txt`, Markdown docs, or inline `<script type="text/gnvia-docs">` blocks and fuses them with live DOM controls.
- **Shadow DOM Style Isolation:** Mounted inside an `open` Shadow DOM (`#gnvia-root`) with a non-overlapping push side panel so host CSS and gnvia styles never conflict.
- **English, Hindi & Hinglish Support:** Native trilingual NLU with Indian phonetic/typo normalization (`kese`, `kahan`, `invoic`) and auto-language switching.

---

## Quick Start (1-Line Script Tag for HTML / WordPress / Webflow)

Paste this single line before your closing `</body>` tag and start in 10 seconds:

```html
<script src="https://cdn.jsdelivr.net/gh/aaryan023/gnvia@main/dist/gnvia.js" data-docs-url="/llms.txt"></script>
```

### Without `/llms.txt` (DOM-Only Mode)

```html
<script src="https://cdn.jsdelivr.net/gh/aaryan023/gnvia@main/dist/gnvia.js"></script>
```

### Inline Documentation (No Separate File Needed)

```html
<script type="text/gnvia-docs">
# Product Guide
## Billing & GST Invoices
1. Open **Billing** from the top navigation bar.
2. Click **Create GST Invoice** and export your PDF.
</script>
<script src="https://cdn.jsdelivr.net/gh/aaryan023/gnvia@main/dist/gnvia.js"></script>
```

### Optional Netlify CDN Mirror / Custom Proxy Override

```html
<script
  src="https://genvia-ink.netlify.app/gnvia.js"
  data-gnvia-key="your-site-id"
  data-docs-url="/llms.txt"
  data-api-url="https://your-api.com/api/guide"
></script>
```

---

## React / Next.js / Vue (ESM Usage)

Install locally or import from source/bundle:

```javascript
import { Gnvia, initGnvia, loadDocs, getLearningStats } from 'gnvia';

initGnvia({
  siteKey: 'my-saas-app',
  docsUrl: '/llms.txt',
});

// Load Markdown / llms.txt docs dynamically
loadDocs('# Settings\n## Webhooks\n1. Open Developer Settings.\n2. Generate your webhook secret.');
```

---

## Public JavaScript API (`window.Gnvia`)

```javascript
window.Gnvia.open();
window.Gnvia.close();
window.Gnvia.toggle();

// Scan live visible page controls
const { snapshot, count } = window.Gnvia.scan();

// Trigger a guided response programmatically
window.Gnvia.guide('Features dikhao');

// Load docs at runtime
window.Gnvia.loadDocs('# Help\n## Upgrade\nClick **Pricing** in the navbar.');

// Inspect analytics & self-learning stats
console.log(window.Gnvia.getInsights());
console.log(window.Gnvia.getLearningStats());

// Export / restore self-learned brain JSON
const brainJson = window.Gnvia.exportBrain();
window.Gnvia.importBrain(brainJson);
```

---

## Local Development & Build

```bash
npm install
npm run dev       # Start local Vite dev server on demo.html
npm run build     # Build single-file dist/gnvia.js bundle
node test/verify.js
```
