/**
 * Automated Verification Test Suite for gnvia v3.0
 * (Text-First, Docs-Aware, Trilingual & Self-Learning Co-Pilot)
 */

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';
import { LocalEngine } from '../src/localEngine.js';
import { DocsEngine } from '../src/docsEngine.js';
import { SelfLearner } from '../src/selfLearner.js';
import { AiClient } from '../src/aiClient.js';
import { InsightsTracker } from '../src/analytics.js';
import { handleGuideRequest } from '../api/guide.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function createMockStorage() {
  const store = new Map();
  return {
    store,
    api: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    },
  };
}

async function runTests() {
  console.log('--- Starting gnvia v3.0 Verification Suite ---');

  // Install shared mock localStorage for Node module unit tests
  const unitStorage = createMockStorage();
  globalThis.localStorage = unitStorage.api;

  // Test 1: Single bundle dist/gnvia.js, unmodified logo, zero spotlight & zero green policy
  const distDir = path.join(rootDir, 'dist');
  const distFiles = fs.readdirSync(distDir);
  if (distFiles.length !== 1 || distFiles[0] !== 'gnvia.js') {
    throw new Error(`Expected exactly one file "gnvia.js" in dist/, got: ${distFiles.join(', ')}`);
  }

  if (fs.existsSync(path.join(rootDir, 'src/spotlight.js'))) {
    throw new Error('src/spotlight.js must be removed for v3.0 text-first architecture');
  }

  const logoBase64 = fs.readFileSync(path.join(rootDir, 'src/assets/gnvia-logo.png')).toString('base64');
  const bundleContent = fs.readFileSync(path.join(distDir, 'gnvia.js'), 'utf-8');
  if (
    !bundleContent.includes('attachShadow') ||
    !bundleContent.includes(`data:image/png;base64,${logoBase64}`) ||
    !bundleContent.includes('getInsights') ||
    !bundleContent.includes('getLearningStats') ||
    !bundleContent.includes('loadDocs') ||
    !bundleContent.includes('SpeechRecognition') ||
    !bundleContent.includes('cotFlowPill1') ||
    !bundleContent.includes('cotFlowPill2') ||
    !bundleContent.includes('cotFlowDot') ||
    !bundleContent.includes('cotFlowRipple') ||
    !bundleContent.includes('cot-svg preset-flow') ||
    !bundleContent.includes('gnv-response-card') ||
    !bundleContent.includes('gnv-stream-cursor') ||
    !bundleContent.includes('gnv-post-footer') ||
    !bundleContent.includes('gnv-stop-mode') ||
    !bundleContent.includes('__GNVIA_TEST_FAST_MODE__')
  ) {
    throw new Error('Bundle missing Shadow DOM, unmodified logo, 4-stage CoT SVG, streaming response card, Stop button, or v3.0 APIs');
  }

  const forbiddenSpotlightPatterns = [
    'gnv-spotlight-container',
    'gnv-spotlight-ring',
    'gnv-floating-pill',
    'SpotlightEngine',
    'Guided Tour Shuru Karein',
    'Start Guided Tour',
  ];
  for (const pat of forbiddenSpotlightPatterns) {
    if (bundleContent.includes(pat)) {
      throw new Error(`Compiled dist/gnvia.js still contains spotlight artifact: ${pat}`);
    }
  }

  const stylesContent = fs
    .readFileSync(path.join(rootDir, 'src/styles.js'), 'utf-8')
    .replace(/\/\*[\s\S]*?\*\//g, '');
  if (/green|emerald|#0[0-9a-f][89a-f]|#10b981|#22c55e|#16a34a/i.test(stylesContent)) {
    throw new Error('Stylesheet violates strict no-green color policy');
  }
  console.log(`✓ [Test 1 Passed] dist/gnvia.js (${bundleContent.length} bytes) verified: unmodified logo, CoT animated SVG, zero spotlight overlays, strict palette.`);

  // Test 2: package.json, src/index.js & demo.html checks
  const pkgJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
  const indexSrc = fs.readFileSync(path.join(rootDir, 'src/index.js'), 'utf-8');
  if (
    pkgJson.main !== './dist/gnvia.js' ||
    pkgJson.module !== './src/index.js' ||
    !pkgJson.exports?.['.'] ||
    !indexSrc.includes('export function initGnvia') ||
    !indexSrc.includes('export function loadDocs') ||
    !indexSrc.includes('export function getLearningStats')
  ) {
    throw new Error('npm package metadata or src/index.js exports incomplete');
  }

  const demoHtml = fs.readFileSync(path.join(rootDir, 'demo.html'), 'utf-8');
  if (!demoHtml.includes('id="view-home"') || !demoHtml.includes('id="view-pricing"') || !demoHtml.includes('<script src="./dist/gnvia.js"></script>')) {
    throw new Error('demo.html failed standalone embed integrity check');
  }
  console.log('✓ [Test 2 Passed] package.json npm exports, src/index.js, & demo.html embed verified.');

  // Test 3: Detailed Spatial Text-Based Guides & Deep Trilingual + Phonetic Normalization
  const saasSnapshot = [
    { gnviaId: 'gnv-1', label: 'Dashboard', nearbyHeading: 'Navigation', region: 'navbar', isFormField: false, formId: null, inputType: 'link', tag: 'A', inActiveModal: false },
    { gnviaId: 'gnv-2', label: 'Create GST Invoice', nearbyHeading: 'Billing & GST', region: 'main', spatialHint: 'Billing section', isFormField: false, formId: null, inputType: 'button', tag: 'BUTTON', inActiveModal: false },
    { gnviaId: 'gnv-3', label: 'Download PDF Report', nearbyHeading: 'Reports & Ledger', region: 'main', spatialHint: 'Reports section', isFormField: false, formId: null, inputType: 'button', tag: 'BUTTON', inActiveModal: false },
    { gnviaId: 'gnv-4', label: 'Add Staff Member', nearbyHeading: 'Team & Permissions', region: 'main', spatialHint: 'Team section', isFormField: false, formId: null, inputType: 'button', tag: 'BUTTON', inActiveModal: false },
    { gnviaId: 'gnv-5', label: 'Stock & Inventory', nearbyHeading: 'Warehouse', region: 'navbar', spatialHint: 'Sidebar navigation', isFormField: false, formId: null, inputType: 'link', tag: 'A', inActiveModal: false },
    { gnviaId: 'gnv-6', label: 'Pending UPI Payments', nearbyHeading: 'Payments & Dues', region: 'main', spatialHint: 'Payments card', isFormField: false, formId: null, inputType: 'button', tag: 'BUTTON', inActiveModal: false },
    { gnviaId: 'gnv-7', label: 'WhatsApp Integration Settings', nearbyHeading: 'Settings', region: 'form', spatialHint: 'Settings panel', isFormField: false, formId: null, inputType: 'button', tag: 'BUTTON', inActiveModal: false },
    { gnviaId: 'gnv-8', label: 'Contact Support', nearbyHeading: 'Help Desk', region: 'footer', spatialHint: 'Footer', isFormField: false, formId: null, inputType: 'link', tag: 'A', inActiveModal: false },
  ];

  const engine = new LocalEngine();

  const gstTypoRes = engine.analyze('invoic kese bnaye', saasSnapshot);
  if (
    gstTypoRes.language !== 'hinglish' ||
    !gstTypoRes.matched ||
    gstTypoRes.steps[0]?.targetKey !== 'create gst invoice' ||
    !gstTypoRes.steps[0]?.location ||
    !gstTypoRes.steps[0]?.elementType ||
    !gstTypoRes.steps[0]?.action ||
    !gstTypoRes.feedbackLabels?.helpful ||
    !gstTypoRes.feedbackLabels?.copy
  ) {
    throw new Error(`Hinglish phonetic typo invoice match failed: ${JSON.stringify(gstTypoRes)}`);
  }

  const hiRes = engine.analyze('स्टॉक अपडेट कहाँ है?', saasSnapshot);
  if (hiRes.language !== 'hi' || hiRes.steps[0]?.targetKey !== 'stock & inventory') {
    throw new Error(`Hindi inventory match failed: ${JSON.stringify(hiRes)}`);
  }

  const khataRes = engine.analyze('hisaab aur report batayou', saasSnapshot);
  if (khataRes.language !== 'hinglish' || !khataRes.steps.some((s) => s.targetKey === 'download pdf report')) {
    throw new Error(`Hinglish phonetic reports match failed: ${JSON.stringify(khataRes)}`);
  }

  const chainRes = engine.analyze('GST invoice bana kar download kaise kare?', saasSnapshot);
  if (
    chainRes.steps.length < 2 ||
    chainRes.steps[0].targetKey !== 'create gst invoice' ||
    chainRes.steps[1].targetKey !== 'download pdf report'
  ) {
    throw new Error(`Compound chaining failed: ${JSON.stringify(chainRes)}`);
  }

  // Greeting, Multi-turn Follow-up, & Page Section Grounding
  const greetRes = engine.analyze('namaste', saasSnapshot, { pageTitle: 'BillFlow SaaS' });
  if (!greetRes.matched || greetRes.language !== 'hinglish' || !Array.isArray(greetRes.quickChips) || greetRes.quickChips.length === 0) {
    throw new Error(`Greeting response failed: ${JSON.stringify(greetRes)}`);
  }

  const followUpHistory = [
    { role: 'user', content: 'Create GST invoice' },
    { role: 'assistant', content: { reply: '...', topMatchLabel: 'Create GST Invoice', steps: [{ elementLabel: 'Create GST Invoice' }] } },
  ];
  const followUpRes = engine.analyze('where is it?', saasSnapshot, {}, 'en', new Set(), followUpHistory);
  if (!followUpRes.matched || followUpRes.targetKey !== 'create gst invoice') {
    throw new Error(`Multi-turn follow-up resolution failed: ${JSON.stringify(followUpRes)}`);
  }

  const sectionRes = engine.analyze(
    '14 day free trial kaise kaam karta hai?',
    saasSnapshot,
    {
      pageSections: [
        {
          title: '14-Day Free Trial',
          summary: 'Start with zero credit card required and cancel anytime during the 14-day trial period.',
        },
      ],
    }
  );
  if (!sectionRes.matched || !sectionRes.reply.includes('zero credit card required')) {
    throw new Error(`Visible page section grounding failed: ${JSON.stringify(sectionRes)}`);
  }
  console.log('✓ [Test 3 Passed] Greetings, multi-turn follow-ups, page-section grounding, phonetic Hinglish typos, Hindi NLU, & compound chaining verified.');

  // Test 4: DocsEngine Markdown Parsing, Content-Hash Cache, & Live DOM Fusion
  const docsEngine = new DocsEngine({ siteKey: 'test-v3' });
  const sampleMd = `
# Product Documentation

## Webhook & API Keys
Configure webhooks to receive real-time GST invoice alerts.
1. Open Developer Settings from the left navigation menu.
2. Click Generate Webhook Secret to create your signing key.
3. Paste your HTTPS endpoint URL and click Save Webhook.

## Team Permissions
Manage staff access cleanly.
- Open Team & Permissions from the main dashboard.
- Assign Viewer, Accountant, or Admin role per member.
`;

  const chunks1 = docsEngine.loadDocs(sampleMd, 'Help Docs');
  const firstHash = docsEngine.contentHash;
  if (chunks1.length < 2 || !firstHash) {
    throw new Error(`DocsEngine failed to parse Markdown sections: ${JSON.stringify(chunks1)}`);
  }
  // Same content should hit hash cache without changing hash
  docsEngine.loadDocs(sampleMd, 'Help Docs');
  if (docsEngine.contentHash !== firstHash) {
    throw new Error('DocsEngine hash changed for identical content');
  }
  // Modified content should auto-re-index with a new hash
  docsEngine.loadDocs(sampleMd + '\n## Export Tally XML\nClick Export in Reports.\n', 'Help Docs');
  if (docsEngine.contentHash === firstHash || docsEngine.chunks.length < 3) {
    throw new Error('DocsEngine failed to re-index updated docs');
  }

  const docsAwareEngine = new LocalEngine({ docsEngine });
  const docQueryRes = docsAwareEngine.analyze('How do I configure webhook secret?', saasSnapshot);
  if (
    !docQueryRes.matched ||
    !String(docQueryRes.docSource || '').includes('Webhook & API Keys') ||
    !docQueryRes.steps.some((s) => s.source === 'docs' && s.action.includes('Generate Webhook Secret'))
  ) {
    throw new Error(`DocsEngine fusion failed: ${JSON.stringify(docQueryRes)}`);
  }
  console.log('✓ [Test 4 Passed] DocsEngine Markdown parsing, hash cache invalidation, & DOM+Docs fusion verified.');

  // Test 5: SelfLearner Auto-Learning Engine
  const learner = new SelfLearner({ siteKey: 'test-brain' });
  const learnedCount = learner.learnFromDom(saasSnapshot);
  if (learnedCount <= 0 || learner.getLearningStats().learnedSynonymsCount <= 0) {
    throw new Error('SelfLearner failed to discover vocabulary synonyms from DOM');
  }

  // Simulate implicit reformulation within 60s: unmatched "parchi" -> matched "create gst invoice"
  learner.recordQueryOutcome({
    query: 'parchi banana hai',
    tokens: ['parchi', 'banana'],
    matched: false,
    targetKey: '',
  });
  learner.recordQueryOutcome({
    query: 'create gst invoice',
    tokens: ['create', 'gst', 'invoice'],
    matched: true,
    targetKey: 'create gst invoice',
  });
  if (learner.getLearningStats().autoCorrectedQueries < 1) {
    throw new Error('SelfLearner failed to record 60s query reformulation');
  }

  // Reinforcement feedback ("Helpful" boosts weight; "Not clear" lowers weight)
  learner.recordFeedback({
    query: 'billing invoice',
    tokens: ['billing'],
    targetKey: 'create gst invoice',
    targetLabel: 'Create GST Invoice',
    helpful: true,
  });
  learner.recordFeedback({
    query: 'settings',
    tokens: ['settings'],
    targetKey: 'whatsapp integration settings',
    targetLabel: 'WhatsApp Integration Settings',
    helpful: false,
  });

  if (
    learner.getAffinityBoost(['billing'], 'create gst invoice') <= 0 ||
    learner.getAffinityBoost(['settings'], 'whatsapp integration settings') >= 0
  ) {
    throw new Error('SelfLearner reinforcement weights did not update properly');
  }

  // Export & Import Brain roundtrip
  const exported = learner.exportBrain();
  const learnerCopy = new SelfLearner({ siteKey: 'test-brain-copy' });
  if (!learnerCopy.importBrain(exported)) {
    throw new Error('SelfLearner importBrain returned false');
  }
  const copyStats = learnerCopy.getLearningStats();
  if (copyStats.helpfulCount !== 1 || copyStats.notClearCount !== 1 || copyStats.autoCorrectedQueries !== 1) {
    throw new Error(`SelfLearner brain export/import mismatch: ${JSON.stringify(copyStats)}`);
  }

  // Negative feedback excludeTargetKeys avoids already-rejected target
  const learningEngine = new LocalEngine({ docsEngine, selfLearner: learner });
  const altAfterNotClear = learningEngine.analyze(
    'settings',
    saasSnapshot,
    {},
    'en',
    new Set(['whatsapp integration settings'])
  );
  if (altAfterNotClear.targetKey === 'whatsapp integration settings') {
    throw new Error('excludeTargetKeys failed to avoid rejected target');
  }
  console.log('✓ [Test 5 Passed] SelfLearner DOM synonyms, 60s reformulation, Helpful/Not clear feedback, & Brain export/import verified.');

  // Test 6: Vague/Troubleshooting Suggestions, "Still stuck?" recovery, & InsightsTracker
  const stuckRes = engine.analyze('payment nahi ho raha', saasSnapshot);
  if (
    stuckRes.language !== 'hinglish' ||
    stuckRes.matched !== false ||
    !Array.isArray(stuckRes.suggestions) ||
    stuckRes.suggestions.length !== 3 ||
    stuckRes.suggestions[0].targetKey !== 'pending upi payments'
  ) {
    throw new Error(`Troubleshooting smart suggestions failed: ${JSON.stringify(stuckRes)}`);
  }

  const helpRes = engine.getStuckHelp('GST invoice', saasSnapshot, 'hinglish', ['create gst invoice']);
  if (!helpRes.suggestions || helpRes.suggestions[0].targetKey !== 'contact support') {
    throw new Error(`Still stuck recovery failed to surface Contact Support: ${JSON.stringify(helpRes)}`);
  }

  const tracker = new InsightsTracker({ siteKey: 'test-saas-v3' });
  tracker.track({ query: 'invoic kese bnaye', language: 'hinglish', matched: true, topMatchLabel: 'Create GST Invoice', suggestionsShown: false });
  tracker.track({ query: 'payment nahi ho raha', language: 'hinglish', matched: false, topMatchLabel: stuckRes.topMatchLabel, suggestionsShown: true });
  const insights = tracker.getInsights();
  if (insights.totalQueries !== 2 || insights.matchRate !== 50 || insights.stuckQueries[0].query !== 'payment nahi ho raha') {
    throw new Error(`InsightsTracker mismatch: ${JSON.stringify(insights)}`);
  }
  console.log('✓ [Test 6 Passed] Smart Suggestions, "Still stuck?" recovery, & InsightsTracker verified.');

  // Test 7: AiClient v3.0 (including explicit null excludeTargetKeys guard) & api/guide.js Domain Lock
  const client = new AiClient({ docsEngine, selfLearner: learner });
  const clientRes = await client.ask('How do I configure webhook secret?', saasSnapshot);
  if (!clientRes.matched || !String(clientRes.docSource || '').includes('Webhook & API Keys')) {
    throw new Error('AiClient v3.0 Docs+SelfLearner integration failed');
  }
  const nullExcludeRes = await client.ask('GST invoice', saasSnapshot, [], {}, 'auto', null);
  if (!nullExcludeRes.matched || nullExcludeRes.steps.length === 0) {
    throw new Error('AiClient failed when excludeTargetKeys was null');
  }

  const unauthorizedReq = {
    method: 'POST',
    headers: { origin: 'https://unauthorized.example.com', 'x-gnvia-key': 'demo' },
    json: async () => ({ prompt: 'test', domSnapshot: [] }),
    body: { prompt: 'test', domSnapshot: [] },
  };
  const res403 = await handleGuideRequest(unauthorizedReq);
  if (res403.status !== 403) {
    throw new Error(`Expected 403 Domain Not Authorized, got: ${res403.status}`);
  }
  console.log('✓ [Test 7 Passed] AiClient v3.0 & api/guide.js domain lock verified.');

  // Test 8: Compiled dist/gnvia.js in VM Sandbox (v3.0 APIs, Resize, Fixed/Sticky Navbar Sync, Cleanup)
  const vmStorage = createMockStorage();

  class MockElement {
    constructor(tagName = 'DIV') {
      this.tagName = tagName;
      this.style = {
        left: '',
        right: '',
        width: '',
        maxWidth: '',
        transform: '',
        marginRight: '',
        paddingBottom: '',
        overflowX: '',
        transition: '',
        setProperty: (k, v) => { this.style[k] = v; },
      };
      this.attributes = {};
      this.children = [];
      this.listeners = new Map();
      this._subElements = new Map();
      this._classSet = new Set();
      this.classList = {
        add: (...cls) => cls.forEach((c) => this._classSet.add(c)),
        remove: (...cls) => cls.forEach((c) => this._classSet.delete(c)),
        toggle: (c, force) => (force === undefined ? (this._classSet.has(c) ? this._classSet.delete(c) : this._classSet.add(c)) : force ? this._classSet.add(c) : this._classSet.delete(c)),
        contains: (c) => this._classSet.has(c),
      };
      this.innerHTML = '';
      this.value = '';
      this.innerText = '';
      this.textContent = '';
      this._rect = { left: 0, top: 0, width: 1280, height: 56, right: 1280, bottom: 56 };
      this._computed = { position: 'static', right: 'auto', left: 'auto', transform: 'none', display: 'block', visibility: 'visible', opacity: '1', pointerEvents: 'auto', cursor: 'default', borderRadius: '8px' };
      this.offsetParent = {};
      this.parentElement = null;
      this.shadowRoot = null;
    }
    set className(val) {
      this._classSet = new Set(String(val).split(/\s+/).filter(Boolean));
    }
    get className() {
      return Array.from(this._classSet).join(' ');
    }
    setAttribute(k, v) { this.attributes[k] = String(v); }
    getAttribute(k) { return this.attributes[k] ?? null; }
    hasAttribute(k) { return k in this.attributes; }
    removeAttribute(k) { delete this.attributes[k]; }
    appendChild(child) { this.children.push(child); return child; }
    attachShadow() {
      this.shadowRoot = new MockElement('SHADOW');
      return this.shadowRoot;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener() {}
    closest() { return null; }
    scrollIntoView() {}
    focus() {}
    getBoundingClientRect() { return this._rect; }
    querySelector(sel) {
      if (
        sel === '#gnv-resize-handle' || sel === '#gnv-sheet-handle' || sel === '#gnv-chat-body' ||
        sel === '#gnv-user-input' || sel === '#gnv-send-btn' || sel === '#gnv-scanner-label' ||
        sel === '#gnv-resize-btn' || sel === '#gnv-close-btn' || sel === '#gnv-clear-btn' ||
        sel === '#gnv-rescan-btn' || sel === '#gnv-input-form' || sel === '#gnv-typing'
      ) {
        if (sel === '#gnv-typing') return null;
        if (!this._subElements.has(sel)) {
          this._subElements.set(sel, new MockElement('DIV'));
        }
        return this._subElements.get(sel);
      }
      return null;
    }
    querySelectorAll() { return []; }
  }

  const fixedHeader = new MockElement('HEADER');
  fixedHeader._computed = { position: 'fixed', right: '0px', left: '0px', transform: 'none', display: 'flex', visibility: 'visible', opacity: '1', pointerEvents: 'auto', cursor: 'default', borderRadius: '0px' };
  fixedHeader._rect = { left: 0, top: 0, width: 1280, height: 56, right: 1280, bottom: 56 };

  const centeredBar = new MockElement('NAV');
  centeredBar.style.left = '50%';
  centeredBar._computed = { position: 'fixed', right: 'auto', left: '640px', transform: 'translateX(-50%)', display: 'flex', visibility: 'visible', opacity: '1', pointerEvents: 'auto', cursor: 'default', borderRadius: '999px' };
  centeredBar._rect = { left: 440, top: 16, width: 400, height: 48, right: 840, bottom: 64 };

  const makeHostControl = (tag, text, top, left) => {
    const el = new MockElement(tag);
    el.innerText = text;
    el.textContent = text;
    el._rect = { left, top, width: 140, height: 38, right: left + 140, bottom: top + 38 };
    if (tag === 'A') el.setAttribute('href', `#${text.toLowerCase().replace(/\s+/g, '-')}`);
    return el;
  };
  const mockHostControls = [
    makeHostControl('A', 'Features', 20, 240),
    makeHostControl('BUTTON', 'Doctor', 260, 120),
    makeHostControl('BUTTON', 'Book Appointment', 340, 180),
  ];

  const createSandbox = () => {
    const mockBody = new MockElement('BODY');
    mockBody.scrollHeight = 2000;
    mockBody.querySelectorAll = () => [fixedHeader, centeredBar];
    const mockHtml = new MockElement('HTML');
    mockHtml.scrollHeight = 2000;

    const sandboxWindow = {
      innerWidth: 1280,
      innerHeight: 800,
      scrollY: 0,
      __GNVIA_TEST_FAST_MODE__: true,
      location: { href: 'http://localhost:3000/demo.html', pathname: '/demo.html', hash: '' },
      addEventListener: () => {},
      removeEventListener: () => {},
      getComputedStyle: (el) => el._computed || { position: 'static', right: 'auto', left: 'auto', transform: 'none', display: 'block', visibility: 'visible', opacity: '1', pointerEvents: 'auto', cursor: 'default', borderRadius: '8px' },
    };

    class MockInputElement extends MockElement {}
    class MockSelectElement extends MockElement {}
    class MockTextAreaElement extends MockElement {}

    const sandbox = {
      window: sandboxWindow,
      HTMLElement: MockElement,
      Element: MockElement,
      HTMLInputElement: MockInputElement,
      HTMLSelectElement: MockSelectElement,
      HTMLTextAreaElement: MockTextAreaElement,
      localStorage: vmStorage.api,
      history: { pushState: () => {}, replaceState: () => {} },
      requestAnimationFrame: (fn) => { fn(); return 1; },
      cancelAnimationFrame: () => {},
      setTimeout: () => 1,
      clearTimeout: () => {},
      console: { log: () => {}, warn: () => {}, error: console.error },
      Node: { DOCUMENT_POSITION_FOLLOWING: 4 },
      CSS: { escape: (s) => s },
      document: {
        readyState: 'complete',
        title: 'gnvia Demo',
        currentScript: null,
        body: mockBody,
        documentElement: mockHtml,
        createElement: (tag) => new MockElement(tag.toUpperCase()),
        querySelectorAll: (sel) => (sel.includes('button') || sel.includes('a[href]') ? mockHostControls : []),
        querySelector: (sel) => {
          const m = String(sel).match(/data-gnvia-id="([^"]+)"/);
          if (m) return mockHostControls.find((el) => el.getAttribute('data-gnvia-id') === m[1]) || null;
          return null;
        },
        addEventListener: () => {},
      },
    };
    sandbox.window.document = sandbox.document;
    sandbox.window.localStorage = vmStorage.api;
    vm.runInNewContext(bundleContent, sandbox);
    return { sandbox, mockBody };
  };

  const { sandbox: sb1, mockBody: body1 } = createSandbox();
  const g1 = sb1.window.Gnvia;
  const ui = g1.instance.ui;

  if (g1.instance.spotlight) {
    throw new Error('Spotlight instance still attached in compiled v3.0 bundle');
  }

  // Test runtime loadDocs & learning brain APIs
  const loadedChunks = g1.loadDocs('# Billing\n## Cancel Subscription\n1. Open Billing settings.\n2. Click Cancel Plan.');
  if (!Array.isArray(loadedChunks) || loadedChunks.length < 1) {
    throw new Error('window.Gnvia.loadDocs failed in bundle sandbox');
  }
  const brainStats = g1.getLearningStats();
  if (typeof brainStats.learnedSynonymsCount !== 'number' || typeof g1.exportBrain() !== 'string') {
    throw new Error('window.Gnvia.getLearningStats / exportBrain invalid in sandbox');
  }

  // Test Push Layout + Fixed/Sticky Navbar Protection + Presets
  g1.open();
  if (
    body1.style.marginRight !== '390px' ||
    body1.style.maxWidth !== 'calc(100vw - 390px)' ||
    fixedHeader.style.maxWidth !== 'calc(100vw - 390px)' ||
    fixedHeader.style.right !== '390px' ||
    centeredBar.style.left !== 'calc(50% - 195px)'
  ) {
    throw new Error(`Host push or fixed navbar sync failed on open`);
  }

  ui.cyclePanelSize();
  if (ui.panelWidth !== 500 || vmStorage.store.get('gnvia_panel_width') !== '500' || fixedHeader.style.right !== '500px') {
    throw new Error(`Preset cycle 390->500 failed: width=${ui.panelWidth}`);
  }
  ui.cyclePanelSize();
  if (ui.panelWidth !== 330 || vmStorage.store.get('gnvia_panel_width') !== '330' || centeredBar.style.left !== 'calc(50% - 165px)') {
    throw new Error(`Preset cycle 500->330 failed: width=${ui.panelWidth}`);
  }

  ui.setPanelWidth(180, true, false);
  if (ui.panelWidth !== 300) throw new Error(`Min width clamp failed: ${ui.panelWidth}`);
  ui.setPanelWidth(900, true, false);
  if (ui.panelWidth !== 680) throw new Error(`Max width clamp failed: ${ui.panelWidth}`);

  g1.close();
  if (
    body1.style.marginRight !== '' ||
    body1.style.maxWidth !== '' ||
    fixedHeader.style.maxWidth !== '' ||
    fixedHeader.style.right !== '' ||
    centeredBar.style.left !== '50%'
  ) {
    throw new Error(`Cleanup on close failed`);
  }

  const { sandbox: sb2 } = createSandbox();
  if (sb2.window.Gnvia.instance.ui.panelWidth !== 680) {
    throw new Error(`Failed to restore saved width from localStorage on fresh boot`);
  }

  console.log('✓ [Test 8 Passed] Compiled dist/gnvia.js sandbox: v3.0 APIs, zero spotlight, resize presets, fixed navbar sync, & close cleanup verified.');

  // Test 9: End-to-End Query Execution, 4-Stage CoT Accordion, & Streamed Response Card in dist/gnvia.js
  const e2eQueries = [
    { prompt: 'How do I book an appointment?', expectedLabel: 'Book Appointment' },
    { prompt: 'Features dikhao', expectedLabel: 'Features' },
    { prompt: '"Doctor" कहाँ है?', expectedLabel: 'Doctor' },
    { prompt: 'appointment kaise book kare', expectedLabel: 'Book Appointment' },
  ];

  ui.open();
  for (const { prompt, expectedLabel } of e2eQueries) {
    ui.inputEl.value = prompt;
    await ui.handleUserSubmit();

    const lastMsg = ui.messages[ui.messages.length - 1];
    const reply = lastMsg?.content?.reply || '';
    const steps = lastMsg?.content?.steps || [];
    const thoughts = lastMsg?.content?.thoughts || [];
    const aiMsgEl = ui.messagesContainer.children[ui.messagesContainer.children.length - 1];
    const bubbleEl = aiMsgEl?.children?.[0];
    const cotBoxEl = bubbleEl?.children?.[0];
    const answerBodyEl = bubbleEl?.children?.[1];
    const cotToggleEl = cotBoxEl?.children?.[0];
    const responseCardEl = answerBodyEl?.children?.[0];
    const postFooterEl = answerBodyEl?.children?.[1];
    const leadEl = responseCardEl?.children?.[0];

    const roboticFillers = [
      'Is par click karne se related section, form, ya action khul jayega',
      'corresponding view or workflow',
      'संबंधित सेक्शन, फॉर्म या विकल्प खुल जाएगा',
    ];
    for (const filler of roboticFillers) {
      if (reply.includes(filler) || steps.some((s) => String(s.action + s.outcome).includes(filler))) {
        throw new Error(`Robotic filler leaked into response for "${prompt}"`);
      }
    }

    if (
      lastMsg?.role !== 'assistant' ||
      reply.includes('Unable to complete guidance') ||
      steps.length === 0 ||
      thoughts.length !== 4 ||
      !thoughts[0].startsWith('Parsing intent:') ||
      !thoughts[1].startsWith('Scanning page structure:') ||
      !thoughts[2].startsWith('Evaluating workflow & memory:') ||
      !thoughts[3].startsWith('Insight ready:') ||
      !steps.some((s) => s.elementLabel === expectedLabel) ||
      cotBoxEl?.className !== 'gnv-cot-box' ||
      !String(cotToggleEl?.innerHTML || '').includes('cot-svg preset-flow') ||
      !String(answerBodyEl?.className || '').includes('gnv-answer-body') ||
      responseCardEl?.className !== 'gnv-response-card' ||
      !String(leadEl?.innerHTML || '').includes('<strong>') ||
      !String(postFooterEl?.className || '').includes('gnv-post-visible')
    ) {
      throw new Error(`End-to-end UI + CoT query failed for "${prompt}": ${JSON.stringify(lastMsg)}`);
    }
  }
  ui.close();
  console.log('✓ [Test 9 Passed] End-to-end EN/HI/Hinglish 4-stage CoT accordion & clean conversational response card verified.');

  console.log('\n========================================');
  console.log('ALL GNVIA V3.0 TESTS PASSED!');
  console.log('========================================');
}

runTests().catch((err) => {
  console.error('Test suite failed:', err);
  process.exit(1);
});
