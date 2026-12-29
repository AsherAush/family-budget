/**
 * Design tokens — the single source for every non-color scale.
 * Colors live in themes.js (per resolved theme); everything here is
 * theme-independent and is spread onto the theme object, so styled
 * components read e.g. `theme.spacing[4]`, `theme.radii.lg`,
 * `theme.typography.h2`, `theme.media.md`, `theme.motion.fast`.
 * Audit section E: replace ad-hoc sizes/gaps/radii/breakpoints with
 * these scales in shared primitives first; page styles migrate over time.
 */

export const spacing = {
  0: '0', 1: '4px', 2: '8px', 3: '12px', 4: '16px',
  5: '20px', 6: '24px', 8: '32px', 10: '40px', 12: '48px',
}

export const radii = { sm: '8px', md: '12px', lg: '16px', xl: '20px', pill: '999px' }

/** Heebo stays (audit E). No half-pixel sizes. Financial numbers always
    tabular-nums (GlobalStyle + Amount/KpiCard), weight 700 for KPI. */
export const typography = {
  fontFamily: "'Heebo', 'Segoe UI', system-ui, -apple-system, Arial, sans-serif",
  display: { size: '40px', weight: 800, lineHeight: 1.25 },
  h1: { size: '24px', weight: 700, lineHeight: 1.4 },
  h2: { size: '18px', weight: 700, lineHeight: 1.4 },
  h3: { size: '15px', weight: 600, lineHeight: 1.45 },
  body: { size: '16px', weight: 400, lineHeight: 1.55 },
  bodySm: { size: '14px', weight: 400, lineHeight: 1.55 },
  label: { size: '12px', weight: 600, lineHeight: 1.45 },
  caption: { size: '11px', weight: 500, lineHeight: 1.45 },
  kpi: { size: '28px', weight: 700, lineHeight: 1.35 },
}

export const breakpoints = { sm: 640, md: 820, monthly: 900, lg: 1024 }
/** Ready-made media queries: `@media ${({ theme }) => theme.media.md}`. */
export const media = {
  sm: `(max-width: ${breakpoints.sm}px)`,
  md: `(max-width: ${breakpoints.md}px)`,
  lg: `(max-width: ${breakpoints.lg}px)`,
  monthly: `(max-width: ${breakpoints.monthly}px)`,
  upMd: `(min-width: ${breakpoints.md + 1}px)`,
  upLg: `(min-width: ${breakpoints.lg + 1}px)`,
}

/** Select dropdown sits above Dialog (it portals to body from inside
    dialogs); toasts above both; skip-link topmost. */
export const zIndex = {
  base: 0, sticky: 10, nav: 40, header: 50,
  dialog: 900, select: 1000, toast: 1100, skipLink: 1200,
}

export const motion = {
  fast: '120ms', base: '180ms', slow: '280ms', page: '200ms',
  easing: 'cubic-bezier(.2, 0, 0, 1)',
  easeOut: 'cubic-bezier(0, 0, .2, 1)',
}

/**
 * Category palette: fixed category -> color, stable across ranking,
 * donut, side-nav, tables and selects (audit E). Per-theme variants:
 * dark colors are lightened to clear ~3:1 on the dark panel.
 * Unknown/custom categories hash deterministically into the palette,
 * so the same name always gets the same color everywhere.
 */
export const CATEGORY_ORDER = [
  'משכורת', 'הכנסות נוספות', 'דיור', 'תקשורת', 'ביטוח ובריאות',
  'רכב ותחבורה', 'חינוך וילדים', 'לבוש וטיפוח', 'סופר, מזון ופארם',
  'פנאי ובילויים', 'מימון ובנקים', 'תרומות', 'אחרות / חריגות',
  'חיסכון והשקעות', 'הכנסות', 'השקעות וחסכונות',
]

export const categoryPalettes = {
  light: [
    '#1d4ed8', '#0e7490', '#b45309', '#6d28d9', '#be123c', '#0369a1',
    '#c2410c', '#a21caf', '#15803d', '#db2777', '#475569', '#0f766e',
    '#78716c', '#7c3aed', '#188038', '#9334e6',
  ],
  dark: [
    '#7aa2ff', '#38bdf8', '#fbbf24', '#c4b5fd', '#fb7185', '#7dd3fc',
    '#fdba74', '#f0abfc', '#4ade80', '#f9a8d4', '#94a3b8', '#2dd4bf',
    '#a8a29e', '#a78bfa', '#30d158', '#d8b4fe',
  ],
}

const hashName = name => {
  let h = 0
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0
  return h
}

/** Color for a category in the active theme: `getCategoryColor(theme, name)`. */
export function getCategoryColor(theme, category) {
  const palette = theme?.categoryPalette || categoryPalettes.light
  const known = CATEGORY_ORDER.indexOf(category)
  const index = known >= 0 ? known : hashName(String(category || '')) % palette.length
  return palette[index % palette.length]
}

/** Semantic color for a transaction type: income/expense/saving tokens. */
export const getTypeColor = (theme, type) =>
  ({ income: theme.income, expense: theme.expense, saving: theme.saving }[type] || theme.muted)

/** Everything theme-independent, spread onto each resolved theme. */
export const baseTokens = {
  spacing, radii, typography, breakpoints, media, zIndex, motion,
  radius: radii.xl, // legacy alias (theme.radius) — prefer theme.radii.*
}
