/**
 * gnvia Dynamic SPA & Complex SaaS DOM Scanner
 * - Watches dynamic DOM mutations (React/Next/Vue modals, tabs, drawers) & SPA routes
 * - Indexes standard controls AND custom clickable elements (cursor: pointer, role, onclick, data-testid)
 * - Extracts labels from innerText, aria-label, title, placeholder, alt, <label>, and <svg><title>
 * - Detects active overlays/modals/dropdowns and marks elements for priority spotlight boosting
 */

export class DomScanner {
  constructor() {
    this.prefix = 'gnv-';
    this.counter = 0;
    this.elementsMap = new Map();
    this.observer = null;
    this.debounceTimer = null;
    this.routeHooked = false;
    this.onChangeCallback = null;
    this.lastScanMeta = {
      pageTitle: '',
      pageH1: '',
      pageUrl: '',
      navItems: [],
      hasActiveModal: false,
    };
  }

  /**
   * Checks if an element is visible to the user
   */
  isElementVisible(el) {
    if (!el || !(el instanceof HTMLElement)) return false;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;

    const style = window.getComputedStyle(el);
    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.opacity === '0' ||
      style.pointerEvents === 'none'
    ) {
      return false;
    }

    if (el.offsetParent === null && style.position !== 'fixed' && style.position !== 'sticky') {
      return false;
    }

    return true;
  }

  /**
   * Starts a debounced MutationObserver and SPA route watcher for dynamic UI changes
   * @param {(scanResult: Object) => void} onChange
   */
  startObserving(onChange) {
    if (typeof window === 'undefined' || !document.body) return;
    this.onChangeCallback = onChange;

    if (!this.observer && typeof MutationObserver !== 'undefined') {
      this.observer = new MutationObserver((mutations) => {
        // Ignore internal gnvia Shadow DOM host & temporary data-gnvia-id stamps
        const relevant = mutations.some((m) => {
          const target = m.target;
          if (target instanceof Element && (target.closest('#gnvia-root') || target.hasAttribute('data-gnvia-internal'))) {
            return false;
          }
          if (m.type === 'attributes' && m.attributeName === 'data-gnvia-id') {
            return false;
          }
          return true;
        });

        if (!relevant) return;

        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          const result = this.scanDOM();
          if (typeof this.onChangeCallback === 'function') {
            this.onChangeCallback(result);
          }
        }, 250);
      });

      this.observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class', 'hidden', 'aria-hidden', 'aria-expanded', 'open', 'data-state'],
      });
    }

    if (!this.routeHooked) {
      this.routeHooked = true;
      const triggerRouteRescan = () => {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = setTimeout(() => {
          const result = this.scanDOM();
          if (typeof this.onChangeCallback === 'function') {
            this.onChangeCallback(result);
          }
        }, 200);
      };

      window.addEventListener('popstate', triggerRouteRescan);
      window.addEventListener('hashchange', triggerRouteRescan);

      // Wrap history.pushState & history.replaceState safely once for SPA frameworks
      try {
        const origPush = history.pushState;
        const origReplace = history.replaceState;
        if (typeof origPush === 'function' && !origPush.__gnviaHooked) {
          const wrappedPush = function (...args) {
            const ret = origPush.apply(this, args);
            triggerRouteRescan();
            return ret;
          };
          wrappedPush.__gnviaHooked = true;
          history.pushState = wrappedPush;
        }
        if (typeof origReplace === 'function' && !origReplace.__gnviaHooked) {
          const wrappedReplace = function (...args) {
            const ret = origReplace.apply(this, args);
            triggerRouteRescan();
            return ret;
          };
          wrappedReplace.__gnviaHooked = true;
          history.replaceState = wrappedReplace;
        }
      } catch {
        // Ignore read-only history environments
      }
    }
  }

  stopObserving() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    clearTimeout(this.debounceTimer);
  }

  /**
   * Detects active visible overlays, dialogs, modals, or open dropdown menus
   */
  getActiveOverlays() {
    const overlaySelectors = [
      '[role="dialog"]:not([aria-hidden="true"])',
      '[aria-modal="true"]:not([aria-hidden="true"])',
      'dialog[open]',
      '[role="menu"]:not([aria-hidden="true"])',
      '[role="listbox"]:not([aria-hidden="true"])',
      '.modal.show',
      '.modal.open',
      '[data-state="open"][role="dialog"]',
      '[data-state="open"][role="menu"]',
    ].join(', ');

    const overlays = [];
    document.querySelectorAll(overlaySelectors).forEach((el) => {
      if (!el.closest('#gnvia-root') && this.isElementVisible(el)) {
        overlays.push(el);
      }
    });
    return overlays;
  }

  /**
   * Computes normalized region ("navbar", "hero", "form", "pricing", "footer", "modal", or "main")
   * and a friendly spatialHint for UI display.
   */
  computeRegionInfo(el, rect, activeOverlay = null) {
    if (activeOverlay) {
      const modalTitle = activeOverlay.querySelector('h1, h2, h3, h4, [data-title], header')?.innerText?.trim();
      return {
        region: el.closest('form, [role="form"]') ? 'form' : 'modal',
        spatialHint: modalTitle ? `Dialog: ${modalTitle.slice(0, 32)}` : 'Active dialog / popup',
      };
    }

    const docHeight = Math.max(
      document.body.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight
    );
    const winWidth = window.innerWidth;
    const scrollY = window.scrollY;
    const absTop = rect.top + scrollY;
    const centerX = rect.left + rect.width / 2;

    if (el.closest('nav, header, [role="navigation"], .navbar, .nav')) {
      let spatialHint = 'Top navbar';
      if (centerX > winWidth * 0.65) spatialHint = 'Top-right navbar';
      else if (centerX < winWidth * 0.35) spatialHint = 'Top-left navbar';
      return { region: 'navbar', spatialHint };
    }

    if (el.closest('aside, [role="complementary"], .sidebar')) {
      return { region: 'navbar', spatialHint: 'Sidebar navigation' };
    }

    if (el.closest('footer, [role="contentinfo"], .footer') || absTop > docHeight - 220) {
      return { region: 'footer', spatialHint: 'Footer' };
    }

    const pricing = el.closest('.pricing, #pricing, [data-section="pricing"]');
    if (pricing) {
      return { region: 'pricing', spatialHint: 'Pricing section' };
    }

    const form = el.closest('form, [role="form"], .form-card, .settings-card, .signup-card, .contact-card');
    if (form) {
      const heading = form.querySelector('h1, h2, h3, h4, legend')?.innerText?.trim();
      return {
        region: 'form',
        spatialHint: heading ? `Form: ${heading.slice(0, 32)}` : 'Form section',
      };
    }

    const hero = el.closest('.hero, .hero-section, #hero, .banner, [data-section="hero"]');
    if (hero || absTop < 480) {
      let spatialHint = 'Center hero';
      if (centerX < winWidth * 0.4) spatialHint = 'Left hero';
      else if (centerX > winWidth * 0.6) spatialHint = 'Right hero';
      return { region: 'hero', spatialHint };
    }

    const parentSection = el.closest('section, article, [data-section]');
    if (parentSection) {
      const secHeading = parentSection.querySelector('h1, h2, h3')?.innerText?.toLowerCase() || '';
      if (secHeading.includes('pricing') || secHeading.includes('plan')) {
        return { region: 'pricing', spatialHint: 'Pricing section' };
      }
    }

    const vert = absTop < docHeight * 0.35 ? 'upper page' : absTop < docHeight * 0.7 ? 'middle page' : 'lower page';
    const horiz = centerX < winWidth * 0.35 ? 'Left' : centerX > winWidth * 0.65 ? 'Right' : 'Center';
    return { region: 'main', spatialHint: `${horiz} ${vert}` };
  }

  /**
   * Resolves associated <label> text for form controls
   */
  getAssociatedLabelText(el) {
    const parts = [];

    if (el.id) {
      try {
        const explicitLabels = document.querySelectorAll(`label[for="${CSS.escape(el.id)}"]`);
        explicitLabels.forEach((lbl) => {
          const txt = (lbl.innerText || lbl.textContent || '').replace(/\s+/g, ' ').trim();
          if (txt) parts.push(txt);
        });
      } catch {
        // Ignore invalid CSS.escape edge cases
      }
    }

    const wrappingLabel = el.closest('label');
    if (wrappingLabel) {
      const clone = wrappingLabel.cloneNode(true);
      clone.querySelectorAll('input, select, textarea, button').forEach((child) => child.remove());
      const txt = (clone.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt) parts.push(txt);
    }

    const fieldGroup = el.closest('.form-group, .field, .input-group, .toggle-row');
    if (fieldGroup) {
      const groupLabel = fieldGroup.querySelector('label, h4, .form-label');
      if (groupLabel && groupLabel !== wrappingLabel) {
        const txt = (groupLabel.innerText || groupLabel.textContent || '').replace(/\s+/g, ' ').trim();
        if (txt) parts.push(txt);
      }
    }

    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      labelledBy.split(/\s+/).forEach((refId) => {
        const refEl = document.getElementById(refId);
        const txt = refEl ? (refEl.innerText || refEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
        if (txt) parts.push(txt);
      });
    }

    return parts;
  }

  /**
   * Extracts clean, combined human-readable label from innerText, placeholder,
   * aria-label, title, alt, associated <label>, or inner <svg><title>.
   */
  extractLabel(el) {
    const candidates = [];
    const pushUnique = (val) => {
      if (!val || typeof val !== 'string') return;
      const cleaned = val.replace(/\s+/g, ' ').trim();
      if (!cleaned) return;
      const lower = cleaned.toLowerCase();
      if (!candidates.some((c) => c.toLowerCase() === lower)) {
        candidates.push(cleaned);
      }
    };

    this.getAssociatedLabelText(el).forEach(pushUnique);
    pushUnique(el.getAttribute('aria-label'));
    pushUnique(el.getAttribute('title'));
    pushUnique(el.getAttribute('alt'));

    if (el instanceof HTMLInputElement) {
      if (el.type === 'submit' || el.type === 'button' || el.type === 'reset') {
        pushUnique(el.value);
      } else {
        pushUnique(el.placeholder);
      }
      if (candidates.length === 0) {
        pushUnique(el.name || el.id);
      }
    } else if (el instanceof HTMLSelectElement) {
      pushUnique(el.name);
      const selected = el.selectedOptions?.[0]?.text;
      if (selected && candidates.length === 0) {
        pushUnique(selected);
      }
    } else if (el instanceof HTMLTextAreaElement) {
      pushUnique(el.placeholder);
      if (candidates.length === 0) {
        pushUnique(el.name || el.id);
      }
    } else {
      const inner = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
      if (inner) {
        pushUnique(inner.slice(0, 80));
      } else {
        const img = el.querySelector('img[alt]');
        if (img) pushUnique(img.alt);
        const svgTitle = el.querySelector('svg title');
        if (svgTitle) pushUnique(svgTitle.textContent);
      }
    }

    if (candidates.length === 0) {
      const svgTitle = el.querySelector('svg title');
      if (svgTitle) pushUnique(svgTitle.textContent);
    }

    if (candidates.length === 0) {
      const testId = el.getAttribute('data-testid');
      if (testId) pushUnique(testId.replace(/[-_]+/g, ' '));
    }

    if (candidates.length === 0) {
      return el.tagName.toLowerCase();
    }

    return candidates.slice(0, 2).join(' — ').slice(0, 110);
  }

  /**
   * Finds the closest preceding h1/h2/h3 or parent card/section title for an element
   */
  extractNearbyHeading(el, activeOverlay = null) {
    if (activeOverlay) {
      const dialogHeading = activeOverlay.querySelector('h1, h2, h3, h4, [data-title], header');
      if (dialogHeading) {
        const text = (dialogHeading.innerText || dialogHeading.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) return text.slice(0, 80);
      }
    }

    const containerSelectors = [
      '.pricing-card',
      '.card',
      '.settings-card',
      '.form-card',
      'form',
      'fieldset',
      'section',
      'article',
      '.hero-section',
      '.hero',
    ];

    for (const sel of containerSelectors) {
      const parent = el.closest(sel);
      if (parent && !parent.closest('#gnvia-root')) {
        const heading = parent.querySelector('h1, h2, h3, h4, legend, .card-name, .section-title');
        if (heading) {
          const text = (heading.innerText || heading.textContent || '').replace(/\s+/g, ' ').trim();
          if (text) return text.slice(0, 80);
        }
      }
    }

    const allHeadings = Array.from(document.querySelectorAll('h1, h2, h3')).filter(
      (h) => !h.closest('#gnvia-root') && this.isElementVisible(h)
    );

    let closest = '';
    for (const h of allHeadings) {
      const relation = h.compareDocumentPosition(el);
      if (relation & Node.DOCUMENT_POSITION_FOLLOWING) {
        const text = (h.innerText || h.textContent || '').replace(/\s+/g, ' ').trim();
        if (text) closest = text.slice(0, 80);
      }
    }

    return closest;
  }

  /**
   * Determines inputType and whether the element is a fillable form field
   */
  classifyElement(el) {
    const tag = el.tagName;
    const roleAttr = (el.getAttribute('role') || '').toLowerCase();

    if (tag === 'A') {
      return { inputType: 'link', isFormField: false };
    }

    if (tag === 'BUTTON' || roleAttr === 'button') {
      const btnType = (el.getAttribute('type') || '').toLowerCase();
      return {
        inputType: btnType === 'submit' ? 'submit' : 'button',
        isFormField: false,
      };
    }

    if (tag === 'SELECT') {
      return { inputType: 'select', isFormField: true };
    }

    if (tag === 'TEXTAREA') {
      return { inputType: 'textarea', isFormField: true };
    }

    if (tag === 'INPUT') {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      if (type === 'submit' || type === 'button' || type === 'reset' || type === 'image') {
        return { inputType: type === 'submit' ? 'submit' : 'button', isFormField: false };
      }
      return { inputType: type, isFormField: true };
    }

    if (roleAttr === 'checkbox' || roleAttr === 'switch') {
      return { inputType: roleAttr, isFormField: true };
    }

    return {
      inputType: roleAttr || 'button',
      isFormField: false,
    };
  }

  /**
   * Resolves a stable formId for elements belonging to a <form> or input group
   */
  resolveFormId(el, formRegistry = new Map()) {
    const formContainer = el?.closest?.('form, [role="form"], .form-card, .settings-card, .signup-card, .contact-card');
    if (!formContainer) return null;

    if (formRegistry?.has(formContainer)) {
      return formRegistry.get(formContainer);
    }

    const explicitId = formContainer.getAttribute('id') || formContainer.getAttribute('name');
    const assignedId = explicitId ? explicitId.trim() : `gnv-form-${(formRegistry?.size || 0) + 1}`;
    formRegistry?.set(formContainer, assignedId);
    return assignedId;
  }

  /**
   * Collects standard + custom clickable SaaS DOM elements (div/span/li with cursor: pointer, onclick, data-testid)
   */
  collectInteractiveCandidates() {
    const selector = [
      'button:not([disabled])',
      'a[href]',
      'input:not([type="hidden"]):not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[role="button"]',
      '[role="link"]',
      '[role="tab"]',
      '[role="menuitem"]',
      '[role="option"]',
      '[role="switch"]',
      '[role="checkbox"]',
      'summary',
      '[onclick]',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    const seen = new Set();
    const candidates = [];

    document.querySelectorAll(selector).forEach((el) => {
      if (!seen.has(el)) {
        seen.add(el);
        candidates.push(el);
      }
    });

    // Scan custom clickable div/span/li elements (cursor: pointer or data-testid)
    const customNodes = document.querySelectorAll('div, span, li');
    const maxCustomScan = 600;
    let scanned = 0;

    for (const el of customNodes) {
      if (scanned >= maxCustomScan) break;
      scanned += 1;

      if (seen.has(el) || el.closest('#gnvia-root') || el.hasAttribute('data-gnvia-internal')) {
        continue;
      }

      // Skip children nested inside already-interactive controls to prevent duplicates
      if (el.closest('button, a[href], [role="button"], [role="menuitem"], [role="tab"], label, select')) {
        continue;
      }

      const hasTestId = el.hasAttribute('data-testid');
      const style = window.getComputedStyle(el);
      const isPointer = style.cursor === 'pointer';

      if (!isPointer && !hasTestId) continue;

      // Avoid capturing huge container wrappers with cursor: pointer
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      if (rect.width > window.innerWidth * 0.85 && rect.height > 200) continue;

      // For data-testid without cursor: pointer, only include if compact & leaf-like
      if (hasTestId && !isPointer && el.children.length > 3) continue;

      seen.add(el);
      candidates.push(el);
    }

    return candidates;
  }

  /**
   * Scans visible interactive elements on the page and generates the snapshot
   */
  scanDOM() {
    this.counter = 0;
    this.elementsMap.clear();

    const activeOverlays = this.getActiveOverlays();
    const candidates = this.collectInteractiveCandidates();
    const snapshot = [];
    const formRegistry = new WeakMap();

    for (const el of candidates) {
      if (el.closest('#gnvia-root') || el.hasAttribute('data-gnvia-internal')) {
        continue;
      }

      if (!this.isElementVisible(el)) {
        continue;
      }

      const activeOverlay = activeOverlays.find((ov) => ov.contains(el)) || null;
      const inActiveModal = Boolean(activeOverlay);

      this.counter += 1;
      const gnviaId = `${this.prefix}${this.counter}`;
      el.setAttribute('data-gnvia-id', gnviaId);
      this.elementsMap.set(gnviaId, el);

      const rect = el.getBoundingClientRect();
      const label = this.extractLabel(el);
      const nearbyHeading = this.extractNearbyHeading(el, activeOverlay);
      const { region, spatialHint } = this.computeRegionInfo(el, rect, activeOverlay);
      const { inputType, isFormField } = this.classifyElement(el);
      const formId = this.resolveFormId(el, formRegistry);

      const role = el.getAttribute('role') || inputType;

      snapshot.push({
        gnviaId,
        label,
        text: label,
        nearbyHeading,
        tag: el.tagName,
        role,
        region,
        spatialHint,
        isFormField,
        formId,
        inputType,
        inActiveModal,
        bounds: {
          x: Math.round(rect.left),
          y: Math.round(rect.top),
          w: Math.round(rect.width),
          h: Math.round(rect.height),
        },
      });
    }

    const h1El = Array.from(document.querySelectorAll('h1')).find(
      (h) => !h.closest('#gnvia-root') && this.isElementVisible(h)
    );
    const pageH1 = h1El ? (h1El.innerText || h1El.textContent || '').replace(/\s+/g, ' ').trim() : '';
    const navItems = snapshot
      .filter((item) => item.region === 'navbar' && item.label)
      .map((item) => item.label)
      .slice(0, 8);
    const pageSections = this.extractPageSections();

    this.lastScanMeta = {
      pageTitle: document.title || '',
      pageH1,
      pageUrl: window.location.href,
      navItems,
      pageSections,
      hasActiveModal: activeOverlays.length > 0,
    };

    return {
      snapshot,
      count: snapshot.length,
      timestamp: Date.now(),
      pageTitle: this.lastScanMeta.pageTitle,
      pageH1: this.lastScanMeta.pageH1,
      pageUrl: this.lastScanMeta.pageUrl,
      navItems: this.lastScanMeta.navItems,
      pageSections: this.lastScanMeta.pageSections,
      hasActiveModal: this.lastScanMeta.hasActiveModal,
    };
  }

  /**
   * Extracts concise visible section summaries (headings + descriptive copy)
   * so gnvia can answer factual/explanatory questions about page content accurately.
   */
  extractPageSections() {
    const sections = [];
    try {
      const headings = document.querySelectorAll('h1, h2, h3');
      const seenTitles = new Set();

      for (const h of headings) {
        if (sections.length >= 15) break;
        if (!h || h.closest?.('#gnvia-root') || !this.isElementVisible(h)) continue;

        const title = (h.innerText || h.textContent || '').replace(/\s+/g, ' ').trim();
        if (!title || title.length < 3 || title.length > 90) continue;
        const key = title.toLowerCase();
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);

        const container = h.closest?.('section, article, .card, main > div, div');
        let summary = '';
        if (container && container.querySelectorAll) {
          const paras = Array.from(container.querySelectorAll('p, li'));
          const snippets = [];
          for (const p of paras) {
            if (p.closest?.('#gnvia-root')) continue;
            const t = (p.innerText || p.textContent || '').replace(/\s+/g, ' ').trim();
            if (t && t.length >= 18 && t !== title && !snippets.includes(t)) {
              snippets.push(t);
            }
            if (snippets.join(' ').length >= 210) break;
          }
          summary = snippets.join(' ').slice(0, 220).trim();
        }

        sections.push({ title, summary });
      }
    } catch {
      // Safe fallback in minimal DOM environments
    }
    return sections;
  }

  /**
   * Finds the target DOM element for a given gnviaId
   */
  getElementByGnviaId(gnviaId) {
    if (!gnviaId) return null;
    return this.elementsMap.get(gnviaId) || document.querySelector(`[data-gnvia-id="${gnviaId}"]`);
  }

  /**
   * Cleans up all data-gnvia-id attributes from the host page
   */
  clearAll() {
    document.querySelectorAll('[data-gnvia-id]').forEach((el) => {
      el.removeAttribute('data-gnvia-id');
    });
    this.elementsMap.clear();
    this.counter = 0;
  }
}
