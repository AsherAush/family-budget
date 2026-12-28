// Smoke test: render App in jsdom via Vite SSR.
// Catches module-eval / first-render crashes (e.g. styled-components API misuse)
// that a plain build cannot see. Run: npm run smoke
import { JSDOM } from 'jsdom'
const dom = new JSDOM('<!doctype html><html dir="rtl"><body><div id="root"></div></body></html>',
  { url: 'http://localhost:5173/' })
for (const k of ['window','document','localStorage','HTMLElement','Node','getComputedStyle'])
  globalThis[k] = dom.window[k] ?? dom.window
globalThis.window = dom.window
globalThis.document = dom.window.document
globalThis.localStorage = dom.window.localStorage

const { createServer } = await import('vite')
const React = (await import('react')).default
const { renderToString } = await import('react-dom/server')
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom',
  logLevel: 'error', ssr: { noExternal: ['styled-components'] } })
try {
  const { default: App } = await vite.ssrLoadModule('/src/App.jsx')
  const html = renderToString(React.createElement(App))
  if (!html || html.length < 50) throw new Error('App rendered empty')
  console.log('smoke ok, rendered', html.length, 'chars')
} finally { await vite.close() }
