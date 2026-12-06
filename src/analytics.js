/**
 * gnvia Stuck-Point Analytics Tracker
 * Records query telemetry in a 100-event ring buffer inside localStorage
 * under `gnvia_insights_<siteKey>`, with optional silent webhook beacon.
 */

const MAX_BUFFER_SIZE = 100;

export class InsightsTracker {
  /**
   * @param {Object} options
   * @param {string} [options.siteKey]
   * @param {string} [options.webhookUrl]
   */
  constructor({ siteKey = 'default-site', webhookUrl = '' } = {}) {
    this.siteKey = siteKey || 'default-site';
    this.webhookUrl = webhookUrl || '';
    this.storageKey = `gnvia_insights_${this.siteKey}`;
    this.memoryEvents = [];
    this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            this.memoryEvents = parsed.slice(-MAX_BUFFER_SIZE);
          }
        }
      }
    } catch {
      // Ignore storage access errors (sandboxed iframes / Node)
    }
  }

  saveToStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify(this.memoryEvents));
      }
    } catch {
      // Ignore quota/sandbox errors
    }
  }

  /**
   * Records a user query + outcome event
   * @param {Object} eventData
   */
  track({
    query = '',
    language = 'en',
    matched = false,
    topMatchLabel = null,
    suggestionsShown = false,
    path = '',
  }) {
    const resolvedPath =
      path ||
      (typeof window !== 'undefined' && window.location
        ? `${window.location.pathname}${window.location.hash}`
        : '/');

    const entry = {
      query: String(query || '').trim(),
      language,
      matched: Boolean(matched),
      topMatchLabel: topMatchLabel || null,
      suggestionsShown: Boolean(suggestionsShown),
      path: resolvedPath,
      timestamp: Date.now(),
    };

    this.memoryEvents.push(entry);
    if (this.memoryEvents.length > MAX_BUFFER_SIZE) {
      this.memoryEvents = this.memoryEvents.slice(-MAX_BUFFER_SIZE);
    }

    this.saveToStorage();
    this.sendWebhook(entry);

    return entry;
  }

  /**
   * Silently sends event telemetry to optional data-webhook-url
   */
  sendWebhook(entry) {
    if (!this.webhookUrl) return;
    const payload = JSON.stringify({
      siteKey: this.siteKey,
      ...entry,
    });

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([payload], { type: 'application/json' });
        const sent = navigator.sendBeacon(this.webhookUrl, blob);
        if (sent) return;
      }

      if (typeof fetch === 'function') {
        fetch(this.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    } catch {
      // Never throw console errors from analytics webhook
    }
  }

  /**
   * Returns aggregated founder insights summary
   * @returns {{ totalQueries: number, matchRate: number, topQueries: Array, stuckQueries: Array, recentEvents: Array }}
   */
  getInsights() {
    const events = [...this.memoryEvents];
    const totalQueries = events.length;

    if (totalQueries === 0) {
      return {
        totalQueries: 0,
        matchRate: 0,
        topQueries: [],
        stuckQueries: [],
        recentEvents: [],
      };
    }

    let matchedCount = 0;
    const queryCounts = new Map();
    const stuckCounts = new Map();

    for (const ev of events) {
      if (ev.matched) matchedCount += 1;

      const qKey = ev.query.toLowerCase();
      if (qKey) {
        const existing = queryCounts.get(qKey) || { query: ev.query, count: 0 };
        existing.count += 1;
        queryCounts.set(qKey, existing);

        if (!ev.matched) {
          const stuck = stuckCounts.get(qKey) || { query: ev.query, count: 0, language: ev.language };
          stuck.count += 1;
          stuckCounts.set(qKey, stuck);
        }
      }
    }

    const matchRate = Math.round((matchedCount / totalQueries) * 100);
    const topQueries = Array.from(queryCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    const stuckQueries = Array.from(stuckCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalQueries,
      matchRate,
      topQueries,
      stuckQueries,
      recentEvents: events.slice().reverse(),
    };
  }
}
