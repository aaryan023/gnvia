/**
 * gnvia Design System & Styles
 * Pure light mode, Apple-inspired minimal surfaces, crisp slate typography,
 * Cobalt Blue (#2563EB), Periwinkle (#6366F1), and Coral-Red (#F43F5E) accents.
 * Strictly no black backgrounds, no green colors, no heavy neon gradients.
 */

export const gnviaStyles = `
/* CSS Reset & Variables inside Shadow Root */
:host {
  --gnv-font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --gnv-bg: #FFFFFF;
  --gnv-surface: #F5F5F7;
  --gnv-surface-hover: #EBEBEF;
  --gnv-surface-active: #E1E1E6;
  --gnv-border: #E5E7EB;
  --gnv-border-subtle: #F0F0F3;
  --gnv-text-primary: #1D1D1F;
  --gnv-text-secondary: #6E6E73;
  --gnv-text-tertiary: #86868B;
  
  --gnv-cobalt: #1954C5;
  --gnv-cobalt-bright: #2563EB;
  --gnv-cobalt-light: #EFF6FF;
  --gnv-cobalt-hover: #1546A8;
  --gnv-periwinkle: #8B9FF1;
  --gnv-periwinkle-deep: #6366F1;
  --gnv-periwinkle-light: #EEF2FF;
  --gnv-coral: #FF5449;
  --gnv-coral-light: #FFF1F0;
  --cot-duration: 2.4s;

  --gnv-shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --gnv-shadow-md: 0 4px 16px -2px rgba(29, 29, 31, 0.08), 0 2px 6px -1px rgba(29, 29, 31, 0.04);
  --gnv-shadow-lg: 0 12px 36px -4px rgba(29, 29, 31, 0.12), 0 4px 12px -2px rgba(29, 29, 31, 0.06);
  --gnv-shadow-pill: 0 4px 20px rgba(37, 99, 235, 0.14), 0 1px 4px rgba(0, 0, 0, 0.04);

  --gnv-panel-width: 390px;
  --gnv-sheet-height: 60vh;
  --gnv-radius-sm: 6px;
  --gnv-radius-md: 10px;
  --gnv-radius-lg: 16px;
  --gnv-radius-full: 9999px;

  font-family: var(--gnv-font);
  color: var(--gnv-text-primary);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

/* ==========================================================================
   FLOATING LAUNCHER PILL BUTTON
   ========================================================================== */
.gnv-launcher {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 2147483640;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 18px 10px 12px;
  background: var(--gnv-bg);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-full);
  box-shadow: var(--gnv-shadow-pill);
  cursor: pointer;
  transition: all 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  user-select: none;
  text-decoration: none;
}

.gnv-launcher:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 26px rgba(37, 99, 235, 0.20), 0 2px 6px rgba(0, 0, 0, 0.06);
  border-color: #D1D5DB;
}

.gnv-launcher:active {
  transform: translateY(0);
}

.gnv-launcher-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
}

.gnv-logo-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  mix-blend-mode: multiply;
  user-select: none;
  pointer-events: none;
}

.gnv-launcher-label {
  font-size: 13.5px;
  font-weight: 590;
  letter-spacing: -0.01em;
  color: var(--gnv-text-primary);
}

.gnv-launcher-shortcut {
  font-size: 11px;
  font-weight: 500;
  color: var(--gnv-text-tertiary);
  background: var(--gnv-surface);
  padding: 2px 6px;
  border-radius: 4px;
  border: 1px solid var(--gnv-border-subtle);
  letter-spacing: 0.02em;
}

/* Launcher hidden when panel is open */
.gnv-launcher.gnv-hidden {
  opacity: 0;
  pointer-events: none;
  transform: scale(0.9) translateY(10px);
}

/* ==========================================================================
   SIDE PANEL (PUSH LAYOUT)
   ========================================================================== */
.gnv-panel {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: var(--gnv-panel-width);
  background: var(--gnv-bg);
  border-left: 1px solid var(--gnv-border);
  box-shadow: var(--gnv-shadow-lg);
  z-index: 2147483641;
  display: flex;
  flex-direction: column;
  transform: translateX(100%);
  transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), width 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
}

.gnv-panel.gnv-open {
  transform: translateX(0);
}

.gnv-panel.gnv-resizing {
  transition: none !important;
  user-select: none;
}

/* Left-Edge Drag Resize Handle (Desktop) */
.gnv-resize-handle {
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 6px;
  cursor: ew-resize;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
}

.gnv-resize-grip {
  width: 3px;
  height: 36px;
  border-radius: var(--gnv-radius-full);
  background: #D1D5DB;
  opacity: 0.7;
  transition: all 0.15s ease;
}

.gnv-resize-handle:hover .gnv-resize-grip,
.gnv-panel.gnv-resizing .gnv-resize-grip {
  background: var(--gnv-cobalt);
  height: 52px;
  opacity: 1;
}

/* Top Drag Handle (Mobile Bottom Sheet) */
.gnv-sheet-handle {
  display: none;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 16px;
  cursor: ns-resize;
  z-index: 20;
  align-items: center;
  justify-content: center;
  touch-action: none;
}

.gnv-sheet-grip {
  width: 38px;
  height: 4px;
  border-radius: var(--gnv-radius-full);
  background: #D1D5DB;
  transition: background 0.15s ease, width 0.15s ease;
}

.gnv-sheet-handle:hover .gnv-sheet-grip,
.gnv-panel.gnv-resizing .gnv-sheet-grip {
  background: var(--gnv-cobalt);
  width: 48px;
}

/* Panel Header */
.gnv-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 16px;
  background: var(--gnv-bg);
  border-bottom: 1px solid var(--gnv-border);
  flex-shrink: 0;
}

.gnv-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.gnv-brand-icon {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.gnv-brand-text {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--gnv-text-primary);
}

/* Compact Trilingual Selector Pill */
.gnv-lang-switch {
  display: inline-flex;
  align-items: center;
  background: var(--gnv-surface);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-full);
  padding: 2px;
  gap: 1px;
}

.gnv-lang-btn {
  border: none;
  background: transparent;
  color: var(--gnv-text-secondary);
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 550;
  padding: 3px 6px;
  border-radius: var(--gnv-radius-full);
  cursor: pointer;
  transition: all 0.15s ease;
  line-height: 1.2;
}

.gnv-lang-btn:hover {
  color: var(--gnv-text-primary);
}

.gnv-lang-btn.gnv-active {
  background: var(--gnv-bg);
  color: var(--gnv-cobalt);
  box-shadow: var(--gnv-shadow-sm);
  font-weight: 620;
}

.gnv-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 550;
  border-radius: var(--gnv-radius-full);
  background: var(--gnv-cobalt-light);
  color: var(--gnv-cobalt);
}

.gnv-status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gnv-cobalt);
  animation: gnvPulse 2.4s infinite ease-in-out;
}

.gnv-header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.gnv-btn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  border-radius: var(--gnv-radius-md);
  color: var(--gnv-text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.gnv-btn-icon:hover {
  background: var(--gnv-surface);
  color: var(--gnv-text-primary);
}

/* Live Context Scanner Bar */
.gnv-context-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 18px;
  background: var(--gnv-surface);
  border-bottom: 1px solid var(--gnv-border);
  font-size: 12px;
  color: var(--gnv-text-secondary);
  flex-shrink: 0;
}

.gnv-scanner-info {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gnv-scanner-icon {
  width: 14px;
  height: 14px;
  color: var(--gnv-periwinkle);
  flex-shrink: 0;
}

.gnv-rescan-btn {
  background: transparent;
  border: none;
  font-size: 11.5px;
  font-weight: 550;
  color: var(--gnv-cobalt);
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 4px;
  transition: background 0.15s ease;
  display: flex;
  align-items: center;
  gap: 4px;
}

.gnv-rescan-btn:hover {
  background: var(--gnv-cobalt-light);
}

/* Panel Body & Chat Stream */
.gnv-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  scroll-behavior: smooth;
}

.gnv-body::-webkit-scrollbar {
  width: 6px;
}

.gnv-body::-webkit-scrollbar-track {
  background: transparent;
}

.gnv-body::-webkit-scrollbar-thumb {
  background: #D1D5DB;
  border-radius: 3px;
}

/* Welcome Card */
.gnv-welcome {
  background: var(--gnv-surface);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-lg);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.gnv-welcome-title {
  font-size: 14.5px;
  font-weight: 620;
  letter-spacing: -0.01em;
  color: var(--gnv-text-primary);
  display: flex;
  align-items: center;
  gap: 8px;
}

.gnv-welcome-desc {
  font-size: 13px;
  line-height: 1.45;
  color: var(--gnv-text-secondary);
}

.gnv-quick-prompts {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 4px;
}

.gnv-prompt-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 12px;
  background: var(--gnv-bg);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-md);
  font-size: 12.5px;
  font-weight: 520;
  color: var(--gnv-text-primary);
  cursor: pointer;
  transition: all 0.18s ease;
  text-align: left;
}

.gnv-prompt-pill:hover {
  border-color: var(--gnv-cobalt);
  background: var(--gnv-cobalt-light);
  color: var(--gnv-cobalt);
  transform: translateX(2px);
}

.gnv-prompt-arrow {
  color: var(--gnv-text-tertiary);
  transition: transform 0.18s ease;
}

.gnv-prompt-pill:hover .gnv-prompt-arrow {
  color: var(--gnv-cobalt);
  transform: translateX(2px);
}

/* Chat Messages */
.gnv-message {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 100%;
  animation: gnvFadeIn 0.2s ease-out;
}

.gnv-message.gnv-user {
  align-self: flex-end;
  max-width: 86%;
}

.gnv-message.gnv-ai {
  align-self: flex-start;
  width: 100%;
}

.gnv-bubble {
  padding: 12px 14px;
  font-size: 13.5px;
  line-height: 1.48;
  word-break: break-word;
}

.gnv-user .gnv-bubble {
  background: var(--gnv-surface);
  color: var(--gnv-text-primary);
  border: 1px solid var(--gnv-border);
  border-radius: 14px 14px 4px 14px;
  font-weight: 480;
}

.gnv-ai .gnv-bubble {
  background: transparent;
  color: var(--gnv-text-primary);
  border: none;
  padding: 0;
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

/* ==========================================================================
   CHAIN OF THOUGHT (CoT) THINKING ACCORDION & STAGGERED 3-PART LOADER
   ========================================================================== */
.gnv-cot-box {
  border: 1px solid #E5E7EB;
  border-radius: 16px;
  background: #F8FAFC;
  overflow: hidden;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.gnv-cot-toggle {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  font-family: var(--gnv-font);
  transition: background 0.16s ease;
}

.gnv-cot-toggle:hover {
  background: rgba(226, 232, 240, 0.45);
}

.gnv-cot-header-left {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
}

.cot-svg {
  width: 26px;
  height: 22px;
  flex-shrink: 0;
  overflow: visible;
}

.cot-svg .cot-part {
  transform-box: fill-box;
  transform-origin: center;
  will-change: transform, opacity, filter;
}

.cot-svg .cot-ripple {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
}

.preset-flow .cot-part-1 {
  animation: cotFlowPill1 var(--cot-duration) cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.preset-flow .cot-part-2 {
  animation: cotFlowPill2 var(--cot-duration) cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.preset-flow .cot-part-3 {
  animation: cotFlowDot var(--cot-duration) cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

.preset-flow .cot-ripple {
  animation: cotFlowRipple var(--cot-duration) cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

.cot-svg.cot-done .cot-part {
  animation: none !important;
  opacity: 1 !important;
  transform: none !important;
  filter: none !important;
}

.cot-svg.cot-done .cot-ripple {
  animation: none !important;
  opacity: 0 !important;
}

.gnv-cot-status {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.01em;
  color: #475569;
  font-variant-numeric: tabular-nums;
}

.shimmer-text {
  background: linear-gradient(
    90deg,
    #475569 0%,
    #8B9FF1 35%,
    #1954C5 50%,
    #FF5449 65%,
    #475569 100%
  );
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shimmerMove 2.4s linear infinite;
}

.gnv-cot-chevron {
  width: 15px;
  height: 15px;
  color: #94A3B8;
  flex-shrink: 0;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.gnv-cot-chevron.open {
  transform: rotate(180deg);
}

.accordion-content {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.accordion-content.open {
  grid-template-rows: 1fr;
}

.accordion-inner {
  overflow: hidden;
}

.gnv-cot-trace {
  padding: 10px 14px 12px 14px;
  border-top: 1px solid #E5E7EB;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 11.5px;
  line-height: 1.6;
  color: #64748B;
}

.thought-line {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.thought-line.visible {
  opacity: 1;
  transform: translateY(0);
}

.gnv-thought-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}

.gnv-thought-dot-1 { background: #8B9FF1; }
.gnv-thought-dot-2 { background: #1954C5; }
.gnv-thought-dot-3 { background: #1954C5; }
.gnv-thought-dot-4 { background: #FF5449; }

.gnv-thought-final {
  color: #1D1D1F;
  font-weight: 600;
}

/* ==========================================================================
   CLEAN CONVERSATIONAL RESPONSE CARD & STREAMING TEXT
   ========================================================================== */
.gnv-answer-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: opacity 0.32s ease, transform 0.32s ease;
}

.gnv-answer-body.gnv-answer-pending {
  display: none;
  opacity: 0;
  transform: translateY(4px);
}

.gnv-answer-body.gnv-answer-ready {
  display: flex;
  opacity: 1;
  transform: translateY(0);
}

.gnv-response-card {
  background: #FFFFFF;
  border: 1px solid #EEF0F4;
  border-radius: 16px;
  padding: 16px;
  color: #4B5563;
  box-shadow: var(--gnv-shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.gnv-response-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.gnv-doc-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: var(--gnv-radius-full);
  background: var(--gnv-periwinkle-light);
  color: var(--gnv-cobalt);
  border: 1px solid rgba(139, 159, 241, 0.35);
  font-size: 10.5px;
  font-weight: 600;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.gnv-stream-lead {
  font-size: 13.5px;
  line-height: 1.62;
  color: #4B5563;
  font-weight: 420;
}

.gnv-stream-lead strong {
  color: #1D1D1F;
  font-weight: 600;
}

.gnv-stream-steps {
  margin-top: 2px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 0;
  list-style: none;
}

.gnv-stream-step {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13.5px;
  line-height: 1.58;
  color: #4B5563;
}

.gnv-stream-step-num {
  color: #1954C5;
  font-weight: 650;
  flex-shrink: 0;
  min-width: 16px;
}

.gnv-stream-step-text strong {
  color: #1D1D1F;
  font-weight: 600;
}

.gnv-stream-cursor {
  display: inline-block;
  color: #1954C5;
  font-weight: 700;
  margin-left: 1px;
  animation: gnvCursorBlink 0.75s steps(2, start) infinite;
}

/* Post-Stream Fade-In Footer (Utility Actions & Follow-up Chips) */
.gnv-post-footer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0;
  transform: translateY(4px);
  pointer-events: none;
  transition: opacity 0.38s ease, transform 0.38s ease;
}

.gnv-post-footer.gnv-post-visible {
  opacity: 1;
  transform: translateY(0);
  pointer-events: auto;
}

.gnv-guide-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  padding: 2px 2px 0 2px;
}

.gnv-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  background: var(--gnv-bg);
  color: var(--gnv-text-secondary);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-full);
  font-size: 11.5px;
  font-weight: 560;
  cursor: pointer;
  transition: all 0.15s ease;
}

.gnv-copy-btn:hover {
  border-color: var(--gnv-cobalt);
  color: var(--gnv-cobalt);
  background: var(--gnv-cobalt-light);
}

.gnv-copy-btn.gnv-copied {
  border-color: var(--gnv-cobalt);
  background: var(--gnv-cobalt);
  color: #FFFFFF;
}

.gnv-feedback-group {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.gnv-feedback-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  background: var(--gnv-bg);
  color: var(--gnv-text-secondary);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-full);
  font-size: 11.5px;
  font-weight: 560;
  cursor: pointer;
  transition: all 0.15s ease;
}

.gnv-feedback-btn:hover:not(:disabled) {
  border-color: var(--gnv-text-tertiary);
  color: var(--gnv-text-primary);
  background: var(--gnv-surface-hover);
}

.gnv-feedback-btn:disabled {
  cursor: default;
  opacity: 0.72;
}

.gnv-feedback-btn.gnv-active-helpful {
  background: var(--gnv-cobalt-light);
  color: var(--gnv-cobalt);
  border-color: var(--gnv-cobalt);
  opacity: 1;
}

.gnv-feedback-btn.gnv-active-notclear {
  background: var(--gnv-coral-light);
  color: var(--gnv-coral);
  border-color: var(--gnv-coral);
  opacity: 1;
}

/* Typing / Loading Indicator */
.gnv-typing-indicator {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 10px 14px;
  background: var(--gnv-surface);
  border: 1px solid var(--gnv-border);
  border-radius: 14px;
  width: fit-content;
}

.gnv-typing-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gnv-text-tertiary);
  animation: gnvTypingBounce 1.3s infinite ease-in-out;
}

.gnv-typing-dot:nth-child(2) { animation-delay: 0.18s; }
.gnv-typing-dot:nth-child(3) { animation-delay: 0.36s; }

/* Panel Footer & Input */
.gnv-footer {
  padding: 14px 18px 18px 18px;
  background: var(--gnv-bg);
  border-top: 1px solid var(--gnv-border);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gnv-input-wrapper {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: var(--gnv-surface);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-lg);
  padding: 7px 7px 7px 14px;
  transition: border-color 0.18s ease, background 0.18s ease, box-shadow 0.18s ease;
}

.gnv-input-wrapper:focus-within {
  background: var(--gnv-bg);
  border-color: var(--gnv-cobalt);
  box-shadow: 0 0 0 3px rgba(25, 84, 197, 0.12);
}

.gnv-input {
  flex: 1;
  border: none;
  background: transparent;
  font-family: inherit;
  font-size: 13.5px;
  line-height: 1.45;
  min-height: 22px;
  max-height: 112px;
  resize: none;
  overflow-y: auto;
  padding: 3px 0;
  color: var(--gnv-text-primary);
  outline: none;
}

.gnv-input::placeholder {
  color: var(--gnv-text-tertiary);
}

.gnv-send-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--gnv-cobalt);
  color: #FFFFFF;
  border: none;
  cursor: pointer;
  transition: all 0.18s ease;
  flex-shrink: 0;
}

.gnv-send-btn:hover:not(:disabled) {
  background: var(--gnv-cobalt-hover);
  transform: scale(1.05);
}

.gnv-send-btn:disabled {
  background: #E5E7EB;
  color: #9CA3AF;
  cursor: not-allowed;
  transform: none;
}

.gnv-send-btn.gnv-stop-mode {
  background: rgba(255, 84, 73, 0.12);
  color: #FF5449;
  border: 1px solid rgba(255, 84, 73, 0.32);
}

.gnv-send-btn.gnv-stop-mode:hover {
  background: rgba(255, 84, 73, 0.2);
  transform: scale(1.05);
}

/* Voice Microphone Button (Zero-API Web Speech) */
.gnv-mic-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: transparent;
  color: var(--gnv-text-secondary);
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.18s ease;
  flex-shrink: 0;
}

.gnv-mic-btn:hover {
  background: var(--gnv-surface-hover);
  color: var(--gnv-text-primary);
}

.gnv-mic-btn.gnv-listening {
  background: var(--gnv-coral-light);
  color: var(--gnv-coral);
  border-color: var(--gnv-coral);
  animation: gnvMicPulse 1.4s infinite ease-out;
}

/* Smart Suggestion Cards & Still Stuck Chip */
.gnv-suggestions-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.gnv-suggestion-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 11px 13px;
  background: #FAFBFD;
  border: 1px solid var(--gnv-border);
  border-radius: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);
}

.gnv-suggestion-card:hover {
  background: var(--gnv-cobalt-light);
  border-color: var(--gnv-cobalt);
  transform: translateX(2px);
}

.gnv-suggestion-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  flex: 1;
  min-width: 0;
}

.gnv-suggestion-kicker {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 10.5px;
  font-weight: 650;
  color: var(--gnv-cobalt);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.gnv-suggestion-title {
  font-size: 13px;
  font-weight: 620;
  color: var(--gnv-text-primary);
}

.gnv-suggestion-card:hover .gnv-suggestion-title {
  color: var(--gnv-cobalt);
}

.gnv-suggestion-hint {
  font-size: 11.5px;
  color: var(--gnv-text-secondary);
  line-height: 1.4;
}

.gnv-stuck-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.gnv-stuck-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--gnv-surface);
  border: 1px solid var(--gnv-border);
  border-radius: var(--gnv-radius-full);
  font-size: 11px;
  font-weight: 550;
  color: var(--gnv-text-secondary);
  cursor: pointer;
  transition: all 0.15s ease;
}

.gnv-stuck-chip:hover {
  background: var(--gnv-coral-light);
  border-color: var(--gnv-coral);
  color: var(--gnv-coral);
}

.gnv-footer-hints {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 4px;
  font-size: 11px;
  color: var(--gnv-text-tertiary);
}

/* ==========================================================================
   ANIMATIONS & KEYFRAMES
   ========================================================================== */
@keyframes gnvPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.85); }
}

@keyframes gnvFadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes gnvTypingBounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-5px); }
}

@keyframes gnvMicPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(255, 84, 73, 0.45);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(255, 84, 73, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(255, 84, 73, 0);
  }
}

@keyframes cotFlowPill1 {
  0%   { opacity: 0.32; transform: translate(-8px, 8px) scale(0.92); }
  18%  { opacity: 1;    transform: translate(0px, 0px) scale(1.04); }
  32%  { opacity: 1;    transform: translate(0px, 0px) scale(1); }
  82%  { opacity: 0.85; transform: translate(0px, 0px) scale(1); }
  100% { opacity: 0.32; transform: translate(-8px, 8px) scale(0.92); }
}

@keyframes cotFlowPill2 {
  0%, 22% { opacity: 0.25; transform: translate(-8px, 8px) scale(0.92); }
  44%     { opacity: 1;    transform: translate(0px, 0px) scale(1.05); }
  58%     { opacity: 1;    transform: translate(0px, 0px) scale(1); }
  85%     { opacity: 0.85; transform: translate(0px, 0px) scale(1); }
  100%    { opacity: 0.25; transform: translate(-8px, 8px) scale(0.92); }
}

@keyframes cotFlowDot {
  0%, 48% { opacity: 0.2; transform: scale(0.75); filter: drop-shadow(0 0 0 rgba(255, 85, 74, 0)); }
  66%     { opacity: 1;   transform: scale(1.18); filter: drop-shadow(0 0 12px rgba(255, 85, 74, 0.65)); }
  78%     { opacity: 1;   transform: scale(1);    filter: drop-shadow(0 0 6px rgba(255, 85, 74, 0.35)); }
  92%     { opacity: 0.9; transform: scale(1);    filter: drop-shadow(0 0 0 rgba(255, 85, 74, 0)); }
  100%    { opacity: 0.2; transform: scale(0.75); filter: drop-shadow(0 0 0 rgba(255, 85, 74, 0)); }
}

@keyframes cotFlowRipple {
  0%, 56% { opacity: 0; transform: scale(0.9); stroke-width: 3; }
  66%     { opacity: 0.65; transform: scale(1.15); stroke-width: 2.5; }
  88%     { opacity: 0; transform: scale(2.15); stroke-width: 0.5; }
  100%    { opacity: 0; transform: scale(2.15); }
}

@keyframes shimmerMove {
  0%   { background-position: 200% center; }
  100% { background-position: -200% center; }
}

@keyframes gnvCursorBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0; }
}

/* ==========================================================================
   RESPONSIVE DESIGN (MOBILE BOTTOM SHEET < 640px)
   ========================================================================== */
@media (max-width: 639px) {
  .gnv-panel {
    top: auto;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100% !important;
    height: var(--gnv-sheet-height);
    padding-top: 10px;
    border-left: none;
    border-top: 1px solid var(--gnv-border);
    border-radius: 20px 20px 0 0;
    transform: translateY(100%);
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), height 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .gnv-panel.gnv-open {
    transform: translateY(0);
  }

  .gnv-resize-handle {
    display: none;
  }

  .gnv-sheet-handle {
    display: flex;
  }
}
`;
