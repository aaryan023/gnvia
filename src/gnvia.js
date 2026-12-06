/**
 * gnvia v3.0 — Text-First, Docs-Aware, Trilingual & Self-Learning Embeddable Co-Pilot
 * Runs 100% standalone in-browser with zero API keys or backend required:
 * <script src="./dist/gnvia.js"></script>
 */

import { gnviaStyles } from './styles.js';
import { DomScanner } from './domScanner.js';
import { DocsEngine } from './docsEngine.js';
import { SelfLearner } from './selfLearner.js';
import { AiClient } from './aiClient.js';
import { GnviaUI } from './ui.js';
import { InsightsTracker } from './analytics.js';

class GnviaCoPilot {
  constructor() {
    this.isInitialized = false;
    this.config = this.readScriptConfig();
    this.shadowRoot = null;
    this.scanner = null;
    this.docsEngine = null;
    this.selfLearner = null;
    this.aiClient = null;
    this.tracker = null;
    this.ui = null;
  }

  /**
   * Reads configuration attributes from the embedding <script> tag
   */
  readScriptConfig() {
    if (typeof document === 'undefined') {
      return { apiUrl: '', siteKey: 'default-site', devKey: '', webhookUrl: '', docsUrl: '', autoOpen: false };
    }

    let script = document.currentScript;

    if (!script) {
      const scripts = document.querySelectorAll(
        'script[src*="gnvia"], script[data-gnvia-key], script[data-api-url], script[data-docs-url]'
      );
      script = scripts[scripts.length - 1] || null;
    }

    const apiUrl = script?.getAttribute('data-api-url') || '';
    const siteKey = script?.getAttribute('data-gnvia-key') || 'default-site';
    const devKey = script?.getAttribute('data-dev-key') || '';
    const webhookUrl = script?.getAttribute('data-webhook-url') || '';
    const docsUrl = script?.getAttribute('data-docs-url') || '';
    const autoOpen = script?.getAttribute('data-auto-open') === 'true';

    return { apiUrl, siteKey, devKey, webhookUrl, docsUrl, autoOpen };
  }

  /**
   * Initializes the Shadow DOM, CSS, DocsEngine, SelfLearner, SPA Observer, Analytics, and UI
   */
  init(options = {}) {
    this.config = { ...this.config, ...options };
    if (this.isInitialized || typeof window === 'undefined' || !document.body) {
      if (this.isInitialized && options.docs && this.docsEngine) {
        this.docsEngine.loadDocs(options.docs, options.docsSource || 'Inline Docs');
      }
      if (this.isInitialized && options.docsUrl && this.docsEngine) {
        this.docsEngine.autoLoadFromDocument(options.docsUrl);
      }
      return this;
    }
    this.isInitialized = true;

    // 1. Create Root Host in Document
    const hostEl = document.createElement('div');
    hostEl.id = 'gnvia-root';
    hostEl.setAttribute('data-gnvia-internal', 'true');
    document.body.appendChild(hostEl);

    // 2. Attach Shadow DOM (Open Mode) for complete CSS encapsulation
    this.shadowRoot = hostEl.attachShadow({ mode: 'open' });

    // 3. Inject Encapsulated Stylesheet
    const styleEl = document.createElement('style');
    styleEl.textContent = gnviaStyles;
    this.shadowRoot.appendChild(styleEl);

    // 4. Instantiate Core Subsystems
    this.scanner = new DomScanner();
    this.docsEngine = new DocsEngine({ siteKey: this.config.siteKey });
    this.selfLearner = new SelfLearner({ siteKey: this.config.siteKey });
    this.aiClient = new AiClient({
      apiUrl: this.config.apiUrl,
      siteKey: this.config.siteKey,
      devKey: this.config.devKey,
      docsEngine: this.docsEngine,
      selfLearner: this.selfLearner,
    });
    this.tracker = new InsightsTracker({
      siteKey: this.config.siteKey,
      webhookUrl: this.config.webhookUrl,
    });

    this.ui = new GnviaUI({
      shadowRoot: this.shadowRoot,
      scanner: this.scanner,
      aiClient: this.aiClient,
      tracker: this.tracker,
      selfLearner: this.selfLearner,
    });

    // 5. Initial scan of visible elements, auto-learning & dynamic welcome chips
    const initialScan = this.scanner.scanDOM();
    this.selfLearner.learnFromDom(initialScan.snapshot);
    this.ui.renderWelcome(initialScan.snapshot);
    this.ui.updateElementBadge(initialScan);

    // 6. Auto-load inline <script type="text/gnvia-docs"> and optional data-docs-url
    if (options.docs) {
      this.docsEngine.loadDocs(options.docs, options.docsSource || 'Inline Docs');
    }
    this.docsEngine.autoLoadFromDocument(this.config.docsUrl);

    // 7. Start debounced SPA MutationObserver + route watcher
    this.scanner.startObserving((scanResult) => {
      this.selfLearner?.learnFromDom(scanResult.snapshot);
      this.ui?.updateElementBadge(scanResult);
    });

    // 8. Optional auto-open
    if (this.config.autoOpen) {
      setTimeout(() => this.ui.open(), 500);
    }

    return this;
  }

  // Public Programmatic API
  open() { this.ui?.open(); }
  close() { this.ui?.close(); }
  toggle() { this.ui?.toggle(); }
  scan() { return this.scanner?.scanDOM(); }
  guide(prompt) {
    if (this.ui) {
      this.ui.open();
      this.ui.inputEl.value = prompt;
      this.ui.handleUserSubmit();
    }
  }
  loadDocs(markdownOrText, sourceLabel = 'App Docs') {
    if (!this.docsEngine) {
      this.docsEngine = new DocsEngine({ siteKey: this.config.siteKey });
    }
    return this.docsEngine.loadDocs(markdownOrText, sourceLabel);
  }
  getInsights() {
    return this.tracker ? this.tracker.getInsights() : {
      totalQueries: 0,
      matchRate: 0,
      topQueries: [],
      stuckQueries: [],
      recentEvents: [],
    };
  }
  getLearningStats() {
    return this.selfLearner ? this.selfLearner.getLearningStats() : {
      learnedSynonymsCount: 0,
      autoCorrectedQueries: 0,
      helpfulCount: 0,
      notClearCount: 0,
      totalAffinities: 0,
      topWorkflows: [],
      matchAccuracyImprovement: 0,
    };
  }
  exportBrain() {
    return this.selfLearner ? this.selfLearner.exportBrain() : '{}';
  }
  importBrain(json) {
    return this.selfLearner ? this.selfLearner.importBrain(json) : false;
  }
}

// Global Singleton Instance
const gnviaInstance = new GnviaCoPilot();

// Auto-initialize when DOM is ready
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => gnviaInstance.init());
  } else {
    gnviaInstance.init();
  }
}

// Expose public API on window
if (typeof window !== 'undefined') {
  window.Gnvia = {
    open: () => gnviaInstance.open(),
    close: () => gnviaInstance.close(),
    toggle: () => gnviaInstance.toggle(),
    scan: () => gnviaInstance.scan(),
    guide: (prompt) => gnviaInstance.guide(prompt),
    loadDocs: (markdownOrText, sourceLabel) => gnviaInstance.loadDocs(markdownOrText, sourceLabel),
    getInsights: () => gnviaInstance.getInsights(),
    getLearningStats: () => gnviaInstance.getLearningStats(),
    exportBrain: () => gnviaInstance.exportBrain(),
    importBrain: (json) => gnviaInstance.importBrain(json),
    init: (options) => gnviaInstance.init(options),
    instance: gnviaInstance,
  };
}

export default gnviaInstance;
