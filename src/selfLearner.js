/**
 * gnvia v3.0 Self-Updating & Auto-Learning Engine
 * Persisted 100% in browser localStorage under `gnvia_brain_<siteKey>`:
 * 1. Automatic DOM vocabulary & contextual synonym discovery
 * 2. Query-reformulation auto-learning (implicit feedback within 60 seconds)
 * 3. Reinforcement feedback loop ("Helpful" / "Not clear")
 * 4. Inspection & portability API (getLearningStats, exportBrain, importBrain)
 */

const MAX_SYNONYM_KEYS = 250;
const MAX_SYNONYMS_PER_KEY = 8;
const MAX_FEEDBACK_LOG = 50;
const REFORMULATION_WINDOW_MS = 60000;

export class SelfLearner {
  /**
   * @param {Object} options
   * @param {string} [options.siteKey]
   */
  constructor({ siteKey = 'default-site' } = {}) {
    this.siteKey = siteKey || 'default-site';
    this.storageKey = `gnvia_brain_${this.siteKey}`;
    this.lastWeakQuery = null;

    this.brain = this.createEmptyBrain();
    this.loadFromStorage();
  }

  createEmptyBrain() {
    return {
      version: 3,
      learnedSynonyms: {},
      tokenAffinities: {},
      autoCorrectedQueries: 0,
      helpfulCount: 0,
      notClearCount: 0,
      feedbackLog: [],
    };
  }

  loadFromStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          this.importBrain(raw, false);
        }
      }
    } catch {
      // Ignore storage access issues
    }
  }

  saveToStorage() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(this.storageKey, JSON.stringify(this.brain));
      }
    } catch {
      // Ignore quota errors
    }
  }

  /**
   * Automatically extracts UI labels & headings from live DOM snapshots
   * and pairs co-occurring words as learned contextual synonyms.
   */
  learnFromDom(domSnapshot = []) {
    if (!Array.isArray(domSnapshot) || domSnapshot.length === 0) return 0;

    let additions = 0;
    const tokenizeSimple = (str) =>
      String(str || '')
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097F\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 3);

    const addPair = (a, b) => {
      if (!a || !b || a === b) return;
      const keys = Object.keys(this.brain.learnedSynonyms);
      if (!this.brain.learnedSynonyms[a]) {
        if (keys.length >= MAX_SYNONYM_KEYS) return;
        this.brain.learnedSynonyms[a] = [];
      }
      const list = this.brain.learnedSynonyms[a];
      if (!list.includes(b) && list.length < MAX_SYNONYMS_PER_KEY) {
        list.push(b);
        additions += 1;
      }
    };

    for (const el of domSnapshot) {
      const labelWords = tokenizeSimple((el.label || el.text || '').split('—')[0]);
      const headingWords = tokenizeSimple(el.nearbyHeading || '');

      for (const lw of labelWords.slice(0, 4)) {
        for (const hw of headingWords.slice(0, 3)) {
          addPair(lw, hw);
          addPair(hw, lw);
        }
      }
    }

    if (additions > 0) {
      this.saveToStorage();
    }
    return additions;
  }

  /**
   * Returns learned contextual synonyms for an array of query tokens
   */
  getLearnedSynonyms(tokens = []) {
    const extra = new Set();
    for (const tok of tokens) {
      const syns = this.brain.learnedSynonyms[tok];
      if (Array.isArray(syns)) {
        syns.forEach((s) => extra.add(s));
      }
    }
    return Array.from(extra);
  }

  /**
   * Computes learned affinity score boost for a query's tokens against a candidate targetKey
   */
  getAffinityBoost(tokens = [], targetKey = '') {
    if (!targetKey || !tokens || tokens.length === 0) return 0;
    let total = 0;
    for (const tok of tokens) {
      const key = `${tok}::${targetKey}`;
      const val = this.brain.tokenAffinities[key];
      if (typeof val === 'number') {
        total += val;
      }
    }
    return total;
  }

  /**
   * Adjusts affinity weights between query tokens and a targetKey
   */
  adjustAffinity(tokens = [], targetKey = '', delta = 0) {
    if (!targetKey || !tokens || tokens.length === 0 || !delta) return;
    for (const tok of tokens) {
      const key = `${tok}::${targetKey}`;
      const current = typeof this.brain.tokenAffinities[key] === 'number' ? this.brain.tokenAffinities[key] : 0;
      const next = Math.max(-20, Math.min(40, current + delta));
      this.brain.tokenAffinities[key] = next;
    }
    this.saveToStorage();
  }

  /**
   * Tracks query outcomes and performs automatic Query-Reformulation Learning
   * when a user follows an unhelpful/low-confidence Query A with a successful Query B within 60s.
   */
  recordQueryOutcome({ query = '', tokens = [], matched = false, targetKey = '', timestamp = Date.now() }) {
    if (!matched || !targetKey) {
      this.lastWeakQuery = {
        query,
        tokens: [...tokens],
        timestamp,
      };
      return false;
    }

    let learnedReformulation = false;
    if (
      this.lastWeakQuery &&
      timestamp - this.lastWeakQuery.timestamp <= REFORMULATION_WINDOW_MS &&
      this.lastWeakQuery.tokens.length > 0 &&
      this.lastWeakQuery.query.toLowerCase() !== String(query).toLowerCase()
    ) {
      this.adjustAffinity(this.lastWeakQuery.tokens, targetKey, 4);
      this.brain.autoCorrectedQueries += 1;
      this.saveToStorage();
      learnedReformulation = true;
    }

    this.lastWeakQuery = null;
    return learnedReformulation;
  }

  /**
   * Explicit user feedback reinforcement ("Helpful" vs "Not clear")
   */
  recordFeedback({ query = '', tokens = [], targetKey = '', targetLabel = '', helpful = true }) {
    if (helpful) {
      this.brain.helpfulCount += 1;
      if (targetKey) {
        this.adjustAffinity(tokens, targetKey, 3);
      }
    } else {
      this.brain.notClearCount += 1;
      if (targetKey) {
        this.adjustAffinity(tokens, targetKey, -4);
      }
      this.brain.feedbackLog.push({
        query,
        targetKey,
        targetLabel,
        helpful: false,
        timestamp: Date.now(),
      });
      if (this.brain.feedbackLog.length > MAX_FEEDBACK_LOG) {
        this.brain.feedbackLog = this.brain.feedbackLog.slice(-MAX_FEEDBACK_LOG);
      }
    }
    this.saveToStorage();
  }

  /**
   * Returns developer inspection stats
   */
  getLearningStats() {
    const learnedSynonymsCount = Object.values(this.brain.learnedSynonyms).reduce(
      (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
      0
    );

    const workflowScores = new Map();
    for (const [compoundKey, weight] of Object.entries(this.brain.tokenAffinities)) {
      if (weight <= 0) continue;
      const parts = compoundKey.split('::');
      const target = parts.slice(1).join('::');
      if (!target) continue;
      workflowScores.set(target, (workflowScores.get(target) || 0) + weight);
    }

    const topWorkflows = Array.from(workflowScores.entries())
      .map(([target, score]) => ({ target, score }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const totalVotes = this.brain.helpfulCount + this.brain.notClearCount;
    const matchAccuracyImprovement =
      totalVotes > 0
        ? Math.round((this.brain.helpfulCount / totalVotes) * 100)
        : this.brain.autoCorrectedQueries > 0
          ? 100
          : 0;

    return {
      learnedSynonymsCount,
      autoCorrectedQueries: this.brain.autoCorrectedQueries,
      helpfulCount: this.brain.helpfulCount,
      notClearCount: this.brain.notClearCount,
      totalAffinities: Object.keys(this.brain.tokenAffinities).length,
      topWorkflows,
      matchAccuracyImprovement,
    };
  }

  /**
   * Exports learned brain state as JSON string
   */
  exportBrain() {
    return JSON.stringify(this.brain, null, 2);
  }

  /**
   * Imports a previously exported JSON brain string or object
   */
  importBrain(jsonOrObj, persist = true) {
    try {
      const parsed = typeof jsonOrObj === 'string' ? JSON.parse(jsonOrObj) : jsonOrObj;
      if (!parsed || typeof parsed !== 'object') return false;

      this.brain = {
        version: 3,
        learnedSynonyms: parsed.learnedSynonyms && typeof parsed.learnedSynonyms === 'object' ? { ...parsed.learnedSynonyms } : {},
        tokenAffinities: parsed.tokenAffinities && typeof parsed.tokenAffinities === 'object' ? { ...parsed.tokenAffinities } : {},
        autoCorrectedQueries: Number(parsed.autoCorrectedQueries) || 0,
        helpfulCount: Number(parsed.helpfulCount) || 0,
        notClearCount: Number(parsed.notClearCount) || 0,
        feedbackLog: Array.isArray(parsed.feedbackLog) ? parsed.feedbackLog.slice(-MAX_FEEDBACK_LOG) : [],
      };
      if (persist) this.saveToStorage();
      return true;
    } catch {
      return false;
    }
  }
}
