/**
 * gnvia v3.0 — Open-Source & npm Library Entrypoint
 * Supports React, Vue, Next.js, or vanilla ESM imports:
 *   import { Gnvia, initGnvia, loadDocs, getLearningStats } from 'gnvia';
 */

import gnviaInstance from './gnvia.js';
import { DomScanner } from './domScanner.js';
import { LocalEngine } from './localEngine.js';
import { DocsEngine } from './docsEngine.js';
import { SelfLearner } from './selfLearner.js';
import { InsightsTracker } from './analytics.js';
import { AiClient } from './aiClient.js';

export const Gnvia =
  typeof window !== 'undefined' && window.Gnvia
    ? window.Gnvia
    : {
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

export function initGnvia(options = {}) {
  gnviaInstance.init(options);
  return Gnvia;
}

export function loadDocs(markdownOrText, sourceLabel) {
  return gnviaInstance.loadDocs(markdownOrText, sourceLabel);
}

export function getLearningStats() {
  return gnviaInstance.getLearningStats();
}

export function exportBrain() {
  return gnviaInstance.exportBrain();
}

export function importBrain(json) {
  return gnviaInstance.importBrain(json);
}

export {
  DomScanner,
  LocalEngine,
  DocsEngine,
  SelfLearner,
  InsightsTracker,
  AiClient,
};

export default Gnvia;
