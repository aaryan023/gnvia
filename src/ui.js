/**
 * gnvia v2.0 Side Panel & Floating Launcher UI
 * - Non-overlapping push layout + Smart Fixed/Sticky element adjuster (never covers host UI)
 * - Real-time left-edge drag resize (300px..60vw/680px) + 1-click size preset toggle (330/390/500px)
 * - Mobile (< 640px) bottom sheet with top height drag handle (40vh/60vh/85vh) & body bottom padding
 * - Exact unmodified gnvia-logo.png, Shadow DOM isolation, trilingual switcher, & Web Speech voice input
 */

import { icons } from './icons.js';
import gnviaLogo from './assets/gnvia-logo.png';

const MIN_PANEL_WIDTH = 300;
const DEFAULT_PANEL_WIDTH = 390;
const PRESET_WIDTHS = [330, 390, 500];
const WIDTH_STORAGE_KEY = 'gnvia_panel_width';
const SHEET_PRESETS_VH = [40, 60, 85];

export class GnviaUI {
  /**
   * @param {Object} options
   * @param {ShadowRoot} options.shadowRoot
   * @param {import('./domScanner.js').DomScanner} options.scanner
   * @param {import('./aiClient.js').AiClient} options.aiClient
   * @param {import('./analytics.js').InsightsTracker} [options.tracker]
   * @param {import('./selfLearner.js').SelfLearner} [options.selfLearner]
   */
  constructor({ shadowRoot, scanner, aiClient, tracker = null, selfLearner = null }) {
    this.shadowRoot = shadowRoot;
    this.scanner = scanner;
    this.aiClient = aiClient;
    this.tracker = tracker;
    this.selfLearner = selfLearner;

    this.isOpen = false;
    this.messages = [];
    this.isAiResponding = false;
    this.isGenerating = false;
    this.langMode = 'auto'; // 'auto' | 'en' | 'hi' | 'hinglish'
    this.lastQuery = '';
    this.excludedByQuery = new Map();
    this.activeGeneration = null;
    this.userScrolledUp = false;

    // Sizing & Host Layout state
    this.panelWidth = this.loadSavedWidth();
    this.sheetHeightVh = 60;
    this.isResizing = false;
    this.savedBodyStyles = null;
    this.fixedOriginalStyles = new WeakMap();
    this.adjustedFixedElements = new Set();
    this.syncRafId = null;

    // Voice Recognition state
    this.recognition = null;
    this.isListening = false;
    this.voiceHadTranscript = false;

    // Elements
    this.launcherEl = null;
    this.panelEl = null;
    this.resizeHandleEl = null;
    this.sheetHandleEl = null;
    this.messagesContainer = null;
    this.inputEl = null;
    this.sendBtn = null;
    this.micBtn = null;
    this.elementCountEl = null;

    this.onHostScrollOrResize = this.scheduleHostSync.bind(this);

    this.initUI();
    this.setupResizeInteractions();
    this.setupVoiceInput();
    this.setupKeyboardShortcuts();
  }

  isMobileViewport() {
    return typeof window !== 'undefined' && window.innerWidth < 640;
  }

  getMaxWidth() {
    if (typeof window === 'undefined') return 680;
    return Math.max(MIN_PANEL_WIDTH, Math.min(680, Math.floor(window.innerWidth * 0.6)));
  }

  clampWidth(width) {
    const num = Number(width);
    if (!Number.isFinite(num)) return DEFAULT_PANEL_WIDTH;
    return Math.max(MIN_PANEL_WIDTH, Math.min(this.getMaxWidth(), Math.round(num)));
  }

  loadSavedWidth() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(WIDTH_STORAGE_KEY);
        if (stored !== null) {
          const parsed = parseInt(stored, 10);
          if (Number.isFinite(parsed)) {
            return this.clampWidth(parsed);
          }
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return this.clampWidth(DEFAULT_PANEL_WIDTH);
  }

  savePanelWidth(width) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(WIDTH_STORAGE_KEY, String(width));
      }
    } catch {
      // Ignore storage errors
    }
  }

  initUI() {
    const SpeechRec = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
    const micSupported = Boolean(SpeechRec);

    // 1. Floating Launcher Pill Button with exact unmodified logo
    this.launcherEl = document.createElement('div');
    this.launcherEl.className = 'gnv-launcher';
    this.launcherEl.setAttribute('role', 'button');
    this.launcherEl.setAttribute('tabindex', '0');
    this.launcherEl.setAttribute('aria-label', 'Open gnvia AI Co-Pilot');
    this.launcherEl.innerHTML = `
      <div class="gnv-launcher-icon">
        <img src="${gnviaLogo}" alt="gnvia" class="gnv-logo-img" />
      </div>
      <span class="gnv-launcher-label">Ask gnvia</span>
      <span class="gnv-launcher-shortcut">⌘G</span>
    `;
    this.launcherEl.addEventListener('click', () => this.toggle());

    // 2. Side Panel Container
    this.panelEl = document.createElement('div');
    this.panelEl.className = 'gnv-panel';
    this.panelEl.style.width = `${this.panelWidth}px`;
    this.panelEl.innerHTML = `
      <!-- Desktop Left-Edge Drag Resize Handle -->
      <div class="gnv-resize-handle" id="gnv-resize-handle" title="Drag to resize panel">
        <div class="gnv-resize-grip"></div>
      </div>

      <!-- Mobile Top Drag Handle -->
      <div class="gnv-sheet-handle" id="gnv-sheet-handle" title="Drag to resize height">
        <div class="gnv-sheet-grip"></div>
      </div>

      <!-- Panel Header -->
      <div class="gnv-header">
        <div class="gnv-brand">
          <div class="gnv-brand-icon">
            <img src="${gnviaLogo}" alt="gnvia" class="gnv-logo-img" />
          </div>
          <span class="gnv-brand-text">gnvia</span>
        </div>

        <!-- Compact Trilingual Switcher Pill -->
        <div class="gnv-lang-switch" role="group" aria-label="Language Mode">
          <button type="button" class="gnv-lang-btn gnv-active" data-lang="auto">Auto</button>
          <button type="button" class="gnv-lang-btn" data-lang="en">EN</button>
          <button type="button" class="gnv-lang-btn" data-lang="hi">हिं</button>
          <button type="button" class="gnv-lang-btn" data-lang="hinglish">Hinglish</button>
        </div>

        <div class="gnv-header-actions">
          <button class="gnv-btn-icon" id="gnv-resize-btn" title="Adjust panel size">
            ${icons.resize(15)}
          </button>
          <button class="gnv-btn-icon" id="gnv-clear-btn" title="Clear conversation">
            ${icons.trash(16)}
          </button>
          <button class="gnv-btn-icon" id="gnv-close-btn" title="Close panel (Ctrl+Shift+G)">
            ${icons.close(18)}
          </button>
        </div>
      </div>

      <!-- Live Context Scanner Bar -->
      <div class="gnv-context-bar">
        <div class="gnv-scanner-info">
          <span class="gnv-scanner-icon">${icons.scanner(14)}</span>
          <span id="gnv-scanner-label">Scanning page...</span>
        </div>
        <button class="gnv-rescan-btn" id="gnv-rescan-btn" title="Rescan page elements">
          ${icons.refresh(12)} Rescan
        </button>
      </div>

      <!-- Panel Body / Chat Messages -->
      <div class="gnv-body" id="gnv-chat-body"></div>

      <!-- Panel Footer & Input -->
      <div class="gnv-footer">
        <form class="gnv-input-wrapper" id="gnv-input-form">
          <textarea
            rows="1"
            class="gnv-input"
            id="gnv-user-input"
            placeholder="Ask in English, हिंदी, or Hinglish..."
            autocomplete="off"
          ></textarea>
          ${
            micSupported
              ? `<button type="button" class="gnv-mic-btn" id="gnv-mic-btn" title="Voice input (Hindi / Hinglish / English)">${icons.mic(15)}</button>`
              : ''
          }
          <button type="submit" class="gnv-send-btn" id="gnv-send-btn" disabled title="Send query">
            ${icons.send(16)}
          </button>
        </form>
        <div class="gnv-footer-hints">
          <span>Enter to ask · Shift+Enter newline</span>
          <span>Ctrl + Shift + G</span>
        </div>
      </div>
    `;

    this.shadowRoot.appendChild(this.launcherEl);
    this.shadowRoot.appendChild(this.panelEl);

    // Cache elements
    this.resizeHandleEl = this.panelEl.querySelector('#gnv-resize-handle');
    this.sheetHandleEl = this.panelEl.querySelector('#gnv-sheet-handle');
    this.messagesContainer = this.panelEl.querySelector('#gnv-chat-body');
    this.inputEl = this.panelEl.querySelector('#gnv-user-input');
    this.sendBtn = this.panelEl.querySelector('#gnv-send-btn');
    this.micBtn = this.panelEl.querySelector('#gnv-mic-btn');
    this.elementCountEl = this.panelEl.querySelector('#gnv-scanner-label');

    // Attach Event Listeners
    this.panelEl.querySelector('#gnv-resize-btn')?.addEventListener('click', () => this.cyclePanelSize());
    this.panelEl.querySelector('#gnv-close-btn')?.addEventListener('click', () => this.close());
    this.panelEl.querySelector('#gnv-clear-btn')?.addEventListener('click', () => this.clearChat());
    this.panelEl.querySelector('#gnv-rescan-btn')?.addEventListener('click', () => this.rescanPage());

    this.panelEl.querySelectorAll('.gnv-lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-lang') || 'auto';
        this.setLanguageMode(selected);
      });
    });

    const form = this.panelEl.querySelector('#gnv-input-form');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (this.isGenerating) {
        this.abortActiveGeneration();
      } else {
        this.handleUserSubmit();
      }
    });

    this.inputEl?.addEventListener('input', () => {
      this.autoResizeInput();
      if (this.isGenerating) return;
      const hasText = this.inputEl.value.trim().length > 0;
      this.sendBtn.disabled = !hasText || this.isAiResponding;
    });

    this.inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (!this.isGenerating && this.inputEl.value.trim().length > 0) {
          this.handleUserSubmit();
        }
      }
    });

    this.messagesContainer?.addEventListener('scroll', () => {
      const el = this.messagesContainer;
      if (!el) return;
      this.userScrolledUp = el.scrollHeight - el.scrollTop - el.clientHeight > 60;
    });

    this.renderWelcome();
  }

  /**
   * Configures desktop left-edge drag resize & mobile bottom-sheet top drag resize
   */
  setupResizeInteractions() {
    if (typeof window === 'undefined') return;

    // 1. Desktop Left-Edge Pointer Drag
    this.resizeHandleEl?.addEventListener('pointerdown', (e) => {
      if (this.isMobileViewport()) return;
      e.preventDefault();
      this.isResizing = true;
      this.panelEl.classList.add('gnv-resizing');

      try {
        this.resizeHandleEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore pointer capture errors
      }

      const onPointerMove = (moveEvt) => {
        if (!this.isResizing) return;
        const desiredWidth = window.innerWidth - moveEvt.clientX;
        this.setPanelWidth(desiredWidth, false, false);
      };

      const onPointerUp = () => {
        if (!this.isResizing) return;
        this.isResizing = false;
        this.panelEl.classList.remove('gnv-resizing');
        this.savePanelWidth(this.panelWidth);
        this.applyHostLayout(this.panelWidth, true);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    });

    // 2. Mobile Bottom Sheet Top-Edge Drag
    this.sheetHandleEl?.addEventListener('pointerdown', (e) => {
      if (!this.isMobileViewport()) return;
      e.preventDefault();
      this.isResizing = true;
      this.panelEl.classList.add('gnv-resizing');

      const onPointerMove = (moveEvt) => {
        if (!this.isResizing) return;
        const vh = Math.round(((window.innerHeight - moveEvt.clientY) / window.innerHeight) * 100);
        this.setSheetHeight(Math.max(35, Math.min(90, vh)), false);
      };

      const onPointerUp = () => {
        if (!this.isResizing) return;
        this.isResizing = false;
        this.panelEl.classList.remove('gnv-resizing');
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    });
  }

  /**
   * Cycles panel presets with 1 click:
   * Desktop: Compact (330px) -> Default (390px) -> Wide (500px)
   * Mobile: 40vh -> 60vh -> 85vh
   */
  cyclePanelSize() {
    if (this.isMobileViewport()) {
      const nextVh = SHEET_PRESETS_VH.find((h) => h > this.sheetHeightVh + 2) || SHEET_PRESETS_VH[0];
      this.setSheetHeight(nextVh, true);
      return;
    }

    const maxW = this.getMaxWidth();
    const available = PRESET_WIDTHS.map((w) => Math.min(w, maxW));
    const nextWidth = available.find((w) => w > this.panelWidth + 8) || available[0];
    this.setPanelWidth(nextWidth, true, true);
  }

  /**
   * Updates desktop panel width & syncs host page + fixed/sticky navbars
   */
  setPanelWidth(width, persist = true, animate = true) {
    this.panelWidth = this.clampWidth(width);
    this.panelEl.style.width = `${this.panelWidth}px`;

    if (persist) {
      this.savePanelWidth(this.panelWidth);
    }

    if (this.isOpen && !this.isMobileViewport()) {
      this.applyHostLayout(this.panelWidth, animate);
    }
  }

  /**
   * Updates mobile bottom sheet height & adds bottom padding to document.body
   */
  setSheetHeight(vh, animate = true) {
    this.sheetHeightVh = vh;
    this.panelEl.style.setProperty('--gnv-sheet-height', `${vh}vh`);
    if (this.isOpen && this.isMobileViewport()) {
      this.applyMobileBodyPadding(vh, animate);
    }
  }

  /**
   * Initializes zero-API-key Web Speech API voice recognition when supported by browser
   */
  setupVoiceInput() {
    if (!this.micBtn || typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    this.micBtn.addEventListener('click', () => {
      if (this.isListening) {
        this.stopVoiceInput();
        return;
      }

      try {
        const recognition = new SpeechRecognition();
        recognition.lang = this.langMode === 'en' ? 'en-IN' : 'hi-IN';
        recognition.interimResults = true;
        recognition.continuous = false;
        recognition.maxAlternatives = 1;

        this.recognition = recognition;
        this.isListening = true;
        this.voiceHadTranscript = false;
        this.micBtn.classList.add('gnv-listening');

        recognition.onresult = (event) => {
          let fullTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            fullTranscript += event.results[i][0].transcript;
          }
          const cleaned = fullTranscript.trim();
          if (cleaned) {
            this.voiceHadTranscript = true;
            this.inputEl.value = cleaned;
            this.sendBtn.disabled = false;
          }
        };

        recognition.onerror = () => {
          this.stopVoiceState();
        };

        recognition.onend = () => {
          const shouldSubmit = this.voiceHadTranscript && this.inputEl.value.trim().length > 0;
          this.stopVoiceState();
          if (shouldSubmit) {
            this.handleUserSubmit();
          }
        };

        recognition.start();
      } catch {
        this.stopVoiceState();
      }
    });
  }

  stopVoiceInput() {
    try {
      this.recognition?.stop();
    } catch {
      // Ignore stop errors
    }
    this.stopVoiceState();
  }

  stopVoiceState() {
    this.isListening = false;
    this.voiceHadTranscript = false;
    this.micBtn?.classList.remove('gnv-listening');
  }

  setLanguageMode(mode) {
    this.langMode = mode;
    this.panelEl.querySelectorAll('.gnv-lang-btn').forEach((btn) => {
      btn.classList.toggle('gnv-active', btn.getAttribute('data-lang') === mode);
    });
  }

  setupKeyboardShortcuts() {
    window.addEventListener('keydown', (e) => {
      const keyCombo = (e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'G' || e.key === 'g');
      const altCombo = (e.metaKey || e.altKey) && (e.key === 'g' || e.key === 'G');

      if (keyCombo || altCombo) {
        e.preventDefault();
        this.toggle();
        return;
      }

      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    if (this.isOpen) return;
    this.isOpen = true;

    this.panelWidth = this.clampWidth(this.panelWidth);
    this.panelEl.style.width = `${this.panelWidth}px`;

    this.rescanPage();

    this.launcherEl.classList.add('gnv-hidden');
    this.panelEl.classList.add('gnv-open');

    if (this.isMobileViewport()) {
      this.applyMobileBodyPadding(this.sheetHeightVh, true);
    } else {
      this.applyHostLayout(this.panelWidth, true);
    }

    window.addEventListener('scroll', this.onHostScrollOrResize, { passive: true });
    window.addEventListener('resize', this.onHostScrollOrResize, { passive: true });

    setTimeout(() => {
      this.inputEl?.focus();
    }, 280);
  }

  close() {
    if (!this.isOpen) return;
    this.isOpen = false;

    this.stopVoiceInput();
    this.abortActiveGeneration();
    this.launcherEl.classList.remove('gnv-hidden');
    this.panelEl.classList.remove('gnv-open');

    window.removeEventListener('scroll', this.onHostScrollOrResize);
    window.removeEventListener('resize', this.onHostScrollOrResize);
    if (this.syncRafId) {
      cancelAnimationFrame(this.syncRafId);
      this.syncRafId = null;
    }

    this.restoreHostLayout();
  }

  scheduleHostSync() {
    if (!this.isOpen || this.syncRafId) return;
    this.syncRafId = requestAnimationFrame(() => {
      this.syncRafId = null;
      if (!this.isOpen) return;

      if (this.isMobileViewport()) {
        this.restoreFixedElements();
        this.applyMobileBodyPadding(this.sheetHeightVh, false);
      } else {
        this.panelWidth = this.clampWidth(this.panelWidth);
        this.panelEl.style.width = `${this.panelWidth}px`;
        this.applyHostLayout(this.panelWidth, false);
      }
    });
  }

  captureBodyStyles() {
    if (this.savedBodyStyles) return;
    const body = document.body;
    const html = document.documentElement;
    this.savedBodyStyles = {
      marginRight: body.style.marginRight,
      maxWidth: body.style.maxWidth,
      overflowX: body.style.overflowX,
      paddingBottom: body.style.paddingBottom,
      transition: body.style.transition,
      htmlOverflowX: html.style.overflowX,
    };
  }

  /**
   * Pushes document.body cleanly to the left and syncs all fixed/sticky host elements
   */
  applyHostLayout(width, animate = true) {
    this.captureBodyStyles();
    const body = document.body;
    const html = document.documentElement;

    body.style.transition = animate
      ? 'margin-right 0.28s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
      : 'none';
    body.style.paddingBottom = this.savedBodyStyles.paddingBottom;
    body.style.marginRight = `${width}px`;
    body.style.maxWidth = `calc(100vw - ${width}px)`;
    body.style.overflowX = 'hidden';
    html.style.overflowX = 'hidden';

    this.syncHostFixedElements(width, animate);
  }

  applyMobileBodyPadding(vh, animate = true) {
    this.captureBodyStyles();
    const body = document.body;
    const padPx = Math.round(window.innerHeight * (vh / 100));
    body.style.transition = animate ? 'padding-bottom 0.24s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
    body.style.marginRight = this.savedBodyStyles.marginRight;
    body.style.maxWidth = this.savedBodyStyles.maxWidth;
    body.style.paddingBottom = `${padPx}px`;
  }

  /**
   * Finds all visible position: fixed or sticky host elements outside #gnvia-root
   * and adjusts them relative to their saved original inline styles so they never
   * overlap with the gnvia panel.
   */
  syncHostFixedElements(width, animate = true) {
    if (typeof document === 'undefined' || !document.body) return;
    const winW = window.innerWidth;

    const candidates = document.body.querySelectorAll(
      'header, nav, footer, aside, div, section, button, a, [role="banner"], [role="navigation"]'
    );
    const seen = new Set();

    const inspectElement = (el) => {
      if (seen?.has(el) || !el || !(el instanceof HTMLElement)) return;
      seen.add(el);

      if (el.closest('#gnvia-root') || el.hasAttribute('data-gnvia-internal')) return;

      const computed = window.getComputedStyle(el);
      const isFixedOrSticky = computed.position === 'fixed' || computed.position === 'sticky';

      // If element was previously adjusted but is no longer fixed/sticky (e.g. scrolled above sticky threshold), restore it
      if (!isFixedOrSticky) {
        if (this.adjustedFixedElements?.has(el)) {
          this.restoreSingleFixedElement(el);
        }
        return;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      // Capture original inline styles & initial geometry BEFORE making any adjustment
      if (!this.fixedOriginalStyles?.has(el)) {
        const isFullWidthBar = rect.width >= winW - 40 && rect.left <= 24;
        const isCenteredFloating =
          !isFullWidthBar &&
          (el.style.left === '50%' ||
            (computed.transform &&
              computed.transform !== 'none' &&
              Math.abs(rect.left + rect.width / 2 - winW / 2) < 32));
        const origRightPx = computed.right !== 'auto' ? parseFloat(computed.right) || 0 : null;
        const hasExplicitRight =
          el.style.right !== '' || (computed.right !== 'auto' && rect.right >= winW - width - 20);
        const hasLeftZero = computed.left === '0px';

        this.fixedOriginalStyles.set(el, {
          left: el.style.left,
          right: el.style.right,
          width: el.style.width,
          maxWidth: el.style.maxWidth,
          transform: el.style.transform,
          marginRight: el.style.marginRight,
          transition: el.style.transition,
          isFullWidthBar,
          isCenteredFloating,
          origRightPx,
          hasExplicitRight,
          hasLeftZero,
        });
      }

      const orig = this.fixedOriginalStyles.get(el);
      this.adjustedFixedElements.add(el);

      el.style.transition = animate
        ? 'left 0.28s cubic-bezier(0.16, 1, 0.3, 1), right 0.28s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.28s cubic-bezier(0.16, 1, 0.3, 1)'
        : 'none';

      if (orig.isCenteredFloating) {
        el.style.left = `calc(50% - ${width / 2}px)`;
        el.style.maxWidth = `calc(100vw - ${width + 32}px)`;
      } else if (orig.isFullWidthBar || rect.right > winW - width || orig.hasExplicitRight) {
        el.style.maxWidth = `calc(100vw - ${width}px)`;
        if (computed.position === 'fixed' && orig.hasExplicitRight && orig.origRightPx !== null) {
          if (orig.isFullWidthBar || !orig.hasLeftZero) {
            el.style.right = `${orig.origRightPx + width}px`;
          }
        }
      }
    };

    for (const el of this.adjustedFixedElements) {
      inspectElement(el);
    }
    for (const el of candidates) {
      inspectElement(el);
    }
  }

  restoreSingleFixedElement(el) {
    const orig = this.fixedOriginalStyles.get(el);
    if (orig) {
      el.style.transition =
        'left 0.26s cubic-bezier(0.16, 1, 0.3, 1), right 0.26s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.26s cubic-bezier(0.16, 1, 0.3, 1)';
      el.style.left = orig.left;
      el.style.right = orig.right;
      el.style.width = orig.width;
      el.style.maxWidth = orig.maxWidth;
      el.style.transform = orig.transform;
      el.style.marginRight = orig.marginRight;
      setTimeout(() => {
        if (!this.isOpen) {
          el.style.transition = orig.transition;
        }
      }, 280);
      this.fixedOriginalStyles.delete(el);
    }
    this.adjustedFixedElements.delete(el);
  }

  restoreFixedElements() {
    for (const el of Array.from(this.adjustedFixedElements)) {
      this.restoreSingleFixedElement(el);
    }
  }

  restoreHostLayout() {
    this.restoreFixedElements();

    if (!this.savedBodyStyles) return;
    const saved = this.savedBodyStyles;
    const body = document.body;
    const html = document.documentElement;

    body.style.transition = 'margin-right 0.26s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.26s cubic-bezier(0.16, 1, 0.3, 1), padding-bottom 0.26s cubic-bezier(0.16, 1, 0.3, 1)';
    body.style.marginRight = saved.marginRight;
    body.style.maxWidth = saved.maxWidth;
    body.style.overflowX = saved.overflowX;
    body.style.paddingBottom = saved.paddingBottom;
    html.style.overflowX = saved.htmlOverflowX;

    this.savedBodyStyles = null;

    setTimeout(() => {
      if (!this.isOpen) {
        body.style.transition = saved.transition;
      }
    }, 300);
  }

  updateElementBadge(scanResult) {
    if (this.elementCountEl && scanResult) {
      this.elementCountEl.textContent = scanResult.hasActiveModal
        ? `${scanResult.count} elements (dialog active)`
        : `${scanResult.count} interactive elements indexed`;
    }
  }

  rescanPage() {
    const scanResult = this.scanner.scanDOM();
    this.selfLearner?.learnFromDom(scanResult.snapshot);
    this.updateElementBadge(scanResult);
    if (this.messages.length === 0) {
      this.renderWelcome(scanResult.snapshot);
    }
    return scanResult;
  }

  renderWelcome(snapshot = null) {
    const chips = this.aiClient.getQuickChips(snapshot || []);
    const chipsHtml = chips
      .map(
        (promptText) => `
          <button class="gnv-prompt-pill" data-prompt="${this.escapeHtml(promptText)}">
            <span>${this.escapeHtml(promptText)}</span>
            <span class="gnv-prompt-arrow">${icons.chevronRight(12)}</span>
          </button>
        `
      )
      .join('');

    this.messagesContainer.innerHTML = `
      <div class="gnv-welcome">
        <div class="gnv-welcome-title">
          <span>Welcome to gnvia</span>
        </div>
        <div class="gnv-welcome-desc">
          Your on-page co-pilot in English, हिंदी & Hinglish. Ask where anything is, and I'll guide you step-by-step.
        </div>
        <div class="gnv-quick-prompts">
          ${chipsHtml}
        </div>
      </div>
    `;

    this.messagesContainer.querySelectorAll('.gnv-prompt-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const prompt = btn.getAttribute('data-prompt');
        if (prompt) {
          this.inputEl.value = prompt;
          this.handleUserSubmit();
        }
      });
    });
  }

  clearChat() {
    this.abortActiveGeneration();
    this.messages = [];
    this.lastQuery = '';
    this.excludedByQuery.clear();
    this.userScrolledUp = false;
    this.autoResizeInput();
    const { snapshot } = this.scanner.scanDOM();
    this.renderWelcome(snapshot);
  }

  autoResizeInput() {
    if (!this.inputEl || !this.inputEl.style) return;
    this.inputEl.style.height = 'auto';
    if (this.inputEl.scrollHeight) {
      this.inputEl.style.height = `${Math.min(112, Math.max(24, this.inputEl.scrollHeight))}px`;
    }
  }

  isFastTestMode() {
    return typeof window !== 'undefined' && Boolean(window.__GNVIA_TEST_FAST_MODE__);
  }

  setGeneratingState(active) {
    this.isGenerating = Boolean(active);
    if (!this.sendBtn) return;

    if (this.isGenerating) {
      this.sendBtn.disabled = false;
      this.sendBtn.classList.add('gnv-stop-mode');
      this.sendBtn.setAttribute('aria-label', 'Stop generating');
      this.sendBtn.setAttribute('title', 'Stop generating');
      this.sendBtn.innerHTML = icons.stop(13);
    } else {
      this.sendBtn.classList.remove('gnv-stop-mode');
      this.sendBtn.setAttribute('aria-label', 'Send message');
      this.sendBtn.setAttribute('title', 'Send message');
      this.sendBtn.innerHTML = icons.send(16);
      this.sendBtn.disabled = !(this.inputEl?.value?.trim().length > 0);
    }
  }

  abortActiveGeneration() {
    const gen = this.activeGeneration;
    if (!gen) return;
    gen.aborted = true;
    gen.timers.forEach((id) => clearTimeout(id));
    gen.intervals.forEach((id) => clearInterval(id));
    gen.timers = [];
    gen.intervals = [];
    if (typeof gen.onAbort === 'function') {
      gen.onAbort();
    }
    this.activeGeneration = null;
    this.isAiResponding = false;
    this.setGeneratingState(false);
  }

  renderCotSvg() {
    return `<svg class="cot-svg preset-flow" viewBox="0 0 260 230" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle class="cot-ripple" cx="213" cy="65" r="23" stroke="#FF5449" stroke-width="3" fill="none" />
      <g class="cot-part cot-part-1">
        <line class="cot-line-1" x1="46" y1="184" x2="80" y2="150" stroke="#8B9FF1" stroke-width="46" stroke-linecap="round" />
      </g>
      <g class="cot-part cot-part-2">
        <line class="cot-line-2" x1="138" y1="142" x2="172" y2="108" stroke="#1954C5" stroke-width="46" stroke-linecap="round" />
      </g>
      <g class="cot-part cot-part-3">
        <circle cx="213" cy="65" r="23" fill="#FF5449" />
      </g>
    </svg>`;
  }

  getCotLabels(lang = 'en') {
    if (lang === 'hi') {
      return {
        thinking: 'विचार कर रहा हूँ...',
        stopped: (sec) => `रोका गया (${sec}s)`,
        thoughtDone: (sec) => `Thought for ${sec}s`,
      };
    }
    if (lang === 'hinglish') {
      return {
        thinking: 'Soch raha hoon...',
        stopped: (sec) => `Stopped (${sec}s)`,
        thoughtDone: (sec) => `Thought for ${sec}s`,
      };
    }
    return {
      thinking: 'Reasoning...',
      stopped: (sec) => `Stopped (${sec}s)`,
      thoughtDone: (sec) => `Thought for ${sec}s`,
    };
  }

  buildThoughtSummaries({
    prompt = '',
    lang = 'en',
    queryTokens = [],
    scanCount = 0,
    docsCount = 0,
    docSource = null,
    topMatchLabel = null,
    suggestionsCount = 0,
    matched = false,
  }) {
    const langDisplay = lang === 'hi' ? 'Hindi' : lang === 'hinglish' ? 'Hinglish' : 'English';
    const termsText =
      Array.isArray(queryTokens) && queryTokens.length > 0
        ? queryTokens.slice(0, 4).map((t) => `"${t}"`).join(', ')
        : `"${String(prompt || 'request').trim().slice(0, 28)}"`;
    const topicLabel =
      topMatchLabel || docSource || (suggestionsCount > 0 ? 'nearest page actions' : 'your request');

    return [
      `Parsing intent: detected ${langDisplay} query and extracted key terms (${termsText}).`,
      `Scanning page structure: inspecting ${scanCount} interactive controls across navbar, tabs, and forms.`,
      docSource
        ? `Evaluating workflow & memory: matching against loaded docs ("${docSource}") and self-learned patterns.`
        : `Evaluating workflow & memory: matching against loaded docs (${docsCount} sections) and self-learned patterns.`,
      matched
        ? `Insight ready: synthesized step-by-step guidance for "${topicLabel}".`
        : `Insight ready: synthesized best available guidance for "${topicLabel}".`,
    ];
  }

  createThinkingBubble(lang = 'en', prompt = '') {
    const cotLabels = this.getCotLabels(lang);
    const initialThoughts = this.buildThoughtSummaries({ prompt, lang, scanCount: 0 });

    const msgEl = document.createElement('div');
    msgEl.className = 'gnv-message gnv-ai';

    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'gnv-bubble';

    const cotBox = document.createElement('div');
    cotBox.className = 'gnv-cot-box';

    const cotToggle = document.createElement('button');
    cotToggle.type = 'button';
    cotToggle.className = 'gnv-cot-toggle';
    cotToggle.setAttribute('aria-expanded', 'true');
    cotToggle.innerHTML = `
      <span class="gnv-cot-header-left">
        ${this.renderCotSvg()}
        <span class="gnv-cot-status shimmer-text">${this.escapeHtml(cotLabels.thinking)} 0.0s</span>
      </span>
      <svg class="gnv-cot-chevron open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    `;

    const accordionEl = document.createElement('div');
    accordionEl.className = 'accordion-content open';
    accordionEl.innerHTML = `
      <div class="accordion-inner">
        <div class="gnv-cot-trace">
          <div class="thought-line" data-cot-step="0">
            <span class="gnv-thought-dot gnv-thought-dot-1"></span>
            <span class="gnv-thought-text">${this.escapeHtml(initialThoughts[0])}</span>
          </div>
          <div class="thought-line" data-cot-step="1">
            <span class="gnv-thought-dot gnv-thought-dot-2"></span>
            <span class="gnv-thought-text">${this.escapeHtml(initialThoughts[1])}</span>
          </div>
          <div class="thought-line" data-cot-step="2">
            <span class="gnv-thought-dot gnv-thought-dot-3"></span>
            <span class="gnv-thought-text">${this.escapeHtml(initialThoughts[2])}</span>
          </div>
          <div class="thought-line" data-cot-step="3">
            <span class="gnv-thought-dot gnv-thought-dot-4"></span>
            <span class="gnv-thought-text gnv-thought-final">${this.escapeHtml(initialThoughts[3])}</span>
          </div>
        </div>
      </div>
    `;

    const answerBodyEl = document.createElement('div');
    answerBodyEl.className = 'gnv-answer-body gnv-answer-pending';

    cotBox.appendChild(cotToggle);
    cotBox.appendChild(accordionEl);
    bubbleEl.appendChild(cotBox);
    bubbleEl.appendChild(answerBodyEl);
    msgEl.appendChild(bubbleEl);
    this.messagesContainer.appendChild(msgEl);
    this.scrollToBottom();

    const cotSvg = cotToggle.querySelector('.cot-svg');
    const cotStatusEl = cotToggle.querySelector('.gnv-cot-status');
    const chevronEl = cotToggle.querySelector('.gnv-cot-chevron');
    const thoughtEls = Array.from(accordionEl.querySelectorAll('.thought-line'));
    const thoughtTextEls = Array.from(accordionEl.querySelectorAll('.gnv-thought-text'));

    const slot = {
      msgEl,
      cotBox,
      cotToggle,
      cotSvg,
      cotStatusEl,
      chevronEl,
      accordionEl,
      thoughtEls,
      thoughtTextEls,
      answerBodyEl,
      startedAt: Date.now(),
      lang,
      prompt,
      userToggled: false,
    };

    cotToggle.addEventListener('click', () => {
      slot.userToggled = true;
      const isOpen = accordionEl.classList.toggle('open');
      cotToggle.setAttribute('aria-expanded', String(isOpen));
      chevronEl?.classList.toggle('open', isOpen);
    });

    return slot;
  }

  /**
   * Tokenizes text containing **bold** markers into clean words preserving bold spans
   */
  tokenizeRichText(text = '') {
    const tokens = [];
    const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
    for (const part of parts) {
      if (!part) continue;
      const isBold = part.startsWith('**') && part.endsWith('**') && part.length > 4;
      const clean = isBold ? part.slice(2, -2) : part;
      const words = clean.split(/(\s+)/).filter((w) => w.length > 0);
      for (const w of words) {
        tokens.push({ text: w, bold: isBold && !/^\s+$/.test(w) });
      }
    }
    return tokens;
  }

  renderRichTokensSlice(tokens = [], count = tokens.length, includeCursor = false) {
    let html = '';
    let inBold = false;
    const limit = Math.max(0, Math.min(tokens.length, count));

    for (let i = 0; i < limit; i++) {
      const tok = tokens[i];
      if (tok.bold && !inBold) {
        html += '<strong>';
        inBold = true;
      } else if (!tok.bold && inBold && !/^\s+$/.test(tok.text)) {
        html += '</strong>';
        inBold = false;
      }
      html += this.escapeHtml(tok.text);
    }

    if (inBold) {
      html += '</strong>';
    }
    if (includeCursor) {
      html += '<span class="gnv-stream-cursor">|</span>';
    }
    return html;
  }

  completeThinkingBubble(slot, aiData, meta = {}) {
    if (!slot) {
      this.addAiMessage(aiData);
      return;
    }

    const lang = aiData.lang || slot.lang || 'en';
    const cotLabels = this.getCotLabels(lang);
    const docsCount = this.aiClient?.docsEngine?.chunks?.length || 0;
    const thoughts = this.buildThoughtSummaries({
      prompt: aiData.query || slot.prompt,
      lang,
      queryTokens: aiData.queryTokens || [],
      scanCount: meta.scanCount || 0,
      docsCount,
      docSource: aiData.docSource || null,
      topMatchLabel: aiData.topMatchLabel || null,
      suggestionsCount: Array.isArray(aiData.suggestions) ? aiData.suggestions.length : 0,
      matched: Boolean(meta.matched ?? (aiData.steps && aiData.steps.length > 0)),
    });

    slot.thoughtTextEls.forEach((el, idx) => {
      if (thoughts[idx]) el.textContent = thoughts[idx];
    });

    const gen = this.activeGeneration || { aborted: false, timers: [], intervals: [] };
    this.activeGeneration = gen;

    // Fast test path for synchronous headless verification (normal browser NEVER hits this)
    if (this.isFastTestMode()) {
      slot.thoughtEls.forEach((line) => line.classList.add('visible'));
      if (slot.cotStatusEl) {
        slot.cotStatusEl.textContent = cotLabels.thoughtDone('4.4');
        slot.cotStatusEl.classList.remove('shimmer-text');
      }
      slot.cotSvg?.classList.add('cot-done');
      slot.answerBodyEl.classList.remove('gnv-answer-pending');
      slot.answerBodyEl.classList.add('gnv-answer-ready');
      this.populateAiBubbleContent(slot.answerBodyEl, { ...aiData, thoughts }, true);
      this.isAiResponding = false;
      this.setGeneratingState(false);
      this.activeGeneration = null;
      this.scrollToBottom();
      return;
    }

    // Real Browser Timing: crisp ~2.2s - 2.75s 1-cycle live CoT reasoning -> smooth word streaming
    const jitter = Math.floor(Math.random() * 551);
    const cotDurationMs = 2200 + jitter;
    const stageTimings = [
      260 + Math.floor(Math.random() * 80),
      820 + Math.floor(Math.random() * 120),
      1460 + Math.floor(Math.random() * 140),
      cotDurationMs - 200,
    ];

    const tickerId = setInterval(() => {
      if (gen.aborted) {
        clearInterval(tickerId);
        return;
      }
      const elapsed = ((Date.now() - slot.startedAt) / 1000).toFixed(1);
      if (slot.cotStatusEl) {
        slot.cotStatusEl.textContent = `${cotLabels.thinking} ${elapsed}s`;
      }
    }, 100);
    gen.intervals.push(tickerId);

    gen.onAbort = () => {
      const elapsed = ((Date.now() - slot.startedAt) / 1000).toFixed(1);
      slot.cotSvg?.classList.add('cot-done');
      if (slot.cotStatusEl) {
        slot.cotStatusEl.textContent = cotLabels.stopped(elapsed);
        slot.cotStatusEl.classList.remove('shimmer-text');
      }
      slot.answerBodyEl?.querySelectorAll('.gnv-stream-cursor').forEach((c) => c.remove());
      slot.answerBodyEl?.querySelector('.gnv-post-footer')?.classList.add('gnv-post-visible');
    };

    stageTimings.forEach((delay, idx) => {
      const tid = setTimeout(() => {
        if (gen.aborted) return;
        slot.thoughtEls[idx]?.classList.add('visible');
        this.scrollToBottom(true);
      }, delay);
      gen.timers.push(tid);
    });

    const cotDoneTimer = setTimeout(() => {
      if (gen.aborted) return;
      clearInterval(tickerId);
      const elapsedSec = ((Date.now() - slot.startedAt) / 1000).toFixed(1);

      slot.thoughtEls.forEach((line) => line.classList.add('visible'));
      slot.cotSvg?.classList.add('cot-done');
      if (slot.cotStatusEl) {
        slot.cotStatusEl.textContent = cotLabels.thoughtDone(elapsedSec);
        slot.cotStatusEl.classList.remove('shimmer-text');
      }

      // ~180ms pause after "Thought for X.Xs" before streaming text card smoothly
      const streamDelayTimer = setTimeout(() => {
        if (gen.aborted) return;
        slot.answerBodyEl.classList.remove('gnv-answer-pending');
        slot.answerBodyEl.classList.add('gnv-answer-ready');
        this.populateAiBubbleContent(
          slot.answerBodyEl,
          { ...aiData, thoughts, _cotSlot: slot },
          false,
          gen
        );
        this.scrollToBottom(true);
      }, 180);
      gen.timers.push(streamDelayTimer);
    }, cotDurationMs);
    gen.timers.push(cotDoneTimer);
  }

  async copyToClipboard(text) {
    if (!text) return false;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
      textarea.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async handleUserSubmit() {
    const text = this.inputEl.value.trim();
    if (!text) return;

    // Abort any running thinking/streaming generation cleanly before starting new one
    if (this.isGenerating || this.isAiResponding) {
      this.abortActiveGeneration();
    }

    this.lastQuery = text;
    this.inputEl.value = '';
    this.autoResizeInput();
    this.userScrolledUp = false;

    const gen = { aborted: false, timers: [], intervals: [], onAbort: null };
    this.activeGeneration = gen;
    this.isAiResponding = true;
    this.setGeneratingState(true);

    this.addUserMessage(text);
    const detectedLang =
      this.langMode && this.langMode !== 'auto' ? this.langMode : this.aiClient.detectLanguage(text);
    const thinkingSlot = this.createThinkingBubble(detectedLang, text);

    try {
      const scanResult = this.scanner.scanDOM();
      this.selfLearner?.learnFromDom(scanResult.snapshot);
      this.updateElementBadge(scanResult);

      const excludeSet = this.excludedByQuery?.get(text) || new Set();
      const response = await this.aiClient.ask(
        text,
        scanResult.snapshot,
        this.messages,
        {
          pageTitle: scanResult.pageTitle,
          pageH1: scanResult.pageH1,
          navItems: scanResult.navItems,
          pageSections: scanResult.pageSections,
        },
        this.langMode,
        excludeSet
      );

      if (gen.aborted) return;

      this.tracker?.track({
        query: text,
        language: response.language || 'en',
        matched: Boolean(response.matched),
        topMatchLabel: response.topMatchLabel || null,
        suggestionsShown: Boolean(response.suggestionsShown || response.suggestions?.length),
      });

      this.completeThinkingBubble(
        thinkingSlot,
        {
          reply: response.reply,
          steps: response.steps,
          quickChips: response.quickChips,
          suggestions: response.suggestions,
          stillStuckLabel: response.stillStuckLabel,
          docSource: response.docSource || null,
          targetKey: response.targetKey || null,
          topMatchLabel: response.topMatchLabel || null,
          query: text,
          queryTokens: response.queryTokens || [],
          feedbackLabels: response.feedbackLabels || null,
          lang: response.language,
        },
        {
          scanCount: scanResult.count,
          matched: Boolean(response.matched),
        }
      );
    } catch (err) {
      if (!gen.aborted) {
        this.completeThinkingBubble(thinkingSlot, {
          reply: `Unable to complete guidance: ${err.message}`,
          steps: [],
          lang: detectedLang,
        });
      }
    } finally {
      this.inputEl?.focus();
    }
  }

  addUserMessage(text) {
    this.messages.push({ role: 'user', content: text });

    const msgEl = document.createElement('div');
    msgEl.className = 'gnv-message gnv-user';
    msgEl.innerHTML = `<div class="gnv-bubble">${this.escapeHtml(text)}</div>`;
    this.messagesContainer.appendChild(msgEl);
    this.scrollToBottom();
  }

  getDefaultFeedbackLabels(lang = 'en') {
    if (lang === 'hi') {
      return {
        helpful: 'मददगार',
        notClear: 'स्पष्ट नहीं',
        copy: 'गाइड कॉपी करें',
        copied: 'कॉपी हो गया',
        guideHeader: 'स्टेप-बाय-स्टेप गाइड',
      };
    }
    if (lang === 'hinglish') {
      return {
        helpful: 'Helpful',
        notClear: 'Not clear',
        copy: 'Copy Guide',
        copied: 'Copied',
        guideHeader: 'Step-by-Step Guide',
      };
    }
    return {
      helpful: 'Helpful',
      notClear: 'Not clear',
      copy: 'Copy Guide',
      copied: 'Copied',
      guideHeader: 'Step-by-Step Guide',
    };
  }

  addAiMessage(data) {
    const msgEl = document.createElement('div');
    msgEl.className = 'gnv-message gnv-ai';
    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'gnv-bubble';
    const answerBodyEl = document.createElement('div');
    answerBodyEl.className = 'gnv-answer-body gnv-answer-ready';
    bubbleEl.appendChild(answerBodyEl);
    msgEl.appendChild(bubbleEl);
    this.messagesContainer.appendChild(msgEl);

    this.populateAiBubbleContent(answerBodyEl, data, true);
    this.scrollToBottom();
  }

  /**
   * Formats steps as clean inline conversational prose lines without repeating location titles
   */
  formatConversationalSteps(steps = []) {
    if (!Array.isArray(steps) || steps.length === 0) return [];
    let prevLocation = '';

    return steps.map((s) => {
      let text = String(s.action || s.instruction || '').trim();
      const loc = String(s.location || '').trim();
      if (loc && loc === prevLocation && text.includes(loc)) {
        text = text
          .replace(`${loc} में `, '')
          .replace(`${loc} mein `, '')
          .replace(`in the ${loc}`, '')
          .replace(`${loc} — `, '')
          .replace(/\s{2,}/g, ' ')
          .trim();
        if (text) {
          text = text.charAt(0).toUpperCase() + text.slice(1);
        }
      }
      if (loc) prevLocation = loc;
      return text;
    });
  }

  populateAiBubbleContent(
    containerEl,
    {
      reply,
      steps = [],
      quickChips = [],
      suggestions = [],
      stillStuckLabel = '',
      docSource = null,
      targetKey = null,
      topMatchLabel = null,
      query = '',
      queryTokens = [],
      feedbackLabels = null,
      thoughts = [],
      lang = 'en',
      _cotSlot = null,
    },
    instant = false,
    gen = null
  ) {
    this.messages.push({ role: 'assistant', content: { reply, steps, thoughts, topMatchLabel } });

    const labels = feedbackLabels || this.getDefaultFeedbackLabels(lang);
    const shouldRenderInlineSteps =
      Array.isArray(steps) &&
      steps.length > 0 &&
      (steps.length >= 2 || Boolean(docSource) || steps.some((s) => s.source === 'docs'));
    const formattedSteps = shouldRenderInlineSteps ? this.formatConversationalSteps(steps) : [];

    // 1. Clean Minimal White Response Card
    const responseCard = document.createElement('div');
    responseCard.className = 'gnv-response-card';

    if (docSource) {
      const metaEl = document.createElement('div');
      metaEl.className = 'gnv-response-meta';
      metaEl.innerHTML = `<span class="gnv-doc-badge">${icons.book(12)} ${this.escapeHtml(docSource)}</span>`;
      responseCard.appendChild(metaEl);
    }

    const leadEl = document.createElement('div');
    leadEl.className = 'gnv-stream-lead';
    responseCard.appendChild(leadEl);

    const streamQueue = [
      {
        el: leadEl,
        rowEl: null,
        tokens: this.tokenizeRichText(reply || ''),
      },
    ];

    if (formattedSteps.length > 0) {
      const stepsListEl = document.createElement('ol');
      stepsListEl.className = 'gnv-stream-steps';

      formattedSteps.forEach((stepText, idx) => {
        const li = document.createElement('li');
        li.className = 'gnv-stream-step';

        const numSpan = document.createElement('span');
        numSpan.className = 'gnv-stream-step-num';
        numSpan.textContent = `${idx + 1}.`;

        const textSpan = document.createElement('span');
        textSpan.className = 'gnv-stream-step-text';

        li.appendChild(numSpan);
        li.appendChild(textSpan);
        stepsListEl.appendChild(li);

        if (!instant && !this.isFastTestMode()) {
          li.style.display = 'none';
        }

        streamQueue.push({
          el: textSpan,
          rowEl: li,
          tokens: this.tokenizeRichText(stepText),
        });
      });

      responseCard.appendChild(stepsListEl);
    }

    // 2. Post-Stream Fade-In Footer (Suggestions, Follow-Up Pills, Utility Actions)
    const postFooter = document.createElement('div');
    postFooter.className = 'gnv-post-footer';

    let suggestionsHtml = '';
    if (suggestions && suggestions.length > 0) {
      suggestionsHtml = `
        <div class="gnv-suggestions-list">
          ${suggestions
            .map(
              (s, idx) => `
            <button type="button" class="gnv-suggestion-card" data-suggestion-index="${idx}">
              <div class="gnv-suggestion-text">
                ${s.spatialHint ? `<span class="gnv-suggestion-kicker">${icons.pin(10)} ${this.escapeHtml(s.spatialHint)}</span>` : ''}
                <span class="gnv-suggestion-title">${this.escapeHtml(s.title)}</span>
                <span class="gnv-suggestion-hint">${this.escapeHtml(s.hint)}</span>
              </div>
              <span class="gnv-prompt-arrow">${icons.chevronRight(14)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    }

    let chipsHtml = '';
    if (quickChips && quickChips.length > 0) {
      chipsHtml = `
        <div class="gnv-quick-prompts">
          ${quickChips
            .map(
              (chip) => `
            <button class="gnv-prompt-pill" data-prompt="${this.escapeHtml(chip)}">
              <span>${this.escapeHtml(chip)}</span>
              <span class="gnv-prompt-arrow">${icons.chevronRight(12)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    }

    let toolbarHtml = '';
    if (steps && steps.length > 0) {
      const stuckBtn = stillStuckLabel
        ? `<button type="button" class="gnv-stuck-chip">${this.escapeHtml(stillStuckLabel)}</button>`
        : '';

      toolbarHtml = `
        <div class="gnv-guide-toolbar">
          <div class="gnv-feedback-group">
            <button type="button" class="gnv-copy-btn">
              ${icons.copy(12)} <span class="gnv-copy-label">${this.escapeHtml(labels.copy)}</span>
            </button>
            <button type="button" class="gnv-feedback-btn gnv-helpful-btn">
              ${icons.thumbsUp(12)} <span>${this.escapeHtml(labels.helpful)}</span>
            </button>
            <button type="button" class="gnv-feedback-btn gnv-notclear-btn">
              ${icons.thumbsDown(12)} <span>${this.escapeHtml(labels.notClear)}</span>
            </button>
          </div>
          ${stuckBtn}
        </div>
      `;
    }

    postFooter.innerHTML = `${suggestionsHtml}${chipsHtml}${toolbarHtml}`;
    containerEl.innerHTML = '';
    containerEl.appendChild(responseCard);
    containerEl.appendChild(postFooter);

    // Wire Post-Footer Interactions
    if (steps && steps.length > 0) {
      const copyBtn = postFooter.querySelector('.gnv-copy-btn');
      copyBtn?.addEventListener('click', async () => {
        const plainSteps = steps
          .map((s, i) => `${i + 1}. ${String(s.action || s.instruction || '').replace(/\*\*/g, '')}`)
          .join('\n');
        const fullText = `${String(reply || '').replace(/\*\*/g, '')}${plainSteps ? `\n\n${plainSteps}` : ''}`.trim();
        await this.copyToClipboard(fullText);
        const labelEl = copyBtn.querySelector('.gnv-copy-label');
        copyBtn.classList.add('gnv-copied');
        if (labelEl) labelEl.textContent = labels.copied;
        setTimeout(() => {
          copyBtn.classList.remove('gnv-copied');
          if (labelEl) labelEl.textContent = labels.copy;
        }, 1800);
      });

      const helpfulBtn = postFooter.querySelector('.gnv-helpful-btn');
      const notClearBtn = postFooter.querySelector('.gnv-notclear-btn');
      const effectiveQuery = query || this.lastQuery;

      helpfulBtn?.addEventListener('click', () => {
        helpfulBtn.classList.add('gnv-active-helpful');
        helpfulBtn.disabled = true;
        if (notClearBtn) notClearBtn.disabled = true;

        this.selfLearner?.recordFeedback({
          query: effectiveQuery,
          tokens: queryTokens,
          targetKey,
          targetLabel: topMatchLabel,
          helpful: true,
        });
      });

      notClearBtn?.addEventListener('click', async () => {
        notClearBtn.classList.add('gnv-active-notclear');
        notClearBtn.disabled = true;
        if (helpfulBtn) helpfulBtn.disabled = true;

        this.selfLearner?.recordFeedback({
          query: effectiveQuery,
          tokens: queryTokens,
          targetKey,
          targetLabel: topMatchLabel,
          helpful: false,
        });

        if (effectiveQuery && targetKey) {
          if (!this.excludedByQuery) {
            this.excludedByQuery = new Map();
          }
          if (!this.excludedByQuery.has(effectiveQuery)) {
            this.excludedByQuery.set(effectiveQuery, new Set());
          }
          this.excludedByQuery.get(effectiveQuery).add(targetKey);
        }

        this.abortActiveGeneration();
        const altGen = { aborted: false, timers: [], intervals: [], onAbort: null };
        this.activeGeneration = altGen;
        this.isAiResponding = true;
        this.setGeneratingState(true);

        const altSlot = this.createThinkingBubble(lang, effectiveQuery || topMatchLabel || 'alternative');
        const scanResult = this.scanner.scanDOM();
        const excludeSet = this.excludedByQuery.get(effectiveQuery) || new Set();
        const altRes = await this.aiClient.ask(
          effectiveQuery || topMatchLabel || 'help',
          scanResult.snapshot,
          this.messages,
          {
            pageTitle: scanResult.pageTitle,
            pageH1: scanResult.pageH1,
            navItems: scanResult.navItems,
            pageSections: scanResult.pageSections,
          },
          lang,
          excludeSet
        );

        if (altGen.aborted) return;

        const introPrefix =
          lang === 'hi'
            ? 'कोई बात नहीं — यह दूसरा विकल्प देखें:'
            : lang === 'hinglish'
              ? 'Koi baat nahi — yeh alternative try karein:'
              : 'No problem — here is an alternative way:';

        if (altRes && altRes.matched && altRes.targetKey !== targetKey && altRes.steps?.length > 0) {
          this.completeThinkingBubble(
            altSlot,
            {
              reply: `${introPrefix} ${altRes.reply}`,
              steps: altRes.steps,
              quickChips: altRes.quickChips,
              suggestions: altRes.suggestions,
              stillStuckLabel: altRes.stillStuckLabel,
              docSource: altRes.docSource || null,
              targetKey: altRes.targetKey || null,
              topMatchLabel: altRes.topMatchLabel || null,
              query: effectiveQuery,
              queryTokens: altRes.queryTokens || [],
              feedbackLabels: altRes.feedbackLabels || null,
              lang: altRes.language || lang,
            },
            { scanCount: scanResult.count, matched: true }
          );
        } else {
          const shownKeys = Array.from(excludeSet);
          const helpRes = this.aiClient.getStuckHelp(effectiveQuery, scanResult.snapshot, lang, shownKeys);
          this.completeThinkingBubble(
            altSlot,
            {
              reply: `${introPrefix} ${helpRes.reply}`,
              suggestions: helpRes.suggestions,
              lang: helpRes.language || lang,
            },
            { scanCount: scanResult.count, matched: false }
          );
        }
      });

      postFooter.querySelector('.gnv-stuck-chip')?.addEventListener('click', () => {
        this.abortActiveGeneration();
        const stuckGen = { aborted: false, timers: [], intervals: [], onAbort: null };
        this.activeGeneration = stuckGen;
        this.isAiResponding = true;
        this.setGeneratingState(true);

        const stuckSlot = this.createThinkingBubble(lang, this.lastQuery || 'help');
        const { snapshot, count } = this.scanner.scanDOM();
        const shownTargets = targetKey ? [targetKey] : steps.map((s) => s.elementLabel).filter(Boolean);
        const helpRes = this.aiClient.getStuckHelp(this.lastQuery, snapshot, lang, shownTargets);
        this.completeThinkingBubble(
          stuckSlot,
          {
            reply: helpRes.reply,
            suggestions: helpRes.suggestions,
            lang: helpRes.language,
          },
          { scanCount: count, matched: false }
        );
      });
    }

    if (suggestions && suggestions.length > 0) {
      postFooter.querySelectorAll('.gnv-suggestion-card').forEach((card) => {
        card.addEventListener('click', () => {
          const idx = parseInt(card.getAttribute('data-suggestion-index'), 10);
          const chosen = suggestions[idx];
          if (!chosen) return;

          const effectiveQuery = query || this.lastQuery;
          const tokens = this.aiClient.localEngine?.tokenize(effectiveQuery, true) || [];
          if (effectiveQuery && chosen.targetKey) {
            this.selfLearner?.recordQueryOutcome({
              query: effectiveQuery,
              tokens,
              matched: true,
              targetKey: chosen.targetKey,
            });
          }

          if (chosen.step) {
            this.abortActiveGeneration();
            const sugGen = { aborted: false, timers: [], intervals: [], onAbort: null };
            this.activeGeneration = sugGen;
            this.isAiResponding = true;
            this.setGeneratingState(true);
            this.userScrolledUp = false;

            this.addUserMessage(chosen.title);
            const chipSlot = this.createThinkingBubble(lang, chosen.title);
            this.completeThinkingBubble(
              chipSlot,
              {
                reply:
                  chosen.guideReply ||
                  (lang === 'hi'
                    ? `**${chosen.spatialHint}** में **${chosen.title}** चुनें।`
                    : lang === 'hinglish'
                      ? `**${chosen.spatialHint}** mein **${chosen.title}** par click karein.`
                      : `Head to **${chosen.title}** in the **${chosen.spatialHint}**.`),
                steps: [chosen.step],
                query: effectiveQuery,
                queryTokens: tokens,
                targetKey: chosen.targetKey || null,
                topMatchLabel: chosen.title,
                lang,
              },
              {
                scanCount: this.scanner?.elementsMap?.size || 1,
                matched: true,
              }
            );
          }
        });
      });
    }

    if (quickChips && quickChips.length > 0) {
      postFooter.querySelectorAll('.gnv-prompt-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          const prompt = btn.getAttribute('data-prompt');
          if (prompt) {
            this.inputEl.value = prompt;
            this.handleUserSubmit();
          }
        });
      });
    }

    // 3. Execute Word-by-Word Streaming (or instant render for headless test flag)
    if (instant || this.isFastTestMode()) {
      streamQueue.forEach((seg) => {
        if (seg.rowEl) seg.rowEl.style.display = '';
        seg.el.innerHTML = this.renderRichTokensSlice(seg.tokens, seg.tokens.length, false);
      });
      postFooter.classList.add('gnv-post-visible');
      return;
    }

    let segIndex = 0;
    let tokIndex = 0;

    const advanceStream = () => {
      if (gen?.aborted) return;

      if (segIndex >= streamQueue.length) {
        postFooter.classList.add('gnv-post-visible');
        this.isAiResponding = false;
        this.setGeneratingState(false);
        this.activeGeneration = null;
        if (_cotSlot && !_cotSlot.userToggled) {
          setTimeout(() => {
            if (_cotSlot && !_cotSlot.userToggled) {
              _cotSlot.accordionEl?.classList.remove('open');
              _cotSlot.cotToggle?.setAttribute('aria-expanded', 'false');
              _cotSlot.chevronEl?.classList.remove('open');
            }
          }, 420);
        }
        this.scrollToBottom(true);
        return;
      }

      const seg = streamQueue[segIndex];
      if (seg.rowEl && seg.rowEl.style.display === 'none') {
        seg.rowEl.style.display = '';
      }

      if (tokIndex >= seg.tokens.length) {
        seg.el.innerHTML = this.renderRichTokensSlice(seg.tokens, seg.tokens.length, false);
        segIndex += 1;
        tokIndex = 0;
        const pauseTid = setTimeout(advanceStream, 48);
        gen?.timers.push(pauseTid);
        return;
      }

      // Advance cleanly by 1 non-whitespace word (including any leading whitespace token)
      tokIndex += 1;
      while (tokIndex < seg.tokens.length && /^\s+$/.test(seg.tokens[tokIndex - 1].text)) {
        tokIndex += 1;
      }

      const isFinalPieceOfAll = segIndex === streamQueue.length - 1 && tokIndex >= seg.tokens.length;
      seg.el.innerHTML = this.renderRichTokensSlice(seg.tokens, tokIndex, !isFinalPieceOfAll);
      this.scrollToBottom(true);

      const wordDelay = 18 + Math.floor(Math.random() * 10); // 18ms-27ms smooth typing
      const tid = setTimeout(advanceStream, wordDelay);
      gen?.timers.push(tid);
    };

    advanceStream();
  }

  showTypingIndicator() {
    return this.createThinkingBubble(this.langMode === 'auto' ? 'en' : this.langMode, this.lastQuery || '');
  }

  hideTypingIndicator() {
    // Handled seamlessly inside completeThinkingBubble
  }

  scrollToBottom(onlyIfFollowing = false) {
    if (!this.messagesContainer) return;
    if (onlyIfFollowing && this.userScrolledUp) return;
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
