this.Gnvia=(function(){"use strict";const ie=`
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
`;class se{constructor(){this.prefix="gnv-",this.counter=0,this.elementsMap=new Map,this.observer=null,this.debounceTimer=null,this.routeHooked=!1,this.onChangeCallback=null,this.lastScanMeta={pageTitle:"",pageH1:"",pageUrl:"",navItems:[],hasActiveModal:!1}}isElementVisible(e){if(!e||!(e instanceof HTMLElement))return!1;const t=e.getBoundingClientRect();if(t.width===0&&t.height===0)return!1;const n=window.getComputedStyle(e);return!(n.display==="none"||n.visibility==="hidden"||n.opacity==="0"||n.pointerEvents==="none"||e.offsetParent===null&&n.position!=="fixed"&&n.position!=="sticky")}startObserving(e){if(!(typeof window>"u"||!document.body)&&(this.onChangeCallback=e,!this.observer&&typeof MutationObserver<"u"&&(this.observer=new MutationObserver(t=>{t.some(o=>{const i=o.target;return!(i instanceof Element&&(i.closest("#gnvia-root")||i.hasAttribute("data-gnvia-internal"))||o.type==="attributes"&&o.attributeName==="data-gnvia-id")})&&(clearTimeout(this.debounceTimer),this.debounceTimer=setTimeout(()=>{const o=this.scanDOM();typeof this.onChangeCallback=="function"&&this.onChangeCallback(o)},250))}),this.observer.observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["style","class","hidden","aria-hidden","aria-expanded","open","data-state"]})),!this.routeHooked)){this.routeHooked=!0;const t=()=>{clearTimeout(this.debounceTimer),this.debounceTimer=setTimeout(()=>{const n=this.scanDOM();typeof this.onChangeCallback=="function"&&this.onChangeCallback(n)},200)};window.addEventListener("popstate",t),window.addEventListener("hashchange",t);try{const n=history.pushState,o=history.replaceState;if(typeof n=="function"&&!n.__gnviaHooked){const i=function(...a){const s=n.apply(this,a);return t(),s};i.__gnviaHooked=!0,history.pushState=i}if(typeof o=="function"&&!o.__gnviaHooked){const i=function(...a){const s=o.apply(this,a);return t(),s};i.__gnviaHooked=!0,history.replaceState=i}}catch{}}}stopObserving(){this.observer&&(this.observer.disconnect(),this.observer=null),clearTimeout(this.debounceTimer)}getActiveOverlays(){const e=['[role="dialog"]:not([aria-hidden="true"])','[aria-modal="true"]:not([aria-hidden="true"])',"dialog[open]",'[role="menu"]:not([aria-hidden="true"])','[role="listbox"]:not([aria-hidden="true"])',".modal.show",".modal.open",'[data-state="open"][role="dialog"]','[data-state="open"][role="menu"]'].join(", "),t=[];return document.querySelectorAll(e).forEach(n=>{!n.closest("#gnvia-root")&&this.isElementVisible(n)&&t.push(n)}),t}computeRegionInfo(e,t,n=null){var f,v,x,y,w,R;if(n){const k=(v=(f=n.querySelector("h1, h2, h3, h4, [data-title], header"))==null?void 0:f.innerText)==null?void 0:v.trim();return{region:e.closest('form, [role="form"]')?"form":"modal",spatialHint:k?`Dialog: ${k.slice(0,32)}`:"Active dialog / popup"}}const o=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight,window.innerHeight),i=window.innerWidth,a=window.scrollY,s=t.top+a,r=t.left+t.width/2;if(e.closest('nav, header, [role="navigation"], .navbar, .nav')){let k="Top navbar";return r>i*.65?k="Top-right navbar":r<i*.35&&(k="Top-left navbar"),{region:"navbar",spatialHint:k}}if(e.closest('aside, [role="complementary"], .sidebar'))return{region:"navbar",spatialHint:"Sidebar navigation"};if(e.closest('footer, [role="contentinfo"], .footer')||s>o-220)return{region:"footer",spatialHint:"Footer"};if(e.closest('.pricing, #pricing, [data-section="pricing"]'))return{region:"pricing",spatialHint:"Pricing section"};const c=e.closest('form, [role="form"], .form-card, .settings-card, .signup-card, .contact-card');if(c){const k=(y=(x=c.querySelector("h1, h2, h3, h4, legend"))==null?void 0:x.innerText)==null?void 0:y.trim();return{region:"form",spatialHint:k?`Form: ${k.slice(0,32)}`:"Form section"}}if(e.closest('.hero, .hero-section, #hero, .banner, [data-section="hero"]')||s<480){let k="Center hero";return r<i*.4?k="Left hero":r>i*.6&&(k="Right hero"),{region:"hero",spatialHint:k}}const d=e.closest("section, article, [data-section]");if(d){const k=((R=(w=d.querySelector("h1, h2, h3"))==null?void 0:w.innerText)==null?void 0:R.toLowerCase())||"";if(k.includes("pricing")||k.includes("plan"))return{region:"pricing",spatialHint:"Pricing section"}}const u=s<o*.35?"upper page":s<o*.7?"middle page":"lower page";return{region:"main",spatialHint:`${r<i*.35?"Left":r>i*.65?"Right":"Center"} ${u}`}}getAssociatedLabelText(e){const t=[];if(e.id)try{document.querySelectorAll(`label[for="${CSS.escape(e.id)}"]`).forEach(s=>{const r=(s.innerText||s.textContent||"").replace(/\s+/g," ").trim();r&&t.push(r)})}catch{}const n=e.closest("label");if(n){const a=n.cloneNode(!0);a.querySelectorAll("input, select, textarea, button").forEach(r=>r.remove());const s=(a.textContent||"").replace(/\s+/g," ").trim();s&&t.push(s)}const o=e.closest(".form-group, .field, .input-group, .toggle-row");if(o){const a=o.querySelector("label, h4, .form-label");if(a&&a!==n){const s=(a.innerText||a.textContent||"").replace(/\s+/g," ").trim();s&&t.push(s)}}const i=e.getAttribute("aria-labelledby");return i&&i.split(/\s+/).forEach(a=>{const s=document.getElementById(a),r=s?(s.innerText||s.textContent||"").replace(/\s+/g," ").trim():"";r&&t.push(r)}),t}extractLabel(e){var o,i;const t=[],n=a=>{if(!a||typeof a!="string")return;const s=a.replace(/\s+/g," ").trim();if(!s)return;const r=s.toLowerCase();t.some(l=>l.toLowerCase()===r)||t.push(s)};if(this.getAssociatedLabelText(e).forEach(n),n(e.getAttribute("aria-label")),n(e.getAttribute("title")),n(e.getAttribute("alt")),e instanceof HTMLInputElement)e.type==="submit"||e.type==="button"||e.type==="reset"?n(e.value):n(e.placeholder),t.length===0&&n(e.name||e.id);else if(e instanceof HTMLSelectElement){n(e.name);const a=(i=(o=e.selectedOptions)==null?void 0:o[0])==null?void 0:i.text;a&&t.length===0&&n(a)}else if(e instanceof HTMLTextAreaElement)n(e.placeholder),t.length===0&&n(e.name||e.id);else{const a=(e.innerText||e.textContent||"").replace(/\s+/g," ").trim();if(a)n(a.slice(0,80));else{const s=e.querySelector("img[alt]");s&&n(s.alt);const r=e.querySelector("svg title");r&&n(r.textContent)}}if(t.length===0){const a=e.querySelector("svg title");a&&n(a.textContent)}if(t.length===0){const a=e.getAttribute("data-testid");a&&n(a.replace(/[-_]+/g," "))}return t.length===0?e.tagName.toLowerCase():t.slice(0,2).join(" — ").slice(0,110)}extractNearbyHeading(e,t=null){if(t){const a=t.querySelector("h1, h2, h3, h4, [data-title], header");if(a){const s=(a.innerText||a.textContent||"").replace(/\s+/g," ").trim();if(s)return s.slice(0,80)}}const n=[".pricing-card",".card",".settings-card",".form-card","form","fieldset","section","article",".hero-section",".hero"];for(const a of n){const s=e.closest(a);if(s&&!s.closest("#gnvia-root")){const r=s.querySelector("h1, h2, h3, h4, legend, .card-name, .section-title");if(r){const l=(r.innerText||r.textContent||"").replace(/\s+/g," ").trim();if(l)return l.slice(0,80)}}}const o=Array.from(document.querySelectorAll("h1, h2, h3")).filter(a=>!a.closest("#gnvia-root")&&this.isElementVisible(a));let i="";for(const a of o)if(a.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING){const r=(a.innerText||a.textContent||"").replace(/\s+/g," ").trim();r&&(i=r.slice(0,80))}return i}classifyElement(e){const t=e.tagName,n=(e.getAttribute("role")||"").toLowerCase();if(t==="A")return{inputType:"link",isFormField:!1};if(t==="BUTTON"||n==="button")return{inputType:(e.getAttribute("type")||"").toLowerCase()==="submit"?"submit":"button",isFormField:!1};if(t==="SELECT")return{inputType:"select",isFormField:!0};if(t==="TEXTAREA")return{inputType:"textarea",isFormField:!0};if(t==="INPUT"){const o=(e.getAttribute("type")||"text").toLowerCase();return o==="submit"||o==="button"||o==="reset"||o==="image"?{inputType:o==="submit"?"submit":"button",isFormField:!1}:{inputType:o,isFormField:!0}}return n==="checkbox"||n==="switch"?{inputType:n,isFormField:!0}:{inputType:n||"button",isFormField:!1}}resolveFormId(e,t=new Map){var a;const n=(a=e==null?void 0:e.closest)==null?void 0:a.call(e,'form, [role="form"], .form-card, .settings-card, .signup-card, .contact-card');if(!n)return null;if(t!=null&&t.has(n))return t.get(n);const o=n.getAttribute("id")||n.getAttribute("name"),i=o?o.trim():`gnv-form-${((t==null?void 0:t.size)||0)+1}`;return t==null||t.set(n,i),i}collectInteractiveCandidates(){const e=["button:not([disabled])","a[href]",'input:not([type="hidden"]):not([disabled])',"select:not([disabled])","textarea:not([disabled])",'[role="button"]','[role="link"]','[role="tab"]','[role="menuitem"]','[role="option"]','[role="switch"]','[role="checkbox"]',"summary","[onclick]",'[tabindex]:not([tabindex="-1"])'].join(", "),t=new Set,n=[];document.querySelectorAll(e).forEach(s=>{t.has(s)||(t.add(s),n.push(s))});const o=document.querySelectorAll("div, span, li"),i=600;let a=0;for(const s of o){if(a>=i)break;if(a+=1,t.has(s)||s.closest("#gnvia-root")||s.hasAttribute("data-gnvia-internal")||s.closest('button, a[href], [role="button"], [role="menuitem"], [role="tab"], label, select'))continue;const r=s.hasAttribute("data-testid"),c=window.getComputedStyle(s).cursor==="pointer";if(!c&&!r)continue;const h=s.getBoundingClientRect();h.width===0||h.height===0||h.width>window.innerWidth*.85&&h.height>200||r&&!c&&s.children.length>3||(t.add(s),n.push(s))}return n}scanDOM(){this.counter=0,this.elementsMap.clear();const e=this.getActiveOverlays(),t=this.collectInteractiveCandidates(),n=[],o=new WeakMap;for(const l of t){if(l.closest("#gnvia-root")||l.hasAttribute("data-gnvia-internal")||!this.isElementVisible(l))continue;const c=e.find(D=>D.contains(l))||null,h=!!c;this.counter+=1;const d=`${this.prefix}${this.counter}`;l.setAttribute("data-gnvia-id",d),this.elementsMap.set(d,l);const u=l.getBoundingClientRect(),p=this.extractLabel(l),f=this.extractNearbyHeading(l,c),{region:v,spatialHint:x}=this.computeRegionInfo(l,u,c),{inputType:y,isFormField:w}=this.classifyElement(l),R=this.resolveFormId(l,o),k=l.getAttribute("role")||y;n.push({gnviaId:d,label:p,text:p,nearbyHeading:f,tag:l.tagName,role:k,region:v,spatialHint:x,isFormField:w,formId:R,inputType:y,inActiveModal:h,bounds:{x:Math.round(u.left),y:Math.round(u.top),w:Math.round(u.width),h:Math.round(u.height)}})}const i=Array.from(document.querySelectorAll("h1")).find(l=>!l.closest("#gnvia-root")&&this.isElementVisible(l)),a=i?(i.innerText||i.textContent||"").replace(/\s+/g," ").trim():"",s=n.filter(l=>l.region==="navbar"&&l.label).map(l=>l.label).slice(0,8),r=this.extractPageSections();return this.lastScanMeta={pageTitle:document.title||"",pageH1:a,pageUrl:window.location.href,navItems:s,pageSections:r,hasActiveModal:e.length>0},{snapshot:n,count:n.length,timestamp:Date.now(),pageTitle:this.lastScanMeta.pageTitle,pageH1:this.lastScanMeta.pageH1,pageUrl:this.lastScanMeta.pageUrl,navItems:this.lastScanMeta.navItems,pageSections:this.lastScanMeta.pageSections,hasActiveModal:this.lastScanMeta.hasActiveModal}}extractPageSections(){var t,n,o;const e=[];try{const i=document.querySelectorAll("h1, h2, h3"),a=new Set;for(const s of i){if(e.length>=15)break;if(!s||(t=s.closest)!=null&&t.call(s,"#gnvia-root")||!this.isElementVisible(s))continue;const r=(s.innerText||s.textContent||"").replace(/\s+/g," ").trim();if(!r||r.length<3||r.length>90)continue;const l=r.toLowerCase();if(a.has(l))continue;a.add(l);const c=(n=s.closest)==null?void 0:n.call(s,"section, article, .card, main > div, div");let h="";if(c&&c.querySelectorAll){const d=Array.from(c.querySelectorAll("p, li")),u=[];for(const p of d){if((o=p.closest)!=null&&o.call(p,"#gnvia-root"))continue;const f=(p.innerText||p.textContent||"").replace(/\s+/g," ").trim();if(f&&f.length>=18&&f!==r&&!u.includes(f)&&u.push(f),u.join(" ").length>=210)break}h=u.join(" ").slice(0,220).trim()}e.push({title:r,summary:h})}}catch{}return e}getElementByGnviaId(e){return e?this.elementsMap.get(e)||document.querySelector(`[data-gnvia-id="${e}"]`):null}clearAll(){document.querySelectorAll("[data-gnvia-id]").forEach(e=>{e.removeAttribute("data-gnvia-id")}),this.elementsMap.clear(),this.counter=0}}class J{constructor({siteKey:e="default-site"}={}){this.siteKey=e||"default-site",this.storageKey=`gnvia_docs_${this.siteKey}`,this.chunks=[],this.contentHash="",this.loadFromCache()}hashContent(e=""){let t=2166136261;const n=String(e||"");for(let o=0;o<n.length;o++)t^=n.charCodeAt(o),t=Math.imul(t,16777619);return(t>>>0).toString(16)}loadFromCache(){try{if(typeof localStorage<"u"){const e=localStorage.getItem(this.storageKey);if(e){const t=JSON.parse(e);t&&Array.isArray(t.chunks)&&(this.chunks=t.chunks,this.contentHash=t.hash||"")}}}catch{}}saveToCache(){try{typeof localStorage<"u"&&localStorage.setItem(this.storageKey,JSON.stringify({hash:this.contentHash,chunks:this.chunks,updatedAt:Date.now()}))}catch{}}loadDocs(e,t="docs"){if(!e)return this.chunks;const n=typeof e=="string"?e.trim():JSON.stringify(e);if(!n)return this.chunks;const o=this.hashContent(n);if(o===this.contentHash&&this.chunks.length>0)return this.chunks;let i=[];if(typeof e=="object"&&Array.isArray(e.chunks))i=e.chunks.map((a,s)=>this.normalizeChunk(a,s,t));else if(n.startsWith("{")||n.startsWith("["))try{const a=JSON.parse(n);i=(Array.isArray(a)?a:Array.isArray(a.chunks)?a.chunks:[a]).map((r,l)=>this.normalizeChunk(r,l,t))}catch{i=this.parseMarkdown(n,t)}else i=this.parseMarkdown(n,t);return this.chunks=i,this.contentHash=o,this.saveToCache(),this.chunks}normalizeChunk(e,t,n){const o=String(e.title||`Section ${t+1}`).trim(),i=String(e.section||o).trim(),a=String(e.rawText||e.content||e.text||"").trim(),s=Array.isArray(e.steps)?e.steps.map(l=>String(l).trim()).filter(Boolean):[],r=Array.isArray(e.keywords)?e.keywords.map(l=>String(l).toLowerCase()):this.extractKeywords(`${o} ${i} ${a}`);return{id:`doc-${t+1}`,title:o,section:i,keywords:r,steps:s,rawText:a,source:n}}parseMarkdown(e,t="docs"){const n=String(e||"").split(/\r?\n/),o=[];let i="",a="Overview",s=[],r=[];const l=()=>{const c=s.join(`
`).trim();if(!c&&r.length===0)return;const h=i&&i!==a?`${i} > ${a}`:a;o.push({id:`doc-${o.length+1}`,title:a,section:h,keywords:this.extractKeywords(`${a} ${h} ${c}`),steps:[...r],rawText:c,source:t})};for(const c of n){const h=c.trim(),d=h.match(/^(#{1,4})\s+(.+)$/);if(d){l();const f=d[1].length,v=d[2].replace(/[*_`]/g,"").trim();f===1&&(i=v),a=v,s=[],r=[];continue}if(!h)continue;const u=h.match(/^\d+[.)]\s+(.+)$/),p=h.match(/^[-*•]\s+(.+)$/);if(u){const f=u[1].replace(/\*\*/g,"").trim();r.push(f),s.push(f)}else if(p){const f=p[1].replace(/\*\*/g,"").trim();r.push(f),s.push(f)}else s.push(h.replace(/\*\*/g,""))}return l(),o}extractKeywords(e=""){const t=String(e).toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s-]/g," ").split(/\s+/).filter(n=>n.length>2);return Array.from(new Set(t)).slice(0,35)}async autoLoadFromDocument(e=""){if(typeof document<"u"){const t=document.querySelectorAll('script[type="text/gnvia-docs"]');if(t.length>0){const n=Array.from(t).map(o=>o.textContent||"").join(`

`).trim();n&&this.loadDocs(n,"inline-docs")}}if(e&&typeof fetch=="function")try{const t=await fetch(e);if(t.ok){const n=await t.text();this.loadDocs(n,e)}}catch{}}search(e=[],t=[],n=null,o=3){if(!this.chunks||this.chunks.length===0)return[];const i=[];for(const a of this.chunks){const s=a.title.toLowerCase(),r=a.section.toLowerCase(),l=a.rawText.toLowerCase();let c=0;for(const h of e)if(s.includes(h))c+=14;else if(r.includes(h))c+=10;else if(l.includes(h))c+=6;else if(typeof n=="function")for(const d of a.keywords){const u=n(h,d);if(u>=.78){c+=Math.round(u*9);break}}for(const h of t)e.includes(h)||(s.includes(h)?c+=8:l.includes(h)&&(c+=4));c>0&&i.push({chunk:a,score:c})}return i.sort((a,s)=>s.score-a.score),i.slice(0,o)}}const oe=250,ae=8,V=50,re=6e4;class le{constructor({siteKey:e="default-site"}={}){this.siteKey=e||"default-site",this.storageKey=`gnvia_brain_${this.siteKey}`,this.lastWeakQuery=null,this.brain=this.createEmptyBrain(),this.loadFromStorage()}createEmptyBrain(){return{version:3,learnedSynonyms:{},tokenAffinities:{},autoCorrectedQueries:0,helpfulCount:0,notClearCount:0,feedbackLog:[]}}loadFromStorage(){try{if(typeof localStorage<"u"){const e=localStorage.getItem(this.storageKey);e&&this.importBrain(e,!1)}}catch{}}saveToStorage(){try{typeof localStorage<"u"&&localStorage.setItem(this.storageKey,JSON.stringify(this.brain))}catch{}}learnFromDom(e=[]){if(!Array.isArray(e)||e.length===0)return 0;let t=0;const n=i=>String(i||"").toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s]/g," ").split(/\s+/).filter(a=>a.length>=3),o=(i,a)=>{if(!i||!a||i===a)return;const s=Object.keys(this.brain.learnedSynonyms);if(!this.brain.learnedSynonyms[i]){if(s.length>=oe)return;this.brain.learnedSynonyms[i]=[]}const r=this.brain.learnedSynonyms[i];!r.includes(a)&&r.length<ae&&(r.push(a),t+=1)};for(const i of e){const a=n((i.label||i.text||"").split("—")[0]),s=n(i.nearbyHeading||"");for(const r of a.slice(0,4))for(const l of s.slice(0,3))o(r,l),o(l,r)}return t>0&&this.saveToStorage(),t}getLearnedSynonyms(e=[]){const t=new Set;for(const n of e){const o=this.brain.learnedSynonyms[n];Array.isArray(o)&&o.forEach(i=>t.add(i))}return Array.from(t)}getAffinityBoost(e=[],t=""){if(!t||!e||e.length===0)return 0;let n=0;for(const o of e){const i=`${o}::${t}`,a=this.brain.tokenAffinities[i];typeof a=="number"&&(n+=a)}return n}adjustAffinity(e=[],t="",n=0){if(!(!t||!e||e.length===0||!n)){for(const o of e){const i=`${o}::${t}`,a=typeof this.brain.tokenAffinities[i]=="number"?this.brain.tokenAffinities[i]:0,s=Math.max(-20,Math.min(40,a+n));this.brain.tokenAffinities[i]=s}this.saveToStorage()}}recordQueryOutcome({query:e="",tokens:t=[],matched:n=!1,targetKey:o="",timestamp:i=Date.now()}){if(!n||!o)return this.lastWeakQuery={query:e,tokens:[...t],timestamp:i},!1;let a=!1;return this.lastWeakQuery&&i-this.lastWeakQuery.timestamp<=re&&this.lastWeakQuery.tokens.length>0&&this.lastWeakQuery.query.toLowerCase()!==String(e).toLowerCase()&&(this.adjustAffinity(this.lastWeakQuery.tokens,o,4),this.brain.autoCorrectedQueries+=1,this.saveToStorage(),a=!0),this.lastWeakQuery=null,a}recordFeedback({query:e="",tokens:t=[],targetKey:n="",targetLabel:o="",helpful:i=!0}){i?(this.brain.helpfulCount+=1,n&&this.adjustAffinity(t,n,3)):(this.brain.notClearCount+=1,n&&this.adjustAffinity(t,n,-4),this.brain.feedbackLog.push({query:e,targetKey:n,targetLabel:o,helpful:!1,timestamp:Date.now()}),this.brain.feedbackLog.length>V&&(this.brain.feedbackLog=this.brain.feedbackLog.slice(-V))),this.saveToStorage()}getLearningStats(){const e=Object.values(this.brain.learnedSynonyms).reduce((a,s)=>a+(Array.isArray(s)?s.length:0),0),t=new Map;for(const[a,s]of Object.entries(this.brain.tokenAffinities)){if(s<=0)continue;const l=a.split("::").slice(1).join("::");l&&t.set(l,(t.get(l)||0)+s)}const n=Array.from(t.entries()).map(([a,s])=>({target:a,score:s})).sort((a,s)=>s.score-a.score).slice(0,5),o=this.brain.helpfulCount+this.brain.notClearCount,i=o>0?Math.round(this.brain.helpfulCount/o*100):this.brain.autoCorrectedQueries>0?100:0;return{learnedSynonymsCount:e,autoCorrectedQueries:this.brain.autoCorrectedQueries,helpfulCount:this.brain.helpfulCount,notClearCount:this.brain.notClearCount,totalAffinities:Object.keys(this.brain.tokenAffinities).length,topWorkflows:n,matchAccuracyImprovement:i}}exportBrain(){return JSON.stringify(this.brain,null,2)}importBrain(e,t=!0){try{const n=typeof e=="string"?JSON.parse(e):e;return!n||typeof n!="object"?!1:(this.brain={version:3,learnedSynonyms:n.learnedSynonyms&&typeof n.learnedSynonyms=="object"?{...n.learnedSynonyms}:{},tokenAffinities:n.tokenAffinities&&typeof n.tokenAffinities=="object"?{...n.tokenAffinities}:{},autoCorrectedQueries:Number(n.autoCorrectedQueries)||0,helpfulCount:Number(n.helpfulCount)||0,notClearCount:Number(n.notClearCount)||0,feedbackLog:Array.isArray(n.feedbackLog)?n.feedbackLog.slice(-V):[]},t&&this.saveToStorage(),!0)}catch{return!1}}}const ce={kahan:"kaha",kha:"kaha",khan:"kaha",kidhar:"kaha",kese:"kaise",kaese:"kaise",kaisa:"kaise",kaisy:"kaise",batayou:"batao",btao:"batao",bataiye:"batao",btaiye:"batao",bataiyea:"batao",bnaye:"banaye",banae:"banaye",banayein:"banaye",banau:"banaye",bnao:"banaye",nikaale:"nikale",nikalne:"nikale",nikal:"nikale",dkhao:"dikhao",dikhaoo:"dikhao",dikhaiye:"dikhao",chahie:"chahiye",chaiye:"chahiye",chhiye:"chahiye",mujko:"mujhe",mjhe:"mujhe",krna:"karna",kre:"kare",karein:"kare",krne:"karna",kro:"karo",nhi:"nahi",ni:"nahi",rha:"raha",rhi:"rahi",dikat:"dikkat",samjh:"samajh",smjh:"samajh",madd:"madad",hisaab:"hisaab",hisab:"hisaab",khata:"khata",khatabook:"khata",pese:"paise",paisa:"paise",invoic:"invoice",invoce:"invoice",invioce:"invoice",pament:"payment",paymnt:"payment",paymet:"payment",seting:"settings",setting:"settings",settng:"settings",setings:"settings",downlod:"download",dwnload:"download",downlaod:"download",apointment:"appointment",appoinment:"appointment",pricng:"pricing",prise:"pricing",registr:"register",regester:"register",pasword:"password",passwrd:"password",dashbord:"dashboard",deshboard:"dashboard",upgarde:"upgrade",contct:"contact",suport:"support",logn:"login",signp:"signup",exprot:"export",reprt:"report",inventry:"inventory",stck:"stock",trail:"trial",triel:"trial",discont:"discount",featur:"feature",featurs:"features",shukriya:"shukriya",dhanyawad:"dhanyawad",namaskar:"namaste"},de=/^(?:hi|hii+|hello|hey+|helo|namaste|namaskar|good\s*(?:morning|afternoon|evening)|salam|hola|नमस्ते|नमस्कार|हेलो|हाय)[!.\s?]*$/i,he=/^(?:thanks|thank\s*you|thx|ty|shukriya|dhanyawad|bohot\s*shukriya|bahut\s*accha|great|awesome|nice|perfect|धन्यवाद|शुक्रिया)[!.\s?]*$/i,ue=/(?:who are you|what are you|what can you do|tum kaun ho|aap kaun ho|kaun ho tum|kya kar sakte ho|आप कौन हैं|तुम क्या कर सकते हो)/i,pe=new Set(["a","an","the","is","are","was","were","be","been","being","i","me","my","we","our","you","your","it","its","this","that","how","do","does","did","can","could","would","should","will","where","when","why","what","which","who","to","of","in","on","at","for","from","with","about","into","by","as","or","and","then","after","please","tell","show","find","want","need","like","get","go","page","site","website","here","there","button","link","section","not","working","kaise","kaha","karo","karna","kare","karen","karu","karke","hai","hain","mein","me","ko","ka","ki","ke","mujhe","batao","dikhao","chahiye","banaye","bana","kar","khole","kitna","kitni","kya","kyu","wala","wali","ho","ye","yeh","par","pe","se","iska","iske","aur","phir","fir","baad","nahi","raha","rahi","abhi","bhi","aa","gaya","lagaye","laga","lagana","कैसे","करें","करना","करके","कहाँ","कहां","है","हैं","में","को","का","की","के","मुझे","बताओ","बताएं","दिखाओ","दिखाएं","चाहिए","कितना","कितनी","क्या","क्यों","यह","ये","पर","से","और","पेज","फिर","बाद","नहीं","रहा","रही","बना","बनाकर","आ","लगाएं"]),ge=new Set(["kaise","kaha","karo","karna","kare","karen","karu","karke","hai","hain","mujhe","batao","dikhao","chahiye","banaye","bana","khole","kitna","kitni","kya","kyu","wala","wali","madad","paise","kharidna","andar","jaye","baat","karni","apna","apni","aur","phir","fir","nahi","raha","rahi","dikkat","samajh","hisaab","khata","baaki","bakaya","maal","jode","jodein","nikale","naya","lagaye","shukriya","dhanyawad","namaste","farq","fark","isme","usko","uska","bhi"]),fe=[{intent:"billing",terms:["invoice","bill","gst","tax","receipt","pdf","print","challan","quotation","bill kaise banaye","gst invoice","bill download","generate bill","tax invoice","बिल","रसीद","जीएसटी","इनवॉइस","चालान"]},{intent:"create",terms:["add","create","new","patient","customer","client","lead","entry","naya jodein","naya add","add kaise kare","naya","jodein","jode","नया जोड़ें","जोड़ें","नया"]},{intent:"team",terms:["staff","team","member","user","employee","role","permission","access","invite","staff add","team kaise jode","change role","स्टाफ","कर्मचारी","टीम","रोल"]},{intent:"reports",terms:["report","export","csv","excel","download","analytics","summary","statement","ledger","hisaab","khata","report kaise nikale","nikale","रिपोर्ट","हिसाब","डाउनलोड","खाता"]},{intent:"inventory",terms:["stock","inventory","item","product","sku","warehouse","quantity","maal","stock update","स्टॉक","सामान"]},{intent:"payments",terms:["payment","pay","upi","refund","pending","due","dues","payout","wallet","baaki","bakaya","payment fail","पेमेंट","बकाया","रिफंड"]},{intent:"signup",terms:["signup","sign up","register","join","create account","get started","start building","onboard","account banaye","naya account","register kaise kare","id banaye","खाता बनाएं","साइन अप","रजिस्टर","नया अकाउंट","अकाउंट बनाएं","खाता"]},{intent:"login",terms:["login","log in","signin","sign in","auth","authenticate","member","login kaise kare","andar jaye","लॉगिन","साइन इन","लॉग इन"]},{intent:"pricing",terms:["price","pricing","cost","plan","plans","fee","fees","charges","rate","billing","upgrade","pro","enterprise","monthly","annual","free","kitna paisa","price kya hai","rate batao","fees kitni hai","paise","कीमत","फीस","चार्ज","प्लान","रेट","पैसे","मूल्य","अपग्रेड"]},{intent:"book",terms:["book","appointment","schedule","buy","order","cart","checkout","purchase","slot","select","book kaise kare","appointment chahiye","order karna hai","kharidna hai","बुक करें","अपॉइंटमेंट","ऑर्डर","खरीदें","बुक","खरीदना"]},{intent:"contact",terms:["contact","support","help","call","whatsapp","phone","number","address","location","message","talk","demo","sales","office","clinic","store","branch","baat karni hai","number chahiye","madad","address kaha hai","office kaha hai","location kaha hai","संपर्क","मदद","सहायता","नंबर","पता","कॉल","संदेश"]},{intent:"services",terms:["services","features","about","doctors","treatment","products","documentation","docs","kya kya hai","service dikhao","features dikhao","सुविधाएं","सेवाएं","फीचर्स","जानकारी"]},{intent:"settings",terms:["settings","config","configuration","profile","dashboard","password","notification","api","webhook","whatsapp","integration","project","region","autoscaling","auto-scaling","save","setting kaha hai","settings kaha hai","rls","policy","security","सेटिंग","सेटिंग्स","प्रोफाइल","डैशबोर्ड"]}],me=["nahi ho raha","nahi ho rahi","samajh nahi","dikkat","error","fail","failed","not working","stuck","confused","problem","issue","broken","trouble","can't","cannot","unable","kaam nahi","kuch nahi","समस्या","एरर","समझ नहीं","काम नहीं","दिक्कत","फेल"],ve=["what is this page","what is this site","what is this website","what can i do","overview","summarize","summary","explain this page","help me","help","ye page kya hai","kya hai ye","page ke baare mein","samjhao","यह पेज क्या है","पेज के बारे में","सहायता","मदद करें"],K={en:{noMatchSuggestions:"I could not find one exact button for that, so here are the closest places on this page to start:",troubleshootReply:"It looks like something is blocking you — try these options or reach support directly:",singleSummary:(g,e)=>`You can head straight to **${g}** in the **${e}** — clicking it opens what you need.`,multiFormSummary:(g,e)=>`Here is how to complete **${g}** cleanly in ${e} quick steps:`,multiActionSummary:(g,e)=>`Start with **${e}** and follow these ${g} steps in order:`,chainSummary:g=>`Here are the ${g} steps in sequence to finish your request:`,docsSummary:g=>`Based on **${g}**, follow these steps:`,stillStuckLabel:"Still stuck?",stuckReply:"Here are alternative actions and support paths available on this page:",helpfulLabel:"Helpful",notClearLabel:"Not clear",copyLabel:"Copy",copiedLabel:"Copied",notClearReply:"Got it — I saved your feedback and adjusted suggestions. Try one of these options instead:",overviewReply:(g,e,t,n)=>`You are on **${g}**${e} with ${t} interactive controls available.${n} Pick any quick topic below to get started.`},hinglish:{noMatchSuggestions:"Iska exact single button nahi mila, par aap inme se sabse close option try kar sakte hain:",troubleshootReply:"Lagta hai koi dikkat aa rahi hai — solution ke liye yeh options ya support check karein:",singleSummary:(g,e)=>`**${e}** mein **${g}** par click karein — seedhe yahi se aap apna kaam kar sakte hain.`,multiFormSummary:(g,e)=>`**${g}** poora karne ke liye yeh ${e} aasan steps follow karein:`,multiActionSummary:(g,e)=>`**${e}** se shuru karke yeh ${g} steps follow karein:`,chainSummary:g=>`Apna kaam poora karne ke liye yeh ${g} steps sequence mein follow karein:`,docsSummary:g=>`**${g}** guide ke hisaab se yeh steps follow karein:`,stillStuckLabel:"Still stuck?",stuckReply:"Aap inme se koi dusra option ya direct support try kar sakte hain:",helpfulLabel:"Helpful",notClearLabel:"Not clear",copyLabel:"Copy",copiedLabel:"Copied",notClearReply:"Samajh gaya — maine feedback note kar liya hai. Ab yeh dusre options try karein:",overviewReply:(g,e,t,n)=>`Aap abhi **${g}**${e} par hain (${t} interactive controls available).${n} Guide ke liye niche koi topic chunein.`},hi:{noMatchSuggestions:"सटीक मिलान नहीं मिला, लेकिन आप इस पेज पर नीचे दिए गए सबसे उपयुक्त विकल्प आज़मा सकते हैं:",troubleshootReply:"लगता है कोई समस्या आ रही है — समाधान के लिए नीचे दिए गए विकल्प या सहायता देखें:",singleSummary:(g,e)=>`**${e}** में **${g}** पर क्लिक करें — यहीं से आपका कार्य सीधे पूरा हो जाएगा।`,multiFormSummary:(g,e)=>`**${g}** पूरा करने के लिए यह ${e}-चरणीय प्रक्रिया अपनाएं:`,multiActionSummary:(g,e)=>`**${e}** से शुरू करते हुए ये ${g} आसान स्टेप्स क्रम से फॉलो करें:`,chainSummary:g=>`अपना कार्य पूरा करने के लिए नीचे दिए गए ${g} स्टेप्स क्रम से करें:`,docsSummary:g=>`**${g}** गाइड के अनुसार यह प्रक्रिया अपनाएं:`,stillStuckLabel:"अभी भी समस्या है?",stuckReply:"आप नीचे दिए गए वैकल्पिक बटन या सहायता विकल्प आज़मा सकते हैं:",helpfulLabel:"मददगार",notClearLabel:"स्पष्ट नहीं",copyLabel:"कॉपी करें",copiedLabel:"कॉपी हो गया",notClearReply:"धन्यवाद — मैंने यह फीडबैक सेव कर लिया है। कृपया नीचे दिए गए वैकल्पिक सुझाव आज़माएं:",overviewReply:(g,e,t,n)=>`आप अभी **${g}**${e} देख रहे हैं (${t} इंटरैक्टिव विकल्प उपलब्ध हैं)।${n} मार्गदर्शन के लिए नीचे किसी विषय पर क्लिक करें।`}};class be{constructor({docsEngine:e=null,selfLearner:t=null}={}){this.docsEngine=e,this.selfLearner=t}normalizePhonetic(e){return e?ce[e]||e:""}detectLanguage(e=""){const t=String(e||"").trim();return t?/[\u0900-\u097F]/.test(t)?"hi":t.toLowerCase().replace(/[^a-z0-9\s]/g," ").split(/\s+/).filter(Boolean).map(o=>this.normalizePhonetic(o)).some(o=>ge.has(o))?"hinglish":"en":"en"}tokenize(e,t=!0){if(!e)return[];const n=String(e).toLowerCase().replace(/[^a-z0-9\u0900-\u097F\s-]/g," ").replace(/\s+/g," ").trim();if(!n)return[];const o=n.split(" ").map(i=>this.normalizePhonetic(i));return t?o.filter(i=>i.length>1&&!pe.has(i)):o}similarity(e,t){if(!e||!t)return 0;if(e===t)return 1;if(/[\u0900-\u097F]/.test(e)!==/[\u0900-\u097F]/.test(t))return 0;const n=e.length,o=t.length;if(Math.abs(n-o)>3&&!t.includes(e)&&!e.includes(t))return 0;const i=Array.from({length:n+1},()=>new Array(o+1).fill(0));for(let s=0;s<=n;s++)i[s][0]=s;for(let s=0;s<=o;s++)i[0][s]=s;for(let s=1;s<=n;s++)for(let r=1;r<=o;r++){const l=e[s-1]===t[r-1]?0:1;i[s][r]=Math.min(i[s-1][r]+1,i[s][r-1]+1,i[s-1][r-1]+l)}return 1-i[n][o]/Math.max(n,o)}expandQuery(e){const t=String(e||"").toLowerCase().trim(),n=this.tokenize(e,!0),o=this.tokenize(e,!1).join(" "),i=new Set(n),a=[];for(const s of fe){let r=!1;for(const l of s.terms){if(t.includes(l)||o.includes(l)){r=!0;break}for(const c of n){if(c===l){r=!0;break}if(c.length>=3&&!l.includes(" ")&&this.similarity(c,l)>=.78){r=!0;break}}if(r)break}r&&(a.push(s.intent),s.terms.forEach(l=>i.add(l)))}return a.length===0&&n.length===0&&o.includes("kaha hai")&&(a.push("contact"),["contact","address","location","support"].forEach(s=>i.add(s))),this.selfLearner&&this.selfLearner.getLearnedSynonyms(n).forEach(s=>i.add(s)),{rawLower:t,normalizedPhrase:o,baseTokens:n,expandedTerms:Array.from(i),matchedIntents:a}}splitCompoundQuery(e){const t=String(e||"").trim();if(!t)return[];const n=/(?:\s*(?:,|ke baad|bana\s*kar|banakar|kar\s*ke|karke|के बाद|बना\s*कर|बनाकर|करके)\s*|\s+(?:and|then|after|aur|phir|fir|और|फिर)\s+)/gi,i=t.split(n).map(a=>a.replace(/[?।!]+$/g,"").trim()).filter(Boolean).filter(a=>{const s=this.tokenize(a,!0),r=this.expandQuery(a);return s.length>0||r.matchedIntents.length>0});return i.length>=2?i.slice(0,4):[t]}isTroubleshootingQuery(e,t){return me.some(n=>t.includes(n)||e.includes(n))}isOverviewQuery(e,t){return t.matchedIntents.length>0&&!t.matchedIntents.every(o=>o==="contact")||["contact","support","call","phone","number","address","message","sales","संपर्क","नंबर","पता","कॉल","baat"].some(o=>e.includes(o)||t.normalizedPhrase.includes(o))?!1:!!(ve.some(o=>e===o||e.includes(o)||t.normalizedPhrase.includes(o))&&(t.baseTokens.length<=2||e.includes("page")||e.includes("पेज")||e.includes("overview")||e.includes("summarize")))}generateQuickChips(e=[]){const t=new Map,n=[];for(const d of e){const u=`${d.label||d.text||""} ${d.nearbyHeading||""} ${d.region||""}`.toLowerCase();!t.has("billing")&&(u.includes("invoice")||u.includes("bill")||u.includes("gst"))&&t.set("billing",d),!t.has("create")&&(u.includes("add ")||u.includes("new ")||u.includes("create ")||u.includes("invite"))&&t.set("create",d),!t.has("reports")&&(u.includes("report")||u.includes("export")||u.includes("download")||u.includes("csv"))&&t.set("reports",d),!t.has("signup")&&(u.includes("sign up")||u.includes("create account")||u.includes("get started")||u.includes("register"))&&t.set("signup",d),!t.has("pricing")&&(d.region==="pricing"||u.includes("pricing")||u.includes("upgrade")||u.includes("plan"))&&t.set("pricing",d),!t.has("contact")&&(u.includes("contact")||u.includes("support")||u.includes("sales")||u.includes("message"))&&t.set("contact",d),!t.has("settings")&&(u.includes("setting")||u.includes("configure")||u.includes("dashboard"))&&t.set("settings",d),!t.has("login")&&(u.includes("log in")||u.includes("sign in"))&&t.set("login",d),!t.has("services")&&(u.includes("features")||u.includes("services")||u.includes("doc"))&&t.set("services",d),!d.isFormField&&d.label&&d.label.length>=2&&d.label.length<=32&&n.push(d.label.split("—")[0].trim())}const o={billing:"How do I create or download a GST invoice?",create:"How do I add a new entry?",reports:"How do I export or download reports?",signup:"How do I sign up?",pricing:"How do I view pricing and upgrade plans?",contact:"How can I contact support?",settings:"Where are the project settings?",login:"Where do I log in?",services:"Show me the features"},i={billing:"GST bill kaise banaye?",reports:"Report kaise download kare?",pricing:"Pricing plans kaise dekhe?",signup:"Account kaise banaye?",contact:"Contact kaise kare?",settings:"Settings kaha hai?",create:"Naya entry kaise add kare?",login:"Login kaise kare?",services:"Features dikhao"},a={reports:"रिपोर्ट कैसे डाउनलोड करें?",billing:"जीएसटी बिल कैसे बनाएं?",contact:"संपर्क कैसे करें?",signup:"नया अकाउंट कैसे बनाएं?",pricing:"कीमत और प्लान दिखाएं",settings:"सेटिंग्स कहाँ हैं?",create:"नया जोड़ें कैसे?",login:"लॉगिन कैसे करें?",services:"सुविधाएं दिखाएं"},s=Array.from(t.keys()),r=new Set;let l=null;for(const d of["billing","create","signup","pricing","reports","contact","settings","login","services"])if(s.includes(d)&&!r.has(d)){r.add(d),l=o[d];break}l||(l=n[0]?`Show me "${n[0]}"`:"What is this page?");let c=null;for(const d of["pricing","billing","reports","contact","create","signup","settings","login","services"])if(s.includes(d)&&!r.has(d)){r.add(d),c=i[d];break}if(!c){const d=n[1]||n[0];c=d?`"${d}" kaha hai?`:"Ye page kya hai?"}let h=null;for(const d of["contact","settings","reports","billing","pricing","create","signup","login","services"])if(s.includes(d)&&!r.has(d)){r.add(d),h=a[d];break}if(!h){const d=n[2]||n[0];h=d?`"${d}" कहाँ है?`:"यह पेज क्या है?"}return[l,c,h]}toSet(e){return e instanceof Set?e:Array.isArray(e)?new Set(e):new Set}stemToken(e){return!e||e.length<=3||/[\u0900-\u097F]/.test(e)?e:e.endsWith("ies")&&e.length>5?`${e.slice(0,-3)}y`:e.endsWith("ses")&&e.length>5?e.slice(0,-2):e.endsWith("s")&&!e.endsWith("ss")&&!e.endsWith("us")&&e.length>4?e.slice(0,-1):e}hasWholeWord(e,t){if(!e||!t)return!1;const n=t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");return new RegExp(`(?:^|[^a-z0-9\\u0900-\\u097F])${n}(?:$|[^a-z0-9\\u0900-\\u097F])`,"i").test(e)}resolveFollowUpPrompt(e="",t=[]){var a,s,r,l;const n=String(e||"").trim();if(!n||!Array.isArray(t)||t.length===0)return n;const o=this.tokenize(n,!0),i=/(?:where|kaha|kaise|how|next|agla|phir|isme|usko|uska|it|that|this|कहाँ|कैसे)/i.test(n);if(o.length>1||!i)return n;for(let c=t.length-1;c>=0;c--){const h=t[c];if((h==null?void 0:h.role)==="assistant"){const d=((a=h.content)==null?void 0:a.topMatchLabel)||((l=(r=(s=h.content)==null?void 0:s.steps)==null?void 0:r[0])==null?void 0:l.elementLabel)||"";if(d)return`${n} ${d}`}}return n}matchPageSection(e,t=[]){if(!Array.isArray(t)||t.length===0)return null;let n=null,o=0;for(const i of t){const a=String(i.title||"").toLowerCase(),s=String(i.summary||"").toLowerCase();let r=0;for(const l of e.baseTokens){const c=this.stemToken(l);this.hasWholeWord(a,l)||this.hasWholeWord(a,c)?r+=10:(this.hasWholeWord(s,l)||this.hasWholeWord(s,c))&&(r+=6)}for(const l of e.expandedTerms)e.baseTokens.includes(l)||(this.hasWholeWord(a,l)?r+=5:this.hasWholeWord(s,l)&&(r+=3));r>o&&i.summary&&(o=r,n={section:i,score:r})}return o>=10?n:null}generateFollowUpChips(e=[],t="",n=""){const o=this.generateQuickChips(e),i=String(t||"").toLowerCase(),a=String(n||"").toLowerCase();return o.filter(s=>{const r=s.toLowerCase();return r!==i&&(!a||!r.includes(a))}).slice(0,2)}getTargetKey(e){return((e==null?void 0:e.label)||(e==null?void 0:e.text)||(e==null?void 0:e.gnviaId)||"").split("—")[0].trim().toLowerCase()}scoreElements(e,t,n=new Set){const o=this.toSet(n),i=[],a=Array.isArray(t)&&t.some(s=>s.inActiveModal);for(const s of t||[]){const r=this.getTargetKey(s);if(o!=null&&o.has(r))continue;const l=(s.label||s.text||"").toLowerCase(),c=(s.nearbyHeading||"").toLowerCase(),h=(s.region||"").toLowerCase(),d=(s.inputType||"").toLowerCase(),u=`${l} ${c} ${h} ${d}`;let p=0;for(const f of e.baseTokens){const v=this.stemToken(f);if(l===f||l===v)p+=24;else if(this.hasWholeWord(l,f)||v!==f&&this.hasWholeWord(l,v))p+=16;else if(f.length>3&&l.includes(f))p+=10;else if(this.hasWholeWord(c,f)||v!==f&&this.hasWholeWord(c,v))p+=10;else if(f.length>3&&c.includes(f))p+=7;else if(this.hasWholeWord(h,f))p+=6;else{const x=this.tokenize(`${l} ${c}`,!1);for(const y of x){const w=this.similarity(v,this.stemToken(y));if(w>=.78){p+=Math.round(w*9);break}}}}for(const f of e.expandedTerms)e.baseTokens.includes(f)||(this.hasWholeWord(l,f)?p+=9:f.length>3&&l.includes(f)||this.hasWholeWord(c,f)?p+=6:(f.length>3&&c.includes(f)||this.hasWholeWord(h,f))&&(p+=4));e.matchedIntents.includes("pricing")&&h==="pricing"&&(p+=6),e.matchedIntents.includes("settings")&&(h==="form"||c.includes("setting"))&&(p+=6),e.matchedIntents.includes("contact")&&(u.includes("contact")||u.includes("support")||u.includes("sales"))&&(p+=6),e.matchedIntents.includes("signup")&&(u.includes("sign up")||u.includes("get started")||u.includes("register")||u.includes("create account"))&&(p+=6),e.matchedIntents.includes("book")&&(u.includes("book")||u.includes("select")||u.includes("order")||u.includes("buy"))&&(p+=5),e.matchedIntents.includes("services")&&(u.includes("feature")||u.includes("service")||u.includes("doc"))&&(p+=5),e.matchedIntents.includes("billing")&&(u.includes("invoice")||u.includes("bill")||u.includes("gst"))&&(p+=6),e.matchedIntents.includes("team")&&(u.includes("staff")||u.includes("team")||u.includes("role")||u.includes("member"))&&(p+=6),e.matchedIntents.includes("reports")&&(u.includes("report")||u.includes("export")||u.includes("download")||u.includes("csv"))&&(p+=6),e.matchedIntents.includes("payments")&&(u.includes("payment")||u.includes("upi")||u.includes("pay")||u.includes("due"))&&(p+=6),e.matchedIntents.includes("inventory")&&(u.includes("stock")||u.includes("inventory")||u.includes("product")||u.includes("sku"))&&(p+=6),this.selfLearner&&(p+=this.selfLearner.getAffinityBoost(e.baseTokens,r)),p>0&&a&&s.inActiveModal&&(p+=15),p>0&&!s.isFormField&&(p+=2),p>0&&i.push({element:s,score:p,targetKey:r})}return i.sort((s,r)=>r.score-s.score),i}formatSpatialLocation(e,t="en"){const n=(e.region||"main").toLowerCase(),o=(e.spatialHint||"").trim(),i=(e.nearbyHeading||"").trim(),a=o.toLowerCase().includes("right"),s=o.toLowerCase().includes("left"),r=o.toLowerCase().includes("sidebar");return t==="hi"?e.inActiveModal||n==="modal"?i?`खुला हुआ पॉपअप मोडल — ${i}`:"खुला हुआ पॉपअप मोडल":n==="navbar"?r?"बाईं साइडबार मेन्यू":a?"ऊपर नेविगेशन बार (दाईं ओर)":s?"ऊपर नेविगेशन बार (बाईं ओर)":"ऊपर नेविगेशन बार":n==="hero"?"हीरो सेक्शन (पेज के ऊपर बीच में)":n==="pricing"?i?`प्राइसिंग सेक्शन — ${i}`:"प्राइसिंग सेक्शन":n==="form"?i?`मुख्य फॉर्म — ${i}`:"मुख्य फॉर्म सेक्शन":n==="footer"?"पेज के सबसे नीचे (फ़ुटर)":i?`मुख्य पेज — ${i}`:"मुख्य पेज सेक्शन":t==="hinglish"?e.inActiveModal||n==="modal"?i?`Khula hua Popup Modal — ${i}`:"Khula hua Popup Modal":n==="navbar"?r?"Left Sidebar Menu":a?"Top Navigation Bar (Right side)":s?"Top Navigation Bar (Left side)":"Top Navigation Bar":n==="hero"?"Hero Section (Page ke upar beech mein)":n==="pricing"?i?`Pricing Section — ${i}`:"Pricing Section":n==="form"?i?`Main Form — ${i}`:"Main Form Section":n==="footer"?"Page ke sabse neeche (Footer)":i?`Main Screen — ${i}`:`Main Screen (${o||"Center"})`:e.inActiveModal||n==="modal"?i?`Active Popup Modal — ${i}`:"Active Popup Modal":n==="navbar"?r?"Left Sidebar Menu":a?"Top Navigation Bar (Right side)":s?"Top Navigation Bar (Left side)":"Top Navigation Bar":n==="hero"?"Hero Section (Top Center)":n==="pricing"?i?`Pricing Section — ${i}`:"Pricing Section":n==="form"?i?`Main Form — ${i}`:"Main Form Section":n==="footer"?"Page Footer (Bottom)":i?`Main Content — ${i}`:`Main Page (${o||"Center"})`}formatElementType(e,t="en"){return e.isFormField?e.inputType==="select"?t==="hi"?"ड्रॉपडाउन":"Dropdown":e.inputType==="checkbox"||e.inputType==="switch"||e.inputType==="radio"?t==="hi"?"टॉगल / विकल्प":"Toggle":t==="hi"?"इनपुट फ़ील्ड":"Input Field":e.inputType==="link"?t==="hi"?"लिंक":"Link":e.role==="tab"?t==="hi"?"टैब":"Tab":t==="hi"?"बटन":"Button"}buildRichDomStep(e,t="en",n=1,o=!1){const i=(e.label||e.text||"Control").split("—")[0].trim(),a=this.formatSpatialLocation(e,t),s=this.formatElementType(e,t),r=this.getTargetKey(e);let l="",c="";return t==="hi"?e.isFormField?e.inputType==="select"?l=`**${i}** ड्रॉपडाउन खोलें और सही विकल्प चुनें।`:e.inputType==="checkbox"||e.inputType==="switch"||e.inputType==="radio"?l=`अपनी ज़रूरत के अनुसार **${i}** को सेट करें।`:l=`**${i}** फ़ील्ड में अपनी जानकारी भरें।`:e.inputType==="submit"||o&&e.tag==="BUTTON"?l=`सारी जानकारी जांचकर **${i}** पर क्लिक करें।`:l=`${a} में **${i}** पर क्लिक करें।`:t==="hinglish"?e.isFormField?e.inputType==="select"?l=`**${i}** dropdown open karke sahi option select karein.`:e.inputType==="checkbox"||e.inputType==="switch"||e.inputType==="radio"?l=`Apni zaroorat ke hisaab se **${i}** ko toggle karein.`:l=`**${i}** field mein apni detail bharein.`:e.inputType==="submit"||o&&e.tag==="BUTTON"?l=`Details check karke **${i}** par click karein.`:l=`${a} mein **${i}** par click karein.`:e.isFormField?e.inputType==="select"?l=`Open the **${i}** dropdown and choose your preferred option.`:e.inputType==="checkbox"||e.inputType==="switch"||e.inputType==="radio"?l=`Toggle **${i}** to match your preference.`:l=`Fill in the **${i}** field.`:e.inputType==="submit"||o&&e.tag==="BUTTON"?l=`Review your entries and click **${i}**.`:l=`Click **${i}** in the ${a}.`,{stepNumber:n,source:"dom",gnviaId:e.gnviaId,targetKey:r,location:a,elementType:s,elementLabel:i,action:l,outcome:c,instruction:l,spatialHint:a}}buildDocsSteps(e,t="en",n=1){const o=e.steps&&e.steps.length>0?e.steps.slice(0,4):[e.rawText.slice(0,180)],i=`Docs: ${e.section}`,a=t==="hi"?"गाइड स्टेप":"Doc Step";return o.map((s,r)=>({stepNumber:n+r,source:"docs",targetKey:e.title.toLowerCase(),location:i,elementType:a,elementLabel:e.title,action:s,outcome:"",instruction:s,spatialHint:i}))}buildFormWalkthrough(e,t,n="en"){const o=t.filter(r=>r.formId===e),i=o.filter(r=>r.isFormField),a=o.filter(r=>!r.isFormField&&(r.inputType==="submit"||r.tag==="BUTTON"));return[...i,...a].map((r,l)=>this.buildRichDomStep(r,n,l+1,!0))}buildSmartSuggestions(e,t=[],n="en",o=new Set,i=new Set){const a=this.toSet(o),s=this.toSet(i),r=this.expandQuery(e||""),l=this.scoreElements(r,t,s),c=new Map(l.map(p=>[p.element.gnviaId,p.score])),h=(t||[]).filter(p=>(p==null?void 0:p.label)&&p.label.length>1&&!(a!=null&&a.has(p.gnviaId))&&!(s!=null&&s.has(this.getTargetKey(p)))).map(p=>{let f=c.get(p.gnviaId)||0;p.inActiveModal&&(f+=12),p.isFormField||(f+=4),(p.region==="main"||p.region==="navbar"||p.region==="form"||p.region==="pricing")&&(f+=3),p.region==="footer"&&(f-=3);const v=`${p.label} ${p.nearbyHeading||""}`.toLowerCase();return(v.includes("support")||v.includes("contact")||v.includes("help")||v.includes("billing")||v.includes("payment"))&&(f+=2),{el:p,rank:f}}).sort((p,f)=>f.rank-p.rank),d=[],u=new Set;for(const p of h){if(d.length>=3)break;const f=(p.el.label||"").split("—")[0].trim(),v=f.toLowerCase();if(!f||u.has(v))continue;u.add(v);const x=this.formatSpatialLocation(p.el,n),y=this.buildRichDomStep(p.el,n,1,!1),w=n==="hi"?`${x} में उपलब्ध है`:n==="hinglish"?`${x} mein try karein`:`Available in ${x}`;d.push({gnviaId:p.el.gnviaId,targetKey:y.targetKey,title:f,hint:w,spatialHint:x,step:y})}return d}getStuckHelp(e="",t=[],n="en",o=[]){const i=K[n]||K.en,a=this.toSet(o),s=(t||[]).filter(l=>{if(a!=null&&a.has(this.getTargetKey(l)))return!1;const c=`${l.label||""} ${l.nearbyHeading||""}`.toLowerCase();return c.includes("integration")?!1:c.includes("support")||c.includes("contact")||c.includes("help")||c.includes("whatsapp")||c.includes("sales")}).sort((l,c)=>{const h=(l.label||"").toLowerCase(),d=(c.label||"").toLowerCase(),u=h.includes("contact")||h.includes("support")||h.includes("help")?1:0;return(d.includes("contact")||d.includes("support")||d.includes("help")?1:0)-u}),r=this.buildSmartSuggestions(e,t,n,new Set,a);if(s.length>0){const l=s[0],c=(l.label||"").split("—")[0].trim(),h=this.getTargetKey(l);if(!r.some(d=>d.targetKey===h)){const d=this.formatSpatialLocation(l,n),u=n==="hi"?"सीधे सपोर्ट टीम से मदद लें":n==="hinglish"?"Seedhe support / help se baat karein":"Get direct assistance from support";r.unshift({gnviaId:l.gnviaId,targetKey:h,title:c,hint:u,spatialHint:d,step:this.buildRichDomStep(l,n,1,!1)})}}return{language:n,reply:i.stuckReply,steps:[],suggestions:r.slice(0,3),feedbackLabels:{helpful:i.helpfulLabel,notClear:i.notClearLabel,copy:i.copyLabel,copied:i.copiedLabel}}}analyze(e,t=[],n={},o="auto",i=new Set,a=[]){var S,E,A,F,L,W;const s=this.toSet(i),r=Array.isArray(t)?t:[],l=this.resolveFollowUpPrompt(e||"",a),c=this.detectLanguage(e||""),h=o&&o!=="auto"?o:c,d=K[h]||K.en,u={helpful:d.helpfulLabel,notClear:d.notClearLabel,copy:d.copyLabel,copied:d.copiedLabel},p=String(l||"").toLowerCase().trim(),f=String(e||"").toLowerCase().trim();if(he.test(f))return{language:h,queryTokens:[],targetKey:"",reply:h==="hi"?"आपका स्वागत है! अगर पेज पर किसी और फीचर या स्टेप में मदद चाहिए, तो बेझिझक पूछें।":h==="hinglish"?"You are welcome! Is page par kisi bhi aur option ya step ke baare mein poochhna ho toh bataiye.":"You're welcome! Let me know anytime if you need help navigating anything else on this page.",steps:[],quickChips:this.generateQuickChips(r).slice(0,2),matched:!0,topMatchLabel:"Assistant",suggestionsShown:!0,feedbackLabels:u};if(de.test(f)||ue.test(f)){const m=n.pageTitle||(typeof document<"u"?document.title:"")||"this page",C=h==="hi"?`नमस्ते! मैं **gnvia** हूँ, **${m}** के लिए आपका AI गाइड। आप मुझसे किसी भी बटन, प्राइसिंग, या वर्कफ़्लो के बारे में पूछ सकते हैं:`:h==="hinglish"?`Hey! Main **gnvia** hoon, **${m}** par aapka AI guide. Aap kisi bhi button, pricing, ya workflow ke baare mein seedhe pooch sakte hain:`:`Hi! I'm **gnvia**, your on-page AI co-pilot for **${m}**. Ask me where anything is or how any workflow works:`;return{language:h,queryTokens:[],targetKey:"",reply:C,steps:[],quickChips:this.generateQuickChips(r),matched:!0,topMatchLabel:m,suggestionsShown:!0,feedbackLabels:u}}const v=this.expandQuery(l);if(this.isOverviewQuery(p,v))return this.buildOverviewResponse(r,n,h,u);const x=this.docsEngine?this.docsEngine.search(v.baseTokens,v.expandedTerms,(m,C)=>this.similarity(m,C),2):[],y=x.length>0&&x[0].score>=8?x[0]:null,w=this.matchPageSection(v,n.pageSections),R=this.splitCompoundQuery(l);if(R.length>=2){const m=[],C=new Set;for(const P of R){const Q=this.scoreElements(this.expandQuery(P),r,s).find(Z=>!(C!=null&&C.has(Z.targetKey)));Q&&Q.score>=6&&(C.add(Q.targetKey),m.push(this.buildRichDomStep(Q.element,h,m.length+1,!1)))}if(m.length>=2){const P=m[0].targetKey,G=m[0].elementLabel;return this.selfLearner&&this.selfLearner.recordQueryOutcome({query:e,tokens:v.baseTokens,matched:!0,targetKey:P}),{language:h,queryTokens:v.baseTokens,targetKey:P,reply:d.chainSummary(m.length),steps:m,docSource:y?y.chunk.section:null,matched:!0,topMatchLabel:G,suggestionsShown:!1,stillStuckLabel:d.stillStuckLabel,feedbackLabels:u}}}const k=this.scoreElements(v,r,s),D=this.isTroubleshootingQuery(v.normalizedPhrase,p);if(y&&(k.length===0||y.score>=(((S=k[0])==null?void 0:S.score)||0)*.7)){const m=[];k.length>0&&k[0].score>=8&&m.push(this.buildRichDomStep(k[0].element,h,1,!1));const C=this.buildDocsSteps(y.chunk,h,m.length+1);m.push(...C);const P=((E=k[0])==null?void 0:E.targetKey)||y.chunk.title.toLowerCase();return this.selfLearner&&this.selfLearner.recordQueryOutcome({query:e,tokens:v.baseTokens,matched:!0,targetKey:P}),{language:h,queryTokens:v.baseTokens,targetKey:P,reply:d.docsSummary(y.chunk.title),steps:m,docSource:y.chunk.section,matched:!0,topMatchLabel:y.chunk.title,suggestionsShown:!1,stillStuckLabel:d.stillStuckLabel,feedbackLabels:u}}if(w&&(k.length===0||k[0].score<6)&&!D){const m=this.generateFollowUpChips(r,e,w.section.title);return{language:h,queryTokens:v.baseTokens,targetKey:w.section.title.toLowerCase(),reply:`**${w.section.title}** — ${w.section.summary}`,steps:[],quickChips:m,matched:!0,topMatchLabel:w.section.title,suggestionsShown:m.length>0,feedbackLabels:u}}if(k.length===0||D||k[0].score<6){const m=this.buildSmartSuggestions(e,r,h,new Set,s);return this.selfLearner&&this.selfLearner.recordQueryOutcome({query:e,tokens:v.baseTokens,matched:!1,targetKey:""}),{language:h,queryTokens:v.baseTokens,targetKey:((A=m[0])==null?void 0:A.targetKey)||"",reply:D?d.troubleshootReply:d.noMatchSuggestions,steps:[],suggestions:m,matched:!1,topMatchLabel:((F=m[0])==null?void 0:F.title)||null,suggestionsShown:m.length>0,feedbackLabels:u}}const I=k[0].element,B=k[0].targetKey,N=(I.label||I.text||"element").split("—")[0].trim(),U=k.find(m=>m.score>=k[0].score*.75&&m.element.formId);if(U){const m=this.buildFormWalkthrough(U.element.formId,t,h);if(m.length>1){const C=U.element.nearbyHeading||"Form";return this.selfLearner&&this.selfLearner.recordQueryOutcome({query:e,tokens:v.baseTokens,matched:!0,targetKey:B}),{language:h,queryTokens:v.baseTokens,targetKey:B,reply:d.multiFormSummary(C,m.length),steps:m,docSource:y?y.chunk.section:null,matched:!0,topMatchLabel:N,suggestionsShown:!1,stillStuckLabel:d.stillStuckLabel,feedbackLabels:u}}}const O=[],q=new Set;for(const m of k){if(O.length>=3||m.score<Math.max(4,k[0].score*.45))break;q.has(m.targetKey)||(q.add(m.targetKey),O.push(m.element))}const M=O.map((m,C)=>this.buildRichDomStep(m,h,C+1,!1));if(y){const m=this.buildDocsSteps(y.chunk,h,M.length+1).slice(0,2);M.push(...m)}const Y=((L=M[0])==null?void 0:L.location)||this.formatSpatialLocation(I,h);let j=M.length===1?d.singleSummary(N,Y):d.multiActionSummary(M.length,N);const b=/(?:explain|what is|how does|difference|compare|trial|discount|kya hai|kya hota|farq|fark|kaise kaam|क्या है|कैसे काम)/i.test(p);(W=w==null?void 0:w.section)!=null&&W.summary&&(b||w.score>=16)&&(j=`${w.section.summary} ${j}`);const T=this.generateFollowUpChips(r,e,N);return this.selfLearner&&this.selfLearner.recordQueryOutcome({query:e,tokens:v.baseTokens,matched:!0,targetKey:B}),{language:h,queryTokens:v.baseTokens,targetKey:B,reply:j,steps:M,quickChips:T,docSource:y?y.chunk.section:null,matched:!0,topMatchLabel:N,suggestionsShown:!1,stillStuckLabel:d.stillStuckLabel,feedbackLabels:u}}buildOverviewResponse(e=[],t={},n="en",o={}){const i=K[n]||K.en,a=t.pageTitle||(typeof document<"u"?document.title:"")||"this website",s=t.pageH1||"",r=t.navItems&&t.navItems.length>0?t.navItems:e.filter(u=>u.region==="navbar"&&u.label).map(u=>u.label.split("—")[0].trim()).slice(0,5),l=r.length>0?` (${r.join(", ")})`:"",c=s&&!a.toLowerCase().includes(s.toLowerCase())?` — "${s}"`:"",h=i.overviewReply(a,c,e.length,l),d=this.generateQuickChips(e);return{language:n,queryTokens:[],targetKey:"",reply:h,steps:[],quickChips:d,matched:!0,topMatchLabel:a,suggestionsShown:!0,feedbackLabels:o}}}class ye{constructor(e={}){this.apiUrl=e.apiUrl||"",this.siteKey=e.siteKey||"",this.devKey=e.devKey||"",this.docsEngine=e.docsEngine||null,this.selfLearner=e.selfLearner||null,this.localEngine=new be({docsEngine:this.docsEngine,selfLearner:this.selfLearner})}getQuickChips(e=[]){return this.localEngine.generateQuickChips(e)}detectLanguage(e=""){return this.localEngine.detectLanguage(e)}getStuckHelp(e="",t=[],n="en",o=[]){return this.localEngine.getStuckHelp(e,t,n,o)}async ask(e,t=[],n=[],o={},i="auto",a=new Set){const s=a instanceof Set?a:new Set(Array.isArray(a)?a:[]),r=i&&i!=="auto"?i:this.localEngine.detectLanguage(e);if(this.apiUrl)try{const l=await fetch(this.apiUrl,{method:"POST",headers:{"Content-Type":"application/json","X-Gnvia-Key":this.siteKey},body:JSON.stringify({prompt:e,domSnapshot:t,history:n.slice(-6),siteKey:this.siteKey,language:r})});if(!l.ok){if(l.status===403){const h=await l.json().catch(()=>({}));throw new Error(h.error||"403 Domain Not Authorized: Host not permitted to use this gnvia key.")}throw new Error(`API Error (${l.status}): ${l.statusText}`)}const c=await l.json();return this.normalizeAiResponse(c,r,e)}catch(l){console.warn("[gnvia] Optional backend proxy unavailable, using local engine:",l.message)}if(this.devKey)try{return await this.callGeminiDirect(e,t,n,r)}catch(l){console.warn("[gnvia] Direct Gemini override failed, using local engine:",l.message)}return this.localEngine.analyze(e,t,o,i,s,n)}async callGeminiDirect(e,t,n,o="en"){var u,p,f,v,x,y;const i=`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.devKey}`,a=`You are gnvia — an intelligent, ultra-minimalist text-first website guide and co-pilot.
Respond in the user's language (${o==="hi"?"Hindi Devanagari":o==="hinglish"?"Hinglish":"English"}).
Output strict JSON with:
{
  "reply": "Short 1-2 line direct summary answer",
  "steps": [
    { "location": "Top Navigation Bar", "elementType": "Button", "elementLabel": "Get Started", "action": "Click Get Started", "outcome": "Opens signup form" }
  ]
}`,s=t.map(w=>({label:w.label||w.text,heading:w.nearbyHeading,role:w.role,region:w.region,spatialHint:w.spatialHint})),r=[...n.map(w=>({role:w.role==="user"?"user":"model",parts:[{text:typeof w.content=="string"?w.content:JSON.stringify(w.content)}]})),{role:"user",parts:[{text:`User Question: "${e}"

Visible Page Controls:
${JSON.stringify(s)}`}]}],l=await fetch(i,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:r,systemInstruction:{parts:[{text:a}]},generationConfig:{temperature:.2,responseMimeType:"application/json"}})});if(!l.ok){const w=await l.json().catch(()=>({}));throw new Error(((u=w.error)==null?void 0:u.message)||`Gemini API returned ${l.status}`)}const h=(y=(x=(v=(f=(p=(await l.json()).candidates)==null?void 0:p[0])==null?void 0:f.content)==null?void 0:v.parts)==null?void 0:x[0])==null?void 0:y.text;if(!h)throw new Error("Empty response from Gemini 2.5 Flash");const d=JSON.parse(h);return this.normalizeAiResponse(d,o,e)}normalizeAiResponse(e,t="en",n=""){var r,l;const o=e.reply||"Here's your step-by-step guide:",i=Array.isArray(e.steps)?e.steps.map((c,h)=>({stepNumber:h+1,source:c.source||"dom",targetKey:String(c.elementLabel||c.instruction||"").toLowerCase(),location:String(c.location||c.spatialHint||"Page"),elementType:String(c.elementType||"Control"),elementLabel:String(c.elementLabel||c.instruction||"Action"),action:String(c.action||c.instruction||""),outcome:String(c.outcome||""),instruction:String(c.action||c.instruction||"")})):[],a=Array.isArray(e.quickChips)?e.quickChips.map(String):void 0,s=Array.isArray(e.suggestions)?e.suggestions:void 0;return{language:t,queryTokens:this.localEngine.tokenize(n,!0),targetKey:((r=i[0])==null?void 0:r.targetKey)||"",reply:o,steps:i,quickChips:a,suggestions:s,matched:i.length>0,topMatchLabel:((l=i[0])==null?void 0:l.elementLabel)||null,suggestionsShown:!!(s!=null&&s.length||a!=null&&a.length),feedbackLabels:{helpful:t==="hi"?"मददगार":"Helpful",notClear:t==="hi"?"स्पष्ट नहीं":"Not clear",copy:t==="hi"?"गाइड कॉपी करें":"Copy Guide",copied:t==="hi"?"कॉपी हो गया!":"Copied!"}}}}const z={close:(g=18)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  `,send:(g=16)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <line x1="12" y1="19" x2="12" y2="5"></line>
      <polyline points="5 12 12 5 19 12"></polyline>
    </svg>
  `,chevronRight:(g=14)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="9 18 15 12 9 6"></polyline>
    </svg>
  `,scanner:(g=14)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="9"></circle>
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3"></path>
    </svg>
  `,refresh:(g=12)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="23 4 23 10 17 10"></polyline>
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
    </svg>
  `,play:(g=14)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
  `,check:(g=14)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
  `,trash:(g=16)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  `,mic:(g=16)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="2" width="6" height="11" rx="3"></rect>
      <path d="M5 10a7 7 0 0 0 14 0"></path>
      <line x1="12" y1="17" x2="12" y2="22"></line>
      <line x1="8" y1="22" x2="16" y2="22"></line>
    </svg>
  `,resize:(g=15)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="2.5"></rect>
      <line x1="14" y1="4" x2="14" y2="20"></line>
      <polyline points="10 9 7 12 10 15"></polyline>
    </svg>
  `,copy:(g=13)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
    </svg>
  `,pin:(g=12)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  `,book:(g=12)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
  `,thumbsUp:(g=12)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path>
    </svg>
  `,thumbsDown:(g=12)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"></path>
    </svg>
  `,stop:(g=14)=>`
    <svg width="${g}" height="${g}" viewBox="0 0 24 24" fill="currentColor">
      <rect x="6" y="6" width="12" height="12" rx="2.5"></rect>
    </svg>
  `},$="data:image/png;base64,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",_=300,ee=390,ke=[330,390,500],te="gnvia_panel_width",ne=[40,60,85];class we{constructor({shadowRoot:e,scanner:t,aiClient:n,tracker:o=null,selfLearner:i=null}){this.shadowRoot=e,this.scanner=t,this.aiClient=n,this.tracker=o,this.selfLearner=i,this.isOpen=!1,this.messages=[],this.isAiResponding=!1,this.isGenerating=!1,this.langMode="auto",this.lastQuery="",this.excludedByQuery=new Map,this.activeGeneration=null,this.userScrolledUp=!1,this.panelWidth=this.loadSavedWidth(),this.sheetHeightVh=60,this.isResizing=!1,this.savedBodyStyles=null,this.fixedOriginalStyles=new WeakMap,this.adjustedFixedElements=new Set,this.syncRafId=null,this.recognition=null,this.isListening=!1,this.voiceHadTranscript=!1,this.launcherEl=null,this.panelEl=null,this.resizeHandleEl=null,this.sheetHandleEl=null,this.messagesContainer=null,this.inputEl=null,this.sendBtn=null,this.micBtn=null,this.elementCountEl=null,this.onHostScrollOrResize=this.scheduleHostSync.bind(this),this.initUI(),this.setupResizeInteractions(),this.setupVoiceInput(),this.setupKeyboardShortcuts()}isMobileViewport(){return typeof window<"u"&&window.innerWidth<640}getMaxWidth(){return typeof window>"u"?680:Math.max(_,Math.min(680,Math.floor(window.innerWidth*.6)))}clampWidth(e){const t=Number(e);return Number.isFinite(t)?Math.max(_,Math.min(this.getMaxWidth(),Math.round(t))):ee}loadSavedWidth(){try{if(typeof localStorage<"u"){const e=localStorage.getItem(te);if(e!==null){const t=parseInt(e,10);if(Number.isFinite(t))return this.clampWidth(t)}}}catch{}return this.clampWidth(ee)}savePanelWidth(e){try{typeof localStorage<"u"&&localStorage.setItem(te,String(e))}catch{}}initUI(){var o,i,a,s,r,l,c;const t=!!(typeof window<"u"?window.SpeechRecognition||window.webkitSpeechRecognition:null);this.launcherEl=document.createElement("div"),this.launcherEl.className="gnv-launcher",this.launcherEl.setAttribute("role","button"),this.launcherEl.setAttribute("tabindex","0"),this.launcherEl.setAttribute("aria-label","Open gnvia AI Co-Pilot"),this.launcherEl.innerHTML=`
      <div class="gnv-launcher-icon">
        <img src="${$}" alt="gnvia" class="gnv-logo-img" />
      </div>
      <span class="gnv-launcher-label">Ask gnvia</span>
      <span class="gnv-launcher-shortcut">⌘G</span>
    `,this.launcherEl.addEventListener("click",()=>this.toggle()),this.panelEl=document.createElement("div"),this.panelEl.className="gnv-panel",this.panelEl.style.width=`${this.panelWidth}px`,this.panelEl.innerHTML=`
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
            <img src="${$}" alt="gnvia" class="gnv-logo-img" />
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
            ${z.resize(15)}
          </button>
          <button class="gnv-btn-icon" id="gnv-clear-btn" title="Clear conversation">
            ${z.trash(16)}
          </button>
          <button class="gnv-btn-icon" id="gnv-close-btn" title="Close panel (Ctrl+Shift+G)">
            ${z.close(18)}
          </button>
        </div>
      </div>

      <!-- Live Context Scanner Bar -->
      <div class="gnv-context-bar">
        <div class="gnv-scanner-info">
          <span class="gnv-scanner-icon">${z.scanner(14)}</span>
          <span id="gnv-scanner-label">Scanning page...</span>
        </div>
        <button class="gnv-rescan-btn" id="gnv-rescan-btn" title="Rescan page elements">
          ${z.refresh(12)} Rescan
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
          ${t?`<button type="button" class="gnv-mic-btn" id="gnv-mic-btn" title="Voice input (Hindi / Hinglish / English)">${z.mic(15)}</button>`:""}
          <button type="submit" class="gnv-send-btn" id="gnv-send-btn" disabled title="Send query">
            ${z.send(16)}
          </button>
        </form>
        <div class="gnv-footer-hints">
          <span>Enter to ask · Shift+Enter newline</span>
          <span>Ctrl + Shift + G</span>
        </div>
      </div>
    `,this.shadowRoot.appendChild(this.launcherEl),this.shadowRoot.appendChild(this.panelEl),this.resizeHandleEl=this.panelEl.querySelector("#gnv-resize-handle"),this.sheetHandleEl=this.panelEl.querySelector("#gnv-sheet-handle"),this.messagesContainer=this.panelEl.querySelector("#gnv-chat-body"),this.inputEl=this.panelEl.querySelector("#gnv-user-input"),this.sendBtn=this.panelEl.querySelector("#gnv-send-btn"),this.micBtn=this.panelEl.querySelector("#gnv-mic-btn"),this.elementCountEl=this.panelEl.querySelector("#gnv-scanner-label"),(o=this.panelEl.querySelector("#gnv-resize-btn"))==null||o.addEventListener("click",()=>this.cyclePanelSize()),(i=this.panelEl.querySelector("#gnv-close-btn"))==null||i.addEventListener("click",()=>this.close()),(a=this.panelEl.querySelector("#gnv-clear-btn"))==null||a.addEventListener("click",()=>this.clearChat()),(s=this.panelEl.querySelector("#gnv-rescan-btn"))==null||s.addEventListener("click",()=>this.rescanPage()),this.panelEl.querySelectorAll(".gnv-lang-btn").forEach(h=>{h.addEventListener("click",()=>{const d=h.getAttribute("data-lang")||"auto";this.setLanguageMode(d)})});const n=this.panelEl.querySelector("#gnv-input-form");n==null||n.addEventListener("submit",h=>{h.preventDefault(),this.isGenerating?this.abortActiveGeneration():this.handleUserSubmit()}),(r=this.inputEl)==null||r.addEventListener("input",()=>{if(this.autoResizeInput(),this.isGenerating)return;const h=this.inputEl.value.trim().length>0;this.sendBtn.disabled=!h||this.isAiResponding}),(l=this.inputEl)==null||l.addEventListener("keydown",h=>{h.key==="Enter"&&!h.shiftKey&&(h.preventDefault(),!this.isGenerating&&this.inputEl.value.trim().length>0&&this.handleUserSubmit())}),(c=this.messagesContainer)==null||c.addEventListener("scroll",()=>{const h=this.messagesContainer;h&&(this.userScrolledUp=h.scrollHeight-h.scrollTop-h.clientHeight>60)}),this.renderWelcome()}setupResizeInteractions(){var e,t;typeof window>"u"||((e=this.resizeHandleEl)==null||e.addEventListener("pointerdown",n=>{if(this.isMobileViewport())return;n.preventDefault(),this.isResizing=!0,this.panelEl.classList.add("gnv-resizing");try{this.resizeHandleEl.setPointerCapture(n.pointerId)}catch{}const o=a=>{if(!this.isResizing)return;const s=window.innerWidth-a.clientX;this.setPanelWidth(s,!1,!1)},i=()=>{this.isResizing&&(this.isResizing=!1,this.panelEl.classList.remove("gnv-resizing"),this.savePanelWidth(this.panelWidth),this.applyHostLayout(this.panelWidth,!0),window.removeEventListener("pointermove",o),window.removeEventListener("pointerup",i),window.removeEventListener("pointercancel",i))};window.addEventListener("pointermove",o),window.addEventListener("pointerup",i),window.addEventListener("pointercancel",i)}),(t=this.sheetHandleEl)==null||t.addEventListener("pointerdown",n=>{if(!this.isMobileViewport())return;n.preventDefault(),this.isResizing=!0,this.panelEl.classList.add("gnv-resizing");const o=a=>{if(!this.isResizing)return;const s=Math.round((window.innerHeight-a.clientY)/window.innerHeight*100);this.setSheetHeight(Math.max(35,Math.min(90,s)),!1)},i=()=>{this.isResizing&&(this.isResizing=!1,this.panelEl.classList.remove("gnv-resizing"),window.removeEventListener("pointermove",o),window.removeEventListener("pointerup",i),window.removeEventListener("pointercancel",i))};window.addEventListener("pointermove",o),window.addEventListener("pointerup",i),window.addEventListener("pointercancel",i)}))}cyclePanelSize(){if(this.isMobileViewport()){const o=ne.find(i=>i>this.sheetHeightVh+2)||ne[0];this.setSheetHeight(o,!0);return}const e=this.getMaxWidth(),t=ke.map(o=>Math.min(o,e)),n=t.find(o=>o>this.panelWidth+8)||t[0];this.setPanelWidth(n,!0,!0)}setPanelWidth(e,t=!0,n=!0){this.panelWidth=this.clampWidth(e),this.panelEl.style.width=`${this.panelWidth}px`,t&&this.savePanelWidth(this.panelWidth),this.isOpen&&!this.isMobileViewport()&&this.applyHostLayout(this.panelWidth,n)}setSheetHeight(e,t=!0){this.sheetHeightVh=e,this.panelEl.style.setProperty("--gnv-sheet-height",`${e}vh`),this.isOpen&&this.isMobileViewport()&&this.applyMobileBodyPadding(e,t)}setupVoiceInput(){if(!this.micBtn||typeof window>"u")return;const e=window.SpeechRecognition||window.webkitSpeechRecognition;e&&this.micBtn.addEventListener("click",()=>{if(this.isListening){this.stopVoiceInput();return}try{const t=new e;t.lang=this.langMode==="en"?"en-IN":"hi-IN",t.interimResults=!0,t.continuous=!1,t.maxAlternatives=1,this.recognition=t,this.isListening=!0,this.voiceHadTranscript=!1,this.micBtn.classList.add("gnv-listening"),t.onresult=n=>{let o="";for(let a=0;a<n.results.length;a++)o+=n.results[a][0].transcript;const i=o.trim();i&&(this.voiceHadTranscript=!0,this.inputEl.value=i,this.sendBtn.disabled=!1)},t.onerror=()=>{this.stopVoiceState()},t.onend=()=>{const n=this.voiceHadTranscript&&this.inputEl.value.trim().length>0;this.stopVoiceState(),n&&this.handleUserSubmit()},t.start()}catch{this.stopVoiceState()}})}stopVoiceInput(){var e;try{(e=this.recognition)==null||e.stop()}catch{}this.stopVoiceState()}stopVoiceState(){var e;this.isListening=!1,this.voiceHadTranscript=!1,(e=this.micBtn)==null||e.classList.remove("gnv-listening")}setLanguageMode(e){this.langMode=e,this.panelEl.querySelectorAll(".gnv-lang-btn").forEach(t=>{t.classList.toggle("gnv-active",t.getAttribute("data-lang")===e)})}setupKeyboardShortcuts(){window.addEventListener("keydown",e=>{const t=(e.ctrlKey||e.metaKey)&&e.shiftKey&&(e.key==="G"||e.key==="g"),n=(e.metaKey||e.altKey)&&(e.key==="g"||e.key==="G");if(t||n){e.preventDefault(),this.toggle();return}e.key==="Escape"&&this.isOpen&&this.close()})}toggle(){this.isOpen?this.close():this.open()}open(){this.isOpen||(this.isOpen=!0,this.panelWidth=this.clampWidth(this.panelWidth),this.panelEl.style.width=`${this.panelWidth}px`,this.rescanPage(),this.launcherEl.classList.add("gnv-hidden"),this.panelEl.classList.add("gnv-open"),this.isMobileViewport()?this.applyMobileBodyPadding(this.sheetHeightVh,!0):this.applyHostLayout(this.panelWidth,!0),window.addEventListener("scroll",this.onHostScrollOrResize,{passive:!0}),window.addEventListener("resize",this.onHostScrollOrResize,{passive:!0}),setTimeout(()=>{var e;(e=this.inputEl)==null||e.focus()},280))}close(){this.isOpen&&(this.isOpen=!1,this.stopVoiceInput(),this.abortActiveGeneration(),this.launcherEl.classList.remove("gnv-hidden"),this.panelEl.classList.remove("gnv-open"),window.removeEventListener("scroll",this.onHostScrollOrResize),window.removeEventListener("resize",this.onHostScrollOrResize),this.syncRafId&&(cancelAnimationFrame(this.syncRafId),this.syncRafId=null),this.restoreHostLayout())}scheduleHostSync(){!this.isOpen||this.syncRafId||(this.syncRafId=requestAnimationFrame(()=>{this.syncRafId=null,this.isOpen&&(this.isMobileViewport()?(this.restoreFixedElements(),this.applyMobileBodyPadding(this.sheetHeightVh,!1)):(this.panelWidth=this.clampWidth(this.panelWidth),this.panelEl.style.width=`${this.panelWidth}px`,this.applyHostLayout(this.panelWidth,!1)))}))}captureBodyStyles(){if(this.savedBodyStyles)return;const e=document.body,t=document.documentElement;this.savedBodyStyles={marginRight:e.style.marginRight,maxWidth:e.style.maxWidth,overflowX:e.style.overflowX,paddingBottom:e.style.paddingBottom,transition:e.style.transition,htmlOverflowX:t.style.overflowX}}applyHostLayout(e,t=!0){this.captureBodyStyles();const n=document.body,o=document.documentElement;n.style.transition=t?"margin-right 0.28s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.28s cubic-bezier(0.16, 1, 0.3, 1)":"none",n.style.paddingBottom=this.savedBodyStyles.paddingBottom,n.style.marginRight=`${e}px`,n.style.maxWidth=`calc(100vw - ${e}px)`,n.style.overflowX="hidden",o.style.overflowX="hidden",this.syncHostFixedElements(e,t)}applyMobileBodyPadding(e,t=!0){this.captureBodyStyles();const n=document.body,o=Math.round(window.innerHeight*(e/100));n.style.transition=t?"padding-bottom 0.24s cubic-bezier(0.16, 1, 0.3, 1)":"none",n.style.marginRight=this.savedBodyStyles.marginRight,n.style.maxWidth=this.savedBodyStyles.maxWidth,n.style.paddingBottom=`${o}px`}syncHostFixedElements(e,t=!0){if(typeof document>"u"||!document.body)return;const n=window.innerWidth,o=document.body.querySelectorAll('header, nav, footer, aside, div, section, button, a, [role="banner"], [role="navigation"]'),i=new Set,a=s=>{var d,u;if(i!=null&&i.has(s)||!s||!(s instanceof HTMLElement)||(i.add(s),s.closest("#gnvia-root")||s.hasAttribute("data-gnvia-internal")))return;const r=window.getComputedStyle(s);if(!(r.position==="fixed"||r.position==="sticky")){(d=this.adjustedFixedElements)!=null&&d.has(s)&&this.restoreSingleFixedElement(s);return}const c=s.getBoundingClientRect();if(c.width===0&&c.height===0)return;if(!((u=this.fixedOriginalStyles)!=null&&u.has(s))){const p=c.width>=n-40&&c.left<=24,f=!p&&(s.style.left==="50%"||r.transform&&r.transform!=="none"&&Math.abs(c.left+c.width/2-n/2)<32),v=r.right!=="auto"?parseFloat(r.right)||0:null,x=s.style.right!==""||r.right!=="auto"&&c.right>=n-e-20,y=r.left==="0px";this.fixedOriginalStyles.set(s,{left:s.style.left,right:s.style.right,width:s.style.width,maxWidth:s.style.maxWidth,transform:s.style.transform,marginRight:s.style.marginRight,transition:s.style.transition,isFullWidthBar:p,isCenteredFloating:f,origRightPx:v,hasExplicitRight:x,hasLeftZero:y})}const h=this.fixedOriginalStyles.get(s);this.adjustedFixedElements.add(s),s.style.transition=t?"left 0.28s cubic-bezier(0.16, 1, 0.3, 1), right 0.28s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.28s cubic-bezier(0.16, 1, 0.3, 1)":"none",h.isCenteredFloating?(s.style.left=`calc(50% - ${e/2}px)`,s.style.maxWidth=`calc(100vw - ${e+32}px)`):(h.isFullWidthBar||c.right>n-e||h.hasExplicitRight)&&(s.style.maxWidth=`calc(100vw - ${e}px)`,r.position==="fixed"&&h.hasExplicitRight&&h.origRightPx!==null&&(h.isFullWidthBar||!h.hasLeftZero)&&(s.style.right=`${h.origRightPx+e}px`))};for(const s of this.adjustedFixedElements)a(s);for(const s of o)a(s)}restoreSingleFixedElement(e){const t=this.fixedOriginalStyles.get(e);t&&(e.style.transition="left 0.26s cubic-bezier(0.16, 1, 0.3, 1), right 0.26s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.26s cubic-bezier(0.16, 1, 0.3, 1)",e.style.left=t.left,e.style.right=t.right,e.style.width=t.width,e.style.maxWidth=t.maxWidth,e.style.transform=t.transform,e.style.marginRight=t.marginRight,setTimeout(()=>{this.isOpen||(e.style.transition=t.transition)},280),this.fixedOriginalStyles.delete(e)),this.adjustedFixedElements.delete(e)}restoreFixedElements(){for(const e of Array.from(this.adjustedFixedElements))this.restoreSingleFixedElement(e)}restoreHostLayout(){if(this.restoreFixedElements(),!this.savedBodyStyles)return;const e=this.savedBodyStyles,t=document.body,n=document.documentElement;t.style.transition="margin-right 0.26s cubic-bezier(0.16, 1, 0.3, 1), max-width 0.26s cubic-bezier(0.16, 1, 0.3, 1), padding-bottom 0.26s cubic-bezier(0.16, 1, 0.3, 1)",t.style.marginRight=e.marginRight,t.style.maxWidth=e.maxWidth,t.style.overflowX=e.overflowX,t.style.paddingBottom=e.paddingBottom,n.style.overflowX=e.htmlOverflowX,this.savedBodyStyles=null,setTimeout(()=>{this.isOpen||(t.style.transition=e.transition)},300)}updateElementBadge(e){this.elementCountEl&&e&&(this.elementCountEl.textContent=e.hasActiveModal?`${e.count} elements (dialog active)`:`${e.count} interactive elements indexed`)}rescanPage(){var t;const e=this.scanner.scanDOM();return(t=this.selfLearner)==null||t.learnFromDom(e.snapshot),this.updateElementBadge(e),this.messages.length===0&&this.renderWelcome(e.snapshot),e}renderWelcome(e=null){const n=this.aiClient.getQuickChips(e||[]).map(o=>`
          <button class="gnv-prompt-pill" data-prompt="${this.escapeHtml(o)}">
            <span>${this.escapeHtml(o)}</span>
            <span class="gnv-prompt-arrow">${z.chevronRight(12)}</span>
          </button>
        `).join("");this.messagesContainer.innerHTML=`
      <div class="gnv-welcome">
        <div class="gnv-welcome-title">
          <span>Welcome to gnvia</span>
        </div>
        <div class="gnv-welcome-desc">
          Your on-page co-pilot in English, हिंदी & Hinglish. Ask where anything is, and I'll guide you step-by-step.
        </div>
        <div class="gnv-quick-prompts">
          ${n}
        </div>
      </div>
    `,this.messagesContainer.querySelectorAll(".gnv-prompt-pill").forEach(o=>{o.addEventListener("click",()=>{const i=o.getAttribute("data-prompt");i&&(this.inputEl.value=i,this.handleUserSubmit())})})}clearChat(){this.abortActiveGeneration(),this.messages=[],this.lastQuery="",this.excludedByQuery.clear(),this.userScrolledUp=!1,this.autoResizeInput();const{snapshot:e}=this.scanner.scanDOM();this.renderWelcome(e)}autoResizeInput(){!this.inputEl||!this.inputEl.style||(this.inputEl.style.height="auto",this.inputEl.scrollHeight&&(this.inputEl.style.height=`${Math.min(112,Math.max(24,this.inputEl.scrollHeight))}px`))}isFastTestMode(){return typeof window<"u"&&!!window.__GNVIA_TEST_FAST_MODE__}setGeneratingState(e){var t,n;this.isGenerating=!!e,this.sendBtn&&(this.isGenerating?(this.sendBtn.disabled=!1,this.sendBtn.classList.add("gnv-stop-mode"),this.sendBtn.setAttribute("aria-label","Stop generating"),this.sendBtn.setAttribute("title","Stop generating"),this.sendBtn.innerHTML=z.stop(13)):(this.sendBtn.classList.remove("gnv-stop-mode"),this.sendBtn.setAttribute("aria-label","Send message"),this.sendBtn.setAttribute("title","Send message"),this.sendBtn.innerHTML=z.send(16),this.sendBtn.disabled=!(((n=(t=this.inputEl)==null?void 0:t.value)==null?void 0:n.trim().length)>0)))}abortActiveGeneration(){const e=this.activeGeneration;e&&(e.aborted=!0,e.timers.forEach(t=>clearTimeout(t)),e.intervals.forEach(t=>clearInterval(t)),e.timers=[],e.intervals=[],typeof e.onAbort=="function"&&e.onAbort(),this.activeGeneration=null,this.isAiResponding=!1,this.setGeneratingState(!1))}renderCotSvg(){return`<svg class="cot-svg preset-flow" viewBox="0 0 260 230" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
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
    </svg>`}getCotLabels(e="en"){return e==="hi"?{thinking:"विचार कर रहा हूँ...",stopped:t=>`रोका गया (${t}s)`,thoughtDone:t=>`Thought for ${t}s`}:e==="hinglish"?{thinking:"Soch raha hoon...",stopped:t=>`Stopped (${t}s)`,thoughtDone:t=>`Thought for ${t}s`}:{thinking:"Reasoning...",stopped:t=>`Stopped (${t}s)`,thoughtDone:t=>`Thought for ${t}s`}}buildThoughtSummaries({prompt:e="",lang:t="en",queryTokens:n=[],scanCount:o=0,docsCount:i=0,docSource:a=null,topMatchLabel:s=null,suggestionsCount:r=0,matched:l=!1}){const c=t==="hi"?"Hindi":t==="hinglish"?"Hinglish":"English",h=Array.isArray(n)&&n.length>0?n.slice(0,4).map(u=>`"${u}"`).join(", "):`"${String(e||"request").trim().slice(0,28)}"`,d=s||a||(r>0?"nearest page actions":"your request");return[`Parsing intent: detected ${c} query and extracted key terms (${h}).`,`Scanning page structure: inspecting ${o} interactive controls across navbar, tabs, and forms.`,a?`Evaluating workflow & memory: matching against loaded docs ("${a}") and self-learned patterns.`:`Evaluating workflow & memory: matching against loaded docs (${i} sections) and self-learned patterns.`,l?`Insight ready: synthesized step-by-step guidance for "${d}".`:`Insight ready: synthesized best available guidance for "${d}".`]}createThinkingBubble(e="en",t=""){const n=this.getCotLabels(e),o=this.buildThoughtSummaries({prompt:t,lang:e,scanCount:0}),i=document.createElement("div");i.className="gnv-message gnv-ai";const a=document.createElement("div");a.className="gnv-bubble";const s=document.createElement("div");s.className="gnv-cot-box";const r=document.createElement("button");r.type="button",r.className="gnv-cot-toggle",r.setAttribute("aria-expanded","true"),r.innerHTML=`
      <span class="gnv-cot-header-left">
        ${this.renderCotSvg()}
        <span class="gnv-cot-status shimmer-text">${this.escapeHtml(n.thinking)} 0.0s</span>
      </span>
      <svg class="gnv-cot-chevron open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    `;const l=document.createElement("div");l.className="accordion-content open",l.innerHTML=`
      <div class="accordion-inner">
        <div class="gnv-cot-trace">
          <div class="thought-line" data-cot-step="0">
            <span class="gnv-thought-dot gnv-thought-dot-1"></span>
            <span class="gnv-thought-text">${this.escapeHtml(o[0])}</span>
          </div>
          <div class="thought-line" data-cot-step="1">
            <span class="gnv-thought-dot gnv-thought-dot-2"></span>
            <span class="gnv-thought-text">${this.escapeHtml(o[1])}</span>
          </div>
          <div class="thought-line" data-cot-step="2">
            <span class="gnv-thought-dot gnv-thought-dot-3"></span>
            <span class="gnv-thought-text">${this.escapeHtml(o[2])}</span>
          </div>
          <div class="thought-line" data-cot-step="3">
            <span class="gnv-thought-dot gnv-thought-dot-4"></span>
            <span class="gnv-thought-text gnv-thought-final">${this.escapeHtml(o[3])}</span>
          </div>
        </div>
      </div>
    `;const c=document.createElement("div");c.className="gnv-answer-body gnv-answer-pending",s.appendChild(r),s.appendChild(l),a.appendChild(s),a.appendChild(c),i.appendChild(a),this.messagesContainer.appendChild(i),this.scrollToBottom();const h=r.querySelector(".cot-svg"),d=r.querySelector(".gnv-cot-status"),u=r.querySelector(".gnv-cot-chevron"),p=Array.from(l.querySelectorAll(".thought-line")),f=Array.from(l.querySelectorAll(".gnv-thought-text")),v={msgEl:i,cotBox:s,cotToggle:r,cotSvg:h,cotStatusEl:d,chevronEl:u,accordionEl:l,thoughtEls:p,thoughtTextEls:f,answerBodyEl:c,startedAt:Date.now(),lang:e,prompt:t,userToggled:!1};return r.addEventListener("click",()=>{v.userToggled=!0;const x=l.classList.toggle("open");r.setAttribute("aria-expanded",String(x)),u==null||u.classList.toggle("open",x)}),v}tokenizeRichText(e=""){const t=[],n=String(e||"").split(/(\*\*[^*]+\*\*)/g);for(const o of n){if(!o)continue;const i=o.startsWith("**")&&o.endsWith("**")&&o.length>4,s=(i?o.slice(2,-2):o).split(/(\s+)/).filter(r=>r.length>0);for(const r of s)t.push({text:r,bold:i&&!/^\s+$/.test(r)})}return t}renderRichTokensSlice(e=[],t=e.length,n=!1){let o="",i=!1;const a=Math.max(0,Math.min(e.length,t));for(let s=0;s<a;s++){const r=e[s];r.bold&&!i?(o+="<strong>",i=!0):!r.bold&&i&&!/^\s+$/.test(r.text)&&(o+="</strong>",i=!1),o+=this.escapeHtml(r.text)}return i&&(o+="</strong>"),n&&(o+='<span class="gnv-stream-cursor">|</span>'),o}completeThinkingBubble(e,t,n={}){var p,f,v,x;if(!e){this.addAiMessage(t);return}const o=t.lang||e.lang||"en",i=this.getCotLabels(o),a=((v=(f=(p=this.aiClient)==null?void 0:p.docsEngine)==null?void 0:f.chunks)==null?void 0:v.length)||0,s=this.buildThoughtSummaries({prompt:t.query||e.prompt,lang:o,queryTokens:t.queryTokens||[],scanCount:n.scanCount||0,docsCount:a,docSource:t.docSource||null,topMatchLabel:t.topMatchLabel||null,suggestionsCount:Array.isArray(t.suggestions)?t.suggestions.length:0,matched:!!(n.matched??(t.steps&&t.steps.length>0))});e.thoughtTextEls.forEach((y,w)=>{s[w]&&(y.textContent=s[w])});const r=this.activeGeneration||{aborted:!1,timers:[],intervals:[]};if(this.activeGeneration=r,this.isFastTestMode()){e.thoughtEls.forEach(y=>y.classList.add("visible")),e.cotStatusEl&&(e.cotStatusEl.textContent=i.thoughtDone("4.4"),e.cotStatusEl.classList.remove("shimmer-text")),(x=e.cotSvg)==null||x.classList.add("cot-done"),e.answerBodyEl.classList.remove("gnv-answer-pending"),e.answerBodyEl.classList.add("gnv-answer-ready"),this.populateAiBubbleContent(e.answerBodyEl,{...t,thoughts:s},!0),this.isAiResponding=!1,this.setGeneratingState(!1),this.activeGeneration=null,this.scrollToBottom();return}const c=2200+Math.floor(Math.random()*551),h=[260+Math.floor(Math.random()*80),820+Math.floor(Math.random()*120),1460+Math.floor(Math.random()*140),c-200],d=setInterval(()=>{if(r.aborted){clearInterval(d);return}const y=((Date.now()-e.startedAt)/1e3).toFixed(1);e.cotStatusEl&&(e.cotStatusEl.textContent=`${i.thinking} ${y}s`)},100);r.intervals.push(d),r.onAbort=()=>{var w,R,k,D;const y=((Date.now()-e.startedAt)/1e3).toFixed(1);(w=e.cotSvg)==null||w.classList.add("cot-done"),e.cotStatusEl&&(e.cotStatusEl.textContent=i.stopped(y),e.cotStatusEl.classList.remove("shimmer-text")),(R=e.answerBodyEl)==null||R.querySelectorAll(".gnv-stream-cursor").forEach(I=>I.remove()),(D=(k=e.answerBodyEl)==null?void 0:k.querySelector(".gnv-post-footer"))==null||D.classList.add("gnv-post-visible")},h.forEach((y,w)=>{const R=setTimeout(()=>{var k;r.aborted||((k=e.thoughtEls[w])==null||k.classList.add("visible"),this.scrollToBottom(!0))},y);r.timers.push(R)});const u=setTimeout(()=>{var R;if(r.aborted)return;clearInterval(d);const y=((Date.now()-e.startedAt)/1e3).toFixed(1);e.thoughtEls.forEach(k=>k.classList.add("visible")),(R=e.cotSvg)==null||R.classList.add("cot-done"),e.cotStatusEl&&(e.cotStatusEl.textContent=i.thoughtDone(y),e.cotStatusEl.classList.remove("shimmer-text"));const w=setTimeout(()=>{r.aborted||(e.answerBodyEl.classList.remove("gnv-answer-pending"),e.answerBodyEl.classList.add("gnv-answer-ready"),this.populateAiBubbleContent(e.answerBodyEl,{...t,thoughts:s,_cotSlot:e},!1,r),this.scrollToBottom(!0))},180);r.timers.push(w)},c);r.timers.push(u)}async copyToClipboard(e){var t;if(!e)return!1;try{if(typeof navigator<"u"&&((t=navigator.clipboard)!=null&&t.writeText))return await navigator.clipboard.writeText(e),!0}catch{}try{const n=document.createElement("textarea");n.value=e,n.setAttribute("readonly",""),n.style.position="fixed",n.style.opacity="0",document.body.appendChild(n),n.select();const o=typeof document.execCommand=="function"?document.execCommand("copy"):!1;return n.remove(),o}catch{return!1}}async handleUserSubmit(){var i,a,s,r,l;const e=this.inputEl.value.trim();if(!e)return;(this.isGenerating||this.isAiResponding)&&this.abortActiveGeneration(),this.lastQuery=e,this.inputEl.value="",this.autoResizeInput(),this.userScrolledUp=!1;const t={aborted:!1,timers:[],intervals:[],onAbort:null};this.activeGeneration=t,this.isAiResponding=!0,this.setGeneratingState(!0),this.addUserMessage(e);const n=this.langMode&&this.langMode!=="auto"?this.langMode:this.aiClient.detectLanguage(e),o=this.createThinkingBubble(n,e);try{const c=this.scanner.scanDOM();(i=this.selfLearner)==null||i.learnFromDom(c.snapshot),this.updateElementBadge(c);const h=((a=this.excludedByQuery)==null?void 0:a.get(e))||new Set,d=await this.aiClient.ask(e,c.snapshot,this.messages,{pageTitle:c.pageTitle,pageH1:c.pageH1,navItems:c.navItems,pageSections:c.pageSections},this.langMode,h);if(t.aborted)return;(r=this.tracker)==null||r.track({query:e,language:d.language||"en",matched:!!d.matched,topMatchLabel:d.topMatchLabel||null,suggestionsShown:!!(d.suggestionsShown||(s=d.suggestions)!=null&&s.length)}),this.completeThinkingBubble(o,{reply:d.reply,steps:d.steps,quickChips:d.quickChips,suggestions:d.suggestions,stillStuckLabel:d.stillStuckLabel,docSource:d.docSource||null,targetKey:d.targetKey||null,topMatchLabel:d.topMatchLabel||null,query:e,queryTokens:d.queryTokens||[],feedbackLabels:d.feedbackLabels||null,lang:d.language},{scanCount:c.count,matched:!!d.matched})}catch(c){t.aborted||this.completeThinkingBubble(o,{reply:`Unable to complete guidance: ${c.message}`,steps:[],lang:n})}finally{(l=this.inputEl)==null||l.focus()}}addUserMessage(e){this.messages.push({role:"user",content:e});const t=document.createElement("div");t.className="gnv-message gnv-user",t.innerHTML=`<div class="gnv-bubble">${this.escapeHtml(e)}</div>`,this.messagesContainer.appendChild(t),this.scrollToBottom()}getDefaultFeedbackLabels(e="en"){return e==="hi"?{helpful:"मददगार",notClear:"स्पष्ट नहीं",copy:"गाइड कॉपी करें",copied:"कॉपी हो गया",guideHeader:"स्टेप-बाय-स्टेप गाइड"}:e==="hinglish"?{helpful:"Helpful",notClear:"Not clear",copy:"Copy Guide",copied:"Copied",guideHeader:"Step-by-Step Guide"}:{helpful:"Helpful",notClear:"Not clear",copy:"Copy Guide",copied:"Copied",guideHeader:"Step-by-Step Guide"}}addAiMessage(e){const t=document.createElement("div");t.className="gnv-message gnv-ai";const n=document.createElement("div");n.className="gnv-bubble";const o=document.createElement("div");o.className="gnv-answer-body gnv-answer-ready",n.appendChild(o),t.appendChild(n),this.messagesContainer.appendChild(t),this.populateAiBubbleContent(o,e,!0),this.scrollToBottom()}formatConversationalSteps(e=[]){if(!Array.isArray(e)||e.length===0)return[];let t="";return e.map(n=>{let o=String(n.action||n.instruction||"").trim();const i=String(n.location||"").trim();return i&&i===t&&o.includes(i)&&(o=o.replace(`${i} में `,"").replace(`${i} mein `,"").replace(`in the ${i}`,"").replace(`${i} — `,"").replace(/\s{2,}/g," ").trim(),o&&(o=o.charAt(0).toUpperCase()+o.slice(1))),i&&(t=i),o})}populateAiBubbleContent(e,{reply:t,steps:n=[],quickChips:o=[],suggestions:i=[],stillStuckLabel:a="",docSource:s=null,targetKey:r=null,topMatchLabel:l=null,query:c="",queryTokens:h=[],feedbackLabels:d=null,thoughts:u=[],lang:p="en",_cotSlot:f=null},v=!1,x=null){var j;this.messages.push({role:"assistant",content:{reply:t,steps:n,thoughts:u,topMatchLabel:l}});const y=d||this.getDefaultFeedbackLabels(p),R=Array.isArray(n)&&n.length>0&&(n.length>=2||!!s||n.some(b=>b.source==="docs"))?this.formatConversationalSteps(n):[],k=document.createElement("div");if(k.className="gnv-response-card",s){const b=document.createElement("div");b.className="gnv-response-meta",b.innerHTML=`<span class="gnv-doc-badge">${z.book(12)} ${this.escapeHtml(s)}</span>`,k.appendChild(b)}const D=document.createElement("div");D.className="gnv-stream-lead",k.appendChild(D);const I=[{el:D,rowEl:null,tokens:this.tokenizeRichText(t||"")}];if(R.length>0){const b=document.createElement("ol");b.className="gnv-stream-steps",R.forEach((T,S)=>{const E=document.createElement("li");E.className="gnv-stream-step";const A=document.createElement("span");A.className="gnv-stream-step-num",A.textContent=`${S+1}.`;const F=document.createElement("span");F.className="gnv-stream-step-text",E.appendChild(A),E.appendChild(F),b.appendChild(E),!v&&!this.isFastTestMode()&&(E.style.display="none"),I.push({el:F,rowEl:E,tokens:this.tokenizeRichText(T)})}),k.appendChild(b)}const B=document.createElement("div");B.className="gnv-post-footer";let N="";i&&i.length>0&&(N=`
        <div class="gnv-suggestions-list">
          ${i.map((b,T)=>`
            <button type="button" class="gnv-suggestion-card" data-suggestion-index="${T}">
              <div class="gnv-suggestion-text">
                ${b.spatialHint?`<span class="gnv-suggestion-kicker">${z.pin(10)} ${this.escapeHtml(b.spatialHint)}</span>`:""}
                <span class="gnv-suggestion-title">${this.escapeHtml(b.title)}</span>
                <span class="gnv-suggestion-hint">${this.escapeHtml(b.hint)}</span>
              </div>
              <span class="gnv-prompt-arrow">${z.chevronRight(14)}</span>
            </button>
          `).join("")}
        </div>
      `);let U="";o&&o.length>0&&(U=`
        <div class="gnv-quick-prompts">
          ${o.map(b=>`
            <button class="gnv-prompt-pill" data-prompt="${this.escapeHtml(b)}">
              <span>${this.escapeHtml(b)}</span>
              <span class="gnv-prompt-arrow">${z.chevronRight(12)}</span>
            </button>
          `).join("")}
        </div>
      `);let O="";if(n&&n.length>0){const b=a?`<button type="button" class="gnv-stuck-chip">${this.escapeHtml(a)}</button>`:"";O=`
        <div class="gnv-guide-toolbar">
          <div class="gnv-feedback-group">
            <button type="button" class="gnv-copy-btn">
              ${z.copy(12)} <span class="gnv-copy-label">${this.escapeHtml(y.copy)}</span>
            </button>
            <button type="button" class="gnv-feedback-btn gnv-helpful-btn">
              ${z.thumbsUp(12)} <span>${this.escapeHtml(y.helpful)}</span>
            </button>
            <button type="button" class="gnv-feedback-btn gnv-notclear-btn">
              ${z.thumbsDown(12)} <span>${this.escapeHtml(y.notClear)}</span>
            </button>
          </div>
          ${b}
        </div>
      `}if(B.innerHTML=`${N}${U}${O}`,e.innerHTML="",e.appendChild(k),e.appendChild(B),n&&n.length>0){const b=B.querySelector(".gnv-copy-btn");b==null||b.addEventListener("click",async()=>{const A=n.map((W,m)=>`${m+1}. ${String(W.action||W.instruction||"").replace(/\*\*/g,"")}`).join(`
`),F=`${String(t||"").replace(/\*\*/g,"")}${A?`

${A}`:""}`.trim();await this.copyToClipboard(F);const L=b.querySelector(".gnv-copy-label");b.classList.add("gnv-copied"),L&&(L.textContent=y.copied),setTimeout(()=>{b.classList.remove("gnv-copied"),L&&(L.textContent=y.copy)},1800)});const T=B.querySelector(".gnv-helpful-btn"),S=B.querySelector(".gnv-notclear-btn"),E=c||this.lastQuery;T==null||T.addEventListener("click",()=>{var A;T.classList.add("gnv-active-helpful"),T.disabled=!0,S&&(S.disabled=!0),(A=this.selfLearner)==null||A.recordFeedback({query:E,tokens:h,targetKey:r,targetLabel:l,helpful:!0})}),S==null||S.addEventListener("click",async()=>{var P,G;S.classList.add("gnv-active-notclear"),S.disabled=!0,T&&(T.disabled=!0),(P=this.selfLearner)==null||P.recordFeedback({query:E,tokens:h,targetKey:r,targetLabel:l,helpful:!1}),E&&r&&(this.excludedByQuery||(this.excludedByQuery=new Map),this.excludedByQuery.has(E)||this.excludedByQuery.set(E,new Set),this.excludedByQuery.get(E).add(r)),this.abortActiveGeneration();const A={aborted:!1,timers:[],intervals:[],onAbort:null};this.activeGeneration=A,this.isAiResponding=!0,this.setGeneratingState(!0);const F=this.createThinkingBubble(p,E||l||"alternative"),L=this.scanner.scanDOM(),W=this.excludedByQuery.get(E)||new Set,m=await this.aiClient.ask(E||l||"help",L.snapshot,this.messages,{pageTitle:L.pageTitle,pageH1:L.pageH1,navItems:L.navItems,pageSections:L.pageSections},p,W);if(A.aborted)return;const C=p==="hi"?"कोई बात नहीं — यह दूसरा विकल्प देखें:":p==="hinglish"?"Koi baat nahi — yeh alternative try karein:":"No problem — here is an alternative way:";if(m&&m.matched&&m.targetKey!==r&&((G=m.steps)==null?void 0:G.length)>0)this.completeThinkingBubble(F,{reply:`${C} ${m.reply}`,steps:m.steps,quickChips:m.quickChips,suggestions:m.suggestions,stillStuckLabel:m.stillStuckLabel,docSource:m.docSource||null,targetKey:m.targetKey||null,topMatchLabel:m.topMatchLabel||null,query:E,queryTokens:m.queryTokens||[],feedbackLabels:m.feedbackLabels||null,lang:m.language||p},{scanCount:L.count,matched:!0});else{const Q=Array.from(W),Z=this.aiClient.getStuckHelp(E,L.snapshot,p,Q);this.completeThinkingBubble(F,{reply:`${C} ${Z.reply}`,suggestions:Z.suggestions,lang:Z.language||p},{scanCount:L.count,matched:!1})}}),(j=B.querySelector(".gnv-stuck-chip"))==null||j.addEventListener("click",()=>{this.abortActiveGeneration();const A={aborted:!1,timers:[],intervals:[],onAbort:null};this.activeGeneration=A,this.isAiResponding=!0,this.setGeneratingState(!0);const F=this.createThinkingBubble(p,this.lastQuery||"help"),{snapshot:L,count:W}=this.scanner.scanDOM(),m=r?[r]:n.map(P=>P.elementLabel).filter(Boolean),C=this.aiClient.getStuckHelp(this.lastQuery,L,p,m);this.completeThinkingBubble(F,{reply:C.reply,suggestions:C.suggestions,lang:C.language},{scanCount:W,matched:!1})})}if(i&&i.length>0&&B.querySelectorAll(".gnv-suggestion-card").forEach(b=>{b.addEventListener("click",()=>{var F,L,W,m;const T=parseInt(b.getAttribute("data-suggestion-index"),10),S=i[T];if(!S)return;const E=c||this.lastQuery,A=((F=this.aiClient.localEngine)==null?void 0:F.tokenize(E,!0))||[];if(E&&S.targetKey&&((L=this.selfLearner)==null||L.recordQueryOutcome({query:E,tokens:A,matched:!0,targetKey:S.targetKey})),S.step){this.abortActiveGeneration();const C={aborted:!1,timers:[],intervals:[],onAbort:null};this.activeGeneration=C,this.isAiResponding=!0,this.setGeneratingState(!0),this.userScrolledUp=!1,this.addUserMessage(S.title);const P=this.createThinkingBubble(p,S.title);this.completeThinkingBubble(P,{reply:S.guideReply||(p==="hi"?`**${S.spatialHint}** में **${S.title}** चुनें।`:p==="hinglish"?`**${S.spatialHint}** mein **${S.title}** par click karein.`:`Head to **${S.title}** in the **${S.spatialHint}**.`),steps:[S.step],query:E,queryTokens:A,targetKey:S.targetKey||null,topMatchLabel:S.title,lang:p},{scanCount:((m=(W=this.scanner)==null?void 0:W.elementsMap)==null?void 0:m.size)||1,matched:!0})}})}),o&&o.length>0&&B.querySelectorAll(".gnv-prompt-pill").forEach(b=>{b.addEventListener("click",()=>{const T=b.getAttribute("data-prompt");T&&(this.inputEl.value=T,this.handleUserSubmit())})}),v||this.isFastTestMode()){I.forEach(b=>{b.rowEl&&(b.rowEl.style.display=""),b.el.innerHTML=this.renderRichTokensSlice(b.tokens,b.tokens.length,!1)}),B.classList.add("gnv-post-visible");return}let q=0,M=0;const Y=()=>{if(x!=null&&x.aborted)return;if(q>=I.length){B.classList.add("gnv-post-visible"),this.isAiResponding=!1,this.setGeneratingState(!1),this.activeGeneration=null,f&&!f.userToggled&&setTimeout(()=>{var A,F,L;f&&!f.userToggled&&((A=f.accordionEl)==null||A.classList.remove("open"),(F=f.cotToggle)==null||F.setAttribute("aria-expanded","false"),(L=f.chevronEl)==null||L.classList.remove("open"))},420),this.scrollToBottom(!0);return}const b=I[q];if(b.rowEl&&b.rowEl.style.display==="none"&&(b.rowEl.style.display=""),M>=b.tokens.length){b.el.innerHTML=this.renderRichTokensSlice(b.tokens,b.tokens.length,!1),q+=1,M=0;const A=setTimeout(Y,48);x==null||x.timers.push(A);return}for(M+=1;M<b.tokens.length&&/^\s+$/.test(b.tokens[M-1].text);)M+=1;const T=q===I.length-1&&M>=b.tokens.length;b.el.innerHTML=this.renderRichTokensSlice(b.tokens,M,!T),this.scrollToBottom(!0);const S=18+Math.floor(Math.random()*10),E=setTimeout(Y,S);x==null||x.timers.push(E)};Y()}showTypingIndicator(){return this.createThinkingBubble(this.langMode==="auto"?"en":this.langMode,this.lastQuery||"")}hideTypingIndicator(){}scrollToBottom(e=!1){this.messagesContainer&&(e&&this.userScrolledUp||(this.messagesContainer.scrollTop=this.messagesContainer.scrollHeight))}escapeHtml(e){return e?String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"):""}}const X=100;class xe{constructor({siteKey:e="default-site",webhookUrl:t=""}={}){this.siteKey=e||"default-site",this.webhookUrl=t||"",this.storageKey=`gnvia_insights_${this.siteKey}`,this.memoryEvents=[],this.loadFromStorage()}loadFromStorage(){try{if(typeof localStorage<"u"){const e=localStorage.getItem(this.storageKey);if(e){const t=JSON.parse(e);Array.isArray(t)&&(this.memoryEvents=t.slice(-X))}}}catch{}}saveToStorage(){try{typeof localStorage<"u"&&localStorage.setItem(this.storageKey,JSON.stringify(this.memoryEvents))}catch{}}track({query:e="",language:t="en",matched:n=!1,topMatchLabel:o=null,suggestionsShown:i=!1,path:a=""}){const s=a||(typeof window<"u"&&window.location?`${window.location.pathname}${window.location.hash}`:"/"),r={query:String(e||"").trim(),language:t,matched:!!n,topMatchLabel:o||null,suggestionsShown:!!i,path:s,timestamp:Date.now()};return this.memoryEvents.push(r),this.memoryEvents.length>X&&(this.memoryEvents=this.memoryEvents.slice(-X)),this.saveToStorage(),this.sendWebhook(r),r}sendWebhook(e){if(!this.webhookUrl)return;const t=JSON.stringify({siteKey:this.siteKey,...e});try{if(typeof navigator<"u"&&typeof navigator.sendBeacon=="function"){const n=new Blob([t],{type:"application/json"});if(navigator.sendBeacon(this.webhookUrl,n))return}typeof fetch=="function"&&fetch(this.webhookUrl,{method:"POST",headers:{"Content-Type":"application/json"},body:t,keepalive:!0}).catch(()=>{})}catch{}}getInsights(){const e=[...this.memoryEvents],t=e.length;if(t===0)return{totalQueries:0,matchRate:0,topQueries:[],stuckQueries:[],recentEvents:[]};let n=0;const o=new Map,i=new Map;for(const l of e){l.matched&&(n+=1);const c=l.query.toLowerCase();if(c){const h=o.get(c)||{query:l.query,count:0};if(h.count+=1,o.set(c,h),!l.matched){const d=i.get(c)||{query:l.query,count:0,language:l.language};d.count+=1,i.set(c,d)}}}const a=Math.round(n/t*100),s=Array.from(o.values()).sort((l,c)=>c.count-l.count).slice(0,5),r=Array.from(i.values()).sort((l,c)=>c.count-l.count).slice(0,5);return{totalQueries:t,matchRate:a,topQueries:s,stuckQueries:r,recentEvents:e.slice().reverse()}}}class Se{constructor(){this.isInitialized=!1,this.config=this.readScriptConfig(),this.shadowRoot=null,this.scanner=null,this.docsEngine=null,this.selfLearner=null,this.aiClient=null,this.tracker=null,this.ui=null}readScriptConfig(){if(typeof document>"u")return{apiUrl:"",siteKey:"default-site",devKey:"",webhookUrl:"",docsUrl:"",autoOpen:!1};let e=document.currentScript;if(!e){const r=document.querySelectorAll('script[src*="gnvia"], script[data-gnvia-key], script[data-api-url], script[data-docs-url]');e=r[r.length-1]||null}const t=(e==null?void 0:e.getAttribute("data-api-url"))||"",n=(e==null?void 0:e.getAttribute("data-gnvia-key"))||"default-site",o=(e==null?void 0:e.getAttribute("data-dev-key"))||"",i=(e==null?void 0:e.getAttribute("data-webhook-url"))||"",a=(e==null?void 0:e.getAttribute("data-docs-url"))||"",s=(e==null?void 0:e.getAttribute("data-auto-open"))==="true";return{apiUrl:t,siteKey:n,devKey:o,webhookUrl:i,docsUrl:a,autoOpen:s}}init(e={}){if(this.config={...this.config,...e},this.isInitialized||typeof window>"u"||!document.body)return this.isInitialized&&e.docs&&this.docsEngine&&this.docsEngine.loadDocs(e.docs,e.docsSource||"Inline Docs"),this.isInitialized&&e.docsUrl&&this.docsEngine&&this.docsEngine.autoLoadFromDocument(e.docsUrl),this;this.isInitialized=!0;const t=document.createElement("div");t.id="gnvia-root",t.setAttribute("data-gnvia-internal","true"),document.body.appendChild(t),this.shadowRoot=t.attachShadow({mode:"open"});const n=document.createElement("style");n.textContent=ie,this.shadowRoot.appendChild(n),this.scanner=new se,this.docsEngine=new J({siteKey:this.config.siteKey}),this.selfLearner=new le({siteKey:this.config.siteKey}),this.aiClient=new ye({apiUrl:this.config.apiUrl,siteKey:this.config.siteKey,devKey:this.config.devKey,docsEngine:this.docsEngine,selfLearner:this.selfLearner}),this.tracker=new xe({siteKey:this.config.siteKey,webhookUrl:this.config.webhookUrl}),this.ui=new we({shadowRoot:this.shadowRoot,scanner:this.scanner,aiClient:this.aiClient,tracker:this.tracker,selfLearner:this.selfLearner});const o=this.scanner.scanDOM();return this.selfLearner.learnFromDom(o.snapshot),this.ui.renderWelcome(o.snapshot),this.ui.updateElementBadge(o),e.docs&&this.docsEngine.loadDocs(e.docs,e.docsSource||"Inline Docs"),this.docsEngine.autoLoadFromDocument(this.config.docsUrl),this.scanner.startObserving(i=>{var a,s;(a=this.selfLearner)==null||a.learnFromDom(i.snapshot),(s=this.ui)==null||s.updateElementBadge(i)}),this.config.autoOpen&&setTimeout(()=>this.ui.open(),500),this}open(){var e;(e=this.ui)==null||e.open()}close(){var e;(e=this.ui)==null||e.close()}toggle(){var e;(e=this.ui)==null||e.toggle()}scan(){var e;return(e=this.scanner)==null?void 0:e.scanDOM()}guide(e){this.ui&&(this.ui.open(),this.ui.inputEl.value=e,this.ui.handleUserSubmit())}loadDocs(e,t="App Docs"){return this.docsEngine||(this.docsEngine=new J({siteKey:this.config.siteKey})),this.docsEngine.loadDocs(e,t)}getInsights(){return this.tracker?this.tracker.getInsights():{totalQueries:0,matchRate:0,topQueries:[],stuckQueries:[],recentEvents:[]}}getLearningStats(){return this.selfLearner?this.selfLearner.getLearningStats():{learnedSynonymsCount:0,autoCorrectedQueries:0,helpfulCount:0,notClearCount:0,totalAffinities:0,topWorkflows:[],matchAccuracyImprovement:0}}exportBrain(){return this.selfLearner?this.selfLearner.exportBrain():"{}"}importBrain(e){return this.selfLearner?this.selfLearner.importBrain(e):!1}}const H=new Se;return typeof document<"u"&&(document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>H.init()):H.init()),typeof window<"u"&&(window.Gnvia={open:()=>H.open(),close:()=>H.close(),toggle:()=>H.toggle(),scan:()=>H.scan(),guide:g=>H.guide(g),loadDocs:(g,e)=>H.loadDocs(g,e),getInsights:()=>H.getInsights(),getLearningStats:()=>H.getLearningStats(),exportBrain:()=>H.exportBrain(),importBrain:g=>H.importBrain(g),init:g=>H.init(g),instance:H}),H})();
