import { createGlobalStyle } from 'styled-components'

/**
 * Global reset/typography from design tokens. Hebrew-safe:
 * letter-spacing normal everywhere, no gradient-clipped text, no
 * text-shadow, heading line-height >= 1.4. Financial numbers are
 * tabular everywhere they can appear (strong, table cells, inputs).
 */
export const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; margin: 0; }
  html {
    scroll-behavior: smooth;
    color-scheme: ${({ theme }) => theme.colorScheme};
    scrollbar-color: color-mix(in srgb, ${({ theme }) => theme.muted} 45%, transparent) transparent;
  }
  body {
    font-family: ${({ theme }) => theme.typography.fontFamily};
    font-size: ${({ theme }) => theme.typography.body.size};
    line-height: ${({ theme }) => theme.typography.body.lineHeight};
    letter-spacing: normal;
    color: ${({ theme }) => theme.text}; background: ${({ theme }) => theme.bg};
    min-height: 100vh; overflow-x: clip; -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
    transition: background ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easing},
      color ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easing};
  }
  ::selection { background: ${({ theme }) => theme.accentSoft}; color: ${({ theme }) => theme.text}; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-thumb {
    background: color-mix(in srgb, ${({ theme }) => theme.muted} 45%, transparent);
    border-radius: ${({ theme }) => theme.radii.pill};
    border: 2px solid transparent; background-clip: content-box; }
  ::-webkit-scrollbar-thumb:hover {
    background: color-mix(in srgb, ${({ theme }) => theme.muted} 65%, transparent);
    background-clip: content-box; }
  ::-webkit-scrollbar-track { background: transparent; }
  h1, h2, h3 { letter-spacing: normal; overflow: visible; }
  h1 {
    font-size: ${({ theme }) => theme.typography.h1.size};
    font-weight: ${({ theme }) => theme.typography.h1.weight};
    line-height: ${({ theme }) => theme.typography.h1.lineHeight};
  }
  h2 {
    font-size: ${({ theme }) => theme.typography.h2.size};
    font-weight: ${({ theme }) => theme.typography.h2.weight};
    line-height: ${({ theme }) => theme.typography.h2.lineHeight};
    margin-bottom: ${({ theme }) => theme.spacing[4]};
  }
  h3 {
    font-size: ${({ theme }) => theme.typography.h3.size};
    font-weight: ${({ theme }) => theme.typography.h3.weight};
    line-height: ${({ theme }) => theme.typography.h3.lineHeight};
  }
  strong, table td, table th { font-variant-numeric: tabular-nums; }
  button, input, select, textarea {
    font: inherit; color: ${({ theme }) => theme.text}; letter-spacing: normal; }
  input[type='number'] { font-variant-numeric: tabular-nums; }
  /* No native number spinners anywhere (AmountInput is the amount field). */
  input[type='number']::-webkit-outer-spin-button,
  input[type='number']::-webkit-inner-spin-button {
    -webkit-appearance: none; margin: 0; }
  input[type='number'] { -moz-appearance: textfield; appearance: textfield; }
  :focus-visible {
    outline: 2px solid color-mix(in srgb, ${({ theme }) => theme.accent} 60%, transparent);
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.radii.sm};
  }
  /* Fields draw their own soft ring (ui/fields.js); a global outline on
     top of it stacked into a harsh double blue border (amount input). */
  input:focus-visible, select:focus-visible, textarea:focus-visible,
  [contenteditable]:focus-visible { outline: none; }
  /* Focusable but invisible file input inside its label (keyboard upload);
     the label shows the focus ring via :focus-within. */
  /* Screen-reader-only text (table captions, chart data tables). */
  .sr-only, .visually-hidden-caption {
    position: absolute; width: 1px; height: 1px; padding: 0;
    margin: -1px; overflow: hidden; clip-path: inset(50%);
    white-space: nowrap; border: 0; }
  .visually-hidden-file {
    position: absolute; width: 1px; height: 1px; opacity: 0;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (forced-colors: active) {
    :focus-visible { outline-color: Highlight; }
  }
  table { width: 100%; border-collapse: collapse; }
  .icon { display: inline-block; flex: none; vertical-align: -0.2em; }
  :where(button, h1, h2, h3) .icon:not(:only-child) { margin-inline-end: 6px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: .01ms !important; scroll-behavior: auto !important; }
    html { scroll-behavior: auto; }
  }
`
