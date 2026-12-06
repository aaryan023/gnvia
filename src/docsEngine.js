/**
 * gnvia v3.0 Docs-Aware Knowledge Engine
 * Parses Markdown / llms.txt / JSON / inline <script type="text/gnvia-docs"> into
 * searchable Knowledge Chunks and caches them in localStorage with a content hash
 * so documentation updates are detected and re-indexed automatically.
 */

export class DocsEngine {
  /**
   * @param {Object} options
   * @param {string} [options.siteKey]
   */
  constructor({ siteKey = 'default-site' } = {}) {
    this.siteKey = siteKey || 'default-site';
    this.storageKey = `gnvia_docs_${this.siteKey}`;
    this.chunks = [];
    this.contentHash = '';
    this.loadFromCache();
  }

  /**
   * Lightweight FNV-1a 32-bit hash for change detection
   */
  hashContent(text = '') {
    let hash = 2166136261;
    const str = String(text || '');
    for (let i = 0; i < str.length; i++) {
      hash ^= str.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16);
  }

  loadFromCache() {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem(this.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.chunks)) {
            this.chunks = parsed.chunks;
            this.contentHash = parsed.hash || '';
          }
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }

  saveToCache() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          this.storageKey,
          JSON.stringify({
            hash: this.contentHash,
            chunks: this.chunks,
            updatedAt: Date.now(),
          })
        );
      }
    } catch {
      // Ignore storage quota errors
    }
  }

  /**
   * Loads Markdown, llms.txt, plain text, or JSON docs string/object
   * Re-indexes only when content hash changes.
   */
  loadDocs(input, sourceLabel = 'docs') {
    if (!input) return this.chunks;

    const rawText = typeof input === 'string' ? input.trim() : JSON.stringify(input);
    if (!rawText) return this.chunks;

    const nextHash = this.hashContent(rawText);
    if (nextHash === this.contentHash && this.chunks.length > 0) {
      return this.chunks;
    }

    let parsedChunks = [];
    if (typeof input === 'object' && Array.isArray(input.chunks)) {
      parsedChunks = input.chunks.map((c, idx) => this.normalizeChunk(c, idx, sourceLabel));
    } else if (rawText.startsWith('{') || rawText.startsWith('[')) {
      try {
        const json = JSON.parse(rawText);
        const arr = Array.isArray(json) ? json : Array.isArray(json.chunks) ? json.chunks : [json];
        parsedChunks = arr.map((c, idx) => this.normalizeChunk(c, idx, sourceLabel));
      } catch {
        parsedChunks = this.parseMarkdown(rawText, sourceLabel);
      }
    } else {
      parsedChunks = this.parseMarkdown(rawText, sourceLabel);
    }

    this.chunks = parsedChunks;
    this.contentHash = nextHash;
    this.saveToCache();
    return this.chunks;
  }

  normalizeChunk(c, idx, sourceLabel) {
    const title = String(c.title || `Section ${idx + 1}`).trim();
    const section = String(c.section || title).trim();
    const rawText = String(c.rawText || c.content || c.text || '').trim();
    const steps = Array.isArray(c.steps) ? c.steps.map((s) => String(s).trim()).filter(Boolean) : [];
    const keywords = Array.isArray(c.keywords)
      ? c.keywords.map((k) => String(k).toLowerCase())
      : this.extractKeywords(`${title} ${section} ${rawText}`);

    return {
      id: `doc-${idx + 1}`,
      title,
      section,
      keywords,
      steps,
      rawText,
      source: sourceLabel,
    };
  }

  /**
   * Parses Markdown headings (#, ##, ###), bullet lists, and numbered steps
   * into searchable Knowledge Chunks.
   */
  parseMarkdown(markdownText, sourceLabel = 'docs') {
    const lines = String(markdownText || '').split(/\r?\n/);
    const chunks = [];
    let currentH1 = '';
    let currentTitle = 'Overview';
    let currentLines = [];
    let currentSteps = [];

    const flushChunk = () => {
      const rawText = currentLines.join('\n').trim();
      if (!rawText && currentSteps.length === 0) return;

      const section = currentH1 && currentH1 !== currentTitle ? `${currentH1} > ${currentTitle}` : currentTitle;
      chunks.push({
        id: `doc-${chunks.length + 1}`,
        title: currentTitle,
        section,
        keywords: this.extractKeywords(`${currentTitle} ${section} ${rawText}`),
        steps: [...currentSteps],
        rawText,
        source: sourceLabel,
      });
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);

      if (headingMatch) {
        flushChunk();
        const level = headingMatch[1].length;
        const headingText = headingMatch[2].replace(/[*_`]/g, '').trim();
        if (level === 1) currentH1 = headingText;
        currentTitle = headingText;
        currentLines = [];
        currentSteps = [];
        continue;
      }

      if (!line) continue;

      const numberedMatch = line.match(/^\d+[.)]\s+(.+)$/);
      const bulletMatch = line.match(/^[-*•]\s+(.+)$/);

      if (numberedMatch) {
        const cleanStep = numberedMatch[1].replace(/\*\*/g, '').trim();
        currentSteps.push(cleanStep);
        currentLines.push(cleanStep);
      } else if (bulletMatch) {
        const cleanBullet = bulletMatch[1].replace(/\*\*/g, '').trim();
        currentSteps.push(cleanBullet);
        currentLines.push(cleanBullet);
      } else {
        currentLines.push(line.replace(/\*\*/g, ''));
      }
    }

    flushChunk();
    return chunks;
  }

  extractKeywords(text = '') {
    const words = String(text)
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097F\s-]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2);
    return Array.from(new Set(words)).slice(0, 35);
  }

  /**
   * Loads docs from inline <script type="text/gnvia-docs"> tags & optional data-docs-url
   */
  async autoLoadFromDocument(docsUrl = '') {
    if (typeof document !== 'undefined') {
      const inlineScripts = document.querySelectorAll('script[type="text/gnvia-docs"]');
      if (inlineScripts.length > 0) {
        const combined = Array.from(inlineScripts)
          .map((s) => s.textContent || '')
          .join('\n\n')
          .trim();
        if (combined) {
          this.loadDocs(combined, 'inline-docs');
        }
      }
    }

    if (docsUrl && typeof fetch === 'function') {
      try {
        const res = await fetch(docsUrl);
        if (res.ok) {
          const text = await res.text();
          this.loadDocs(text, docsUrl);
        }
      } catch {
        // Never fail initialization or throw console errors if docs URL is unreachable
      }
    }
  }

  /**
   * Searches parsed Knowledge Chunks against query tokens and expanded synonyms
   */
  search(baseTokens = [], expandedTerms = [], similarityFn = null, limit = 3) {
    if (!this.chunks || this.chunks.length === 0) return [];

    const scored = [];
    for (const chunk of this.chunks) {
      const titleLower = chunk.title.toLowerCase();
      const sectionLower = chunk.section.toLowerCase();
      const rawLower = chunk.rawText.toLowerCase();
      let score = 0;

      for (const tok of baseTokens) {
        if (titleLower.includes(tok)) score += 14;
        else if (sectionLower.includes(tok)) score += 10;
        else if (rawLower.includes(tok)) score += 6;
        else if (typeof similarityFn === 'function') {
          for (const kw of chunk.keywords) {
            const sim = similarityFn(tok, kw);
            if (sim >= 0.78) {
              score += Math.round(sim * 9);
              break;
            }
          }
        }
      }

      for (const term of expandedTerms) {
        if (baseTokens.includes(term)) continue;
        if (titleLower.includes(term)) score += 8;
        else if (rawLower.includes(term)) score += 4;
      }

      if (score > 0) {
        scored.push({ chunk, score });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit);
  }
}
