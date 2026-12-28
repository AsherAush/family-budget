import { createGlobalStyle } from 'styled-components'
/** Global reset/typography. Hebrew-safe: letter-spacing normal everywhere,
    no gradient-clipped text, no text-shadow, heading line-height >= 1.4. */
export const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; margin: 0; }
  html { scroll-behavior: smooth; color-scheme: ${({ theme }) => theme.colorScheme}; }
  body {
    font-family: 'Heebo', 'Segoe UI', system-ui, -apple-system, Arial, sans-serif;
    font-size: 16px; line-height: 1.55; letter-spacing: normal;
    color: ${({ theme }) => theme.text}; background: ${({ theme }) => theme.bg};
    min-height: 100vh; -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  ::selection { background: ${({ theme }) => theme.accentSoft}; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-thumb {
    background: color-mix(in srgb, ${({ theme }) => theme.muted} 45%, transparent);
    border-radius: 99px; border: 2px solid transparent; background-clip: content-box; }
  ::-webkit-scrollbar-track { background: transparent; }
  h1, h2, h3 { line-height: 1.4; letter-spacing: normal; overflow: visible; }
  h1 { font-size: 21px; font-weight: 700; }
  h2 { font-size: 20px; font-weight: 700; margin-bottom: 16px; }
  h3 { font-size: 16px; font-weight: 700; }
  strong { font-variant-numeric: tabular-nums; }
  button, input, select, textarea {
    font: inherit; color: ${({ theme }) => theme.text}; letter-spacing: normal; }
  :focus-visible { outline: 2px solid ${({ theme }) => theme.accent}; outline-offset: 2px; }
  /* Focusable but invisible file input inside its label (keyboard upload);
     the label shows the focus ring via :focus-within. */
  .visually-hidden-file {
    position: absolute; width: 1px; height: 1px; opacity: 0;
    overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  @media (forced-colors: active) {
    :focus-visible { outline-color: Highlight; }
  }
  table td { font-variant-numeric: tabular-nums; }
  table { width: 100%; border-collapse: collapse; }
  .icon { display: inline-block; flex: none; vertical-align: -0.2em; }
  :where(button, h1, h2, h3) .icon:not(:only-child) { margin-inline-end: 6px; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: .01ms !important;
      transition-duration: .01ms !important; scroll-behavior: auto !important; }
  }
`
