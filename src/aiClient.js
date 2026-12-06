/**
 * gnvia v3.0 AI Client (Text-First, Docs-Aware, Self-Learning)
 * Operates 100% standalone in-browser using LocalEngine + DocsEngine + SelfLearner.
 * Optional data-api-url or data-dev-key overrides are supported when explicitly provided.
 */

import { LocalEngine } from './localEngine.js';

export class AiClient {
  /**
   * @param {Object} options
   * @param {string} [options.apiUrl]
   * @param {string} [options.siteKey]
   * @param {string} [options.devKey]
   * @param {import('./docsEngine.js').DocsEngine} [options.docsEngine]
   * @param {import('./selfLearner.js').SelfLearner} [options.selfLearner]
   */
  constructor(options = {}) {
    this.apiUrl = options.apiUrl || '';
    this.siteKey = options.siteKey || '';
    this.devKey = options.devKey || '';
    this.docsEngine = options.docsEngine || null;
    this.selfLearner = options.selfLearner || null;
    this.localEngine = new LocalEngine({
      docsEngine: this.docsEngine,
      selfLearner: this.selfLearner,
    });
  }

  getQuickChips(domSnapshot = []) {
    return this.localEngine.generateQuickChips(domSnapshot);
  }

  detectLanguage(query = '') {
    return this.localEngine.detectLanguage(query);
  }

  getStuckHelp(lastQuery = '', domSnapshot = [], lang = 'en', shownTargetKeys = []) {
    return this.localEngine.getStuckHelp(lastQuery, domSnapshot, lang, shownTargetKeys);
  }

  /**
   * Sends user query + DOM snapshot to the optional AI override or LocalEngine
   */
  async ask(prompt, domSnapshot = [], history = [], pageMeta = {}, langOverride = 'auto', excludeTargetKeys = new Set()) {
    const safeExcludes =
      excludeTargetKeys instanceof Set
        ? excludeTargetKeys
        : new Set(Array.isArray(excludeTargetKeys) ? excludeTargetKeys : []);
    const resolvedLang =
      langOverride && langOverride !== 'auto' ? langOverride : this.localEngine.detectLanguage(prompt);

    if (this.apiUrl) {
      try {
        const response = await fetch(this.apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Gnvia-Key': this.siteKey,
          },
          body: JSON.stringify({
            prompt,
            domSnapshot,
            history: history.slice(-6),
            siteKey: this.siteKey,
            language: resolvedLang,
          }),
        });

        if (!response.ok) {
          if (response.status === 403) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || '403 Domain Not Authorized: Host not permitted to use this gnvia key.');
          }
          throw new Error(`API Error (${response.status}): ${response.statusText}`);
        }

        const data = await response.json();
        return this.normalizeAiResponse(data, resolvedLang, prompt);
      } catch (err) {
        console.warn('[gnvia] Optional backend proxy unavailable, using local engine:', err.message);
      }
    }

    if (this.devKey) {
      try {
        return await this.callGeminiDirect(prompt, domSnapshot, history, resolvedLang);
      } catch (err) {
        console.warn('[gnvia] Direct Gemini override failed, using local engine:', err.message);
      }
    }

    return this.localEngine.analyze(prompt, domSnapshot, pageMeta, langOverride, safeExcludes, history);
  }

  async callGeminiDirect(prompt, domSnapshot, history, resolvedLang = 'en') {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.devKey}`;

    const systemInstruction = `You are gnvia — an intelligent, ultra-minimalist text-first website guide and co-pilot.
Respond in the user's language (${resolvedLang === 'hi' ? 'Hindi Devanagari' : resolvedLang === 'hinglish' ? 'Hinglish' : 'English'}).
Output strict JSON with:
{
  "reply": "Short 1-2 line direct summary answer",
  "steps": [
    { "location": "Top Navigation Bar", "elementType": "Button", "elementLabel": "Get Started", "action": "Click Get Started", "outcome": "Opens signup form" }
  ]
}`;

    const simplifiedDom = domSnapshot.map((el) => ({
      label: el.label || el.text,
      heading: el.nearbyHeading,
      role: el.role,
      region: el.region,
      spatialHint: el.spatialHint,
    }));

    const contents = [
      ...history.map((h) => ({
        role: h.role === 'user' ? 'user' : 'model',
        parts: [{ text: typeof h.content === 'string' ? h.content : JSON.stringify(h.content) }],
      })),
      {
        role: 'user',
        parts: [
          {
            text: `User Question: "${prompt}"\n\nVisible Page Controls:\n${JSON.stringify(simplifiedDom)}`,
          },
        ],
      },
    ];

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: systemInstruction }] },
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Gemini API returned ${res.status}`);
    }

    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) throw new Error('Empty response from Gemini 2.5 Flash');

    const parsed = JSON.parse(rawText);
    return this.normalizeAiResponse(parsed, resolvedLang, prompt);
  }

  normalizeAiResponse(data, language = 'en', prompt = '') {
    const reply = data.reply || "Here's your step-by-step guide:";
    const steps = Array.isArray(data.steps)
      ? data.steps.map((s, idx) => ({
          stepNumber: idx + 1,
          source: s.source || 'dom',
          targetKey: String(s.elementLabel || s.instruction || '').toLowerCase(),
          location: String(s.location || s.spatialHint || 'Page'),
          elementType: String(s.elementType || 'Control'),
          elementLabel: String(s.elementLabel || s.instruction || 'Action'),
          action: String(s.action || s.instruction || ''),
          outcome: String(s.outcome || ''),
          instruction: String(s.action || s.instruction || ''),
        }))
      : [];
    const quickChips = Array.isArray(data.quickChips) ? data.quickChips.map(String) : undefined;
    const suggestions = Array.isArray(data.suggestions) ? data.suggestions : undefined;

    return {
      language,
      queryTokens: this.localEngine.tokenize(prompt, true),
      targetKey: steps[0]?.targetKey || '',
      reply,
      steps,
      quickChips,
      suggestions,
      matched: steps.length > 0,
      topMatchLabel: steps[0]?.elementLabel || null,
      suggestionsShown: Boolean(suggestions?.length || quickChips?.length),
      feedbackLabels: {
        helpful: language === 'hi' ? 'मददगार' : 'Helpful',
        notClear: language === 'hi' ? 'स्पष्ट नहीं' : 'Not clear',
        copy: language === 'hi' ? 'गाइड कॉपी करें' : 'Copy Guide',
        copied: language === 'hi' ? 'कॉपी हो गया!' : 'Copied!',
      },
    };
  }
}
