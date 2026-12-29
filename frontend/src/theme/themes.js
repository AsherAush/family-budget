import { baseTokens, categoryPalettes } from './tokens.js'

/**
 * One visual identity, two resolved themes (audit E): Light + full Dark.
 * The user-facing preference is light | dark | system (see useTheme);
 * `system` resolves via prefers-color-scheme. Ocean/Sunset/Forest were
 * removed — stored values migrate to dark (all three were dark themes).
 *
 * Semantic tokens: income / expense / saving / warning / error (+Soft
 * tinted surfaces, +Strong filled surfaces where white text must clear
 * WCAG AA). Legacy aliases (green/red/blue/amber/violet) point at the
 * semantic tokens so untouched page styles stay theme-correct.
 * Dark is layered depth, not inverted: bg -> panel -> panel2/input,
 * hairlines lighten instead of shadows deepening.
 */

const lightColors = {
  colorScheme: 'light',
  bg: '#f7f8fa', panel: '#ffffff', panel2: '#f1f3f6',
  border: '#e6e8ec', text: '#202124', muted: '#5f6368',
  accent: '#2f5cff', accentHover: '#1d4ed8', accentStrong: '#1d4ed8',
  accentSoft: '#e7edff', accentText: '#1d4ed8', onAccent: '#ffffff', onAccentNegative: '#ffe1de',
  heroBg: 'linear-gradient(135deg, #2f5cff 0%, #1d4ed8 100%)',
  income: '#137333', incomeSoft: '#e6f4ea', incomeStrong: '#0d652d',
  expense: '#c5221f', expenseSoft: '#fce8e6', expenseStrong: '#a50e0e',
  saving: '#7c3aed', savingSoft: '#f0eaff', savingStrong: '#6d28d9',
  warning: '#935000', warningSoft: '#fef7e0', warningStrong: '#935000',
  error: '#c5221f', errorSoft: '#fce8e6', errorStrong: '#a50e0e',
  success: '#137333', info: '#2f5cff',
  inputBg: '#ffffff', hover: '#eef1f6', rowHover: '#f7f8fa',
  rowBorder: '#eef0f2', topbar: 'rgba(255,255,255,.94)',
  tabsBg: '#eef1f6', track: '#e6e8ec', overlay: 'rgba(32,33,36,.5)',
  shadow: 'rgba(60,64,67,.10)',
  shadowSm: '0 1px 2px rgba(60,64,67,.10), 0 1px 6px rgba(60,64,67,.06)',
  shadowMd: '0 4px 16px rgba(60,64,67,.14), 0 1px 4px rgba(60,64,67,.08)',
  shadowLg: '0 24px 64px rgba(60,64,67,.22), 0 2px 8px rgba(60,64,67,.10)',
  themeColor: '#f7f8fa',
}

const darkColors = {
  colorScheme: 'dark',
  bg: '#0b0d10', panel: '#161a1f', panel2: '#1e242c',
  border: 'rgba(255,255,255,.09)', text: '#f5f5f7', muted: '#a7adb8',
  accent: '#8ab4ff', accentHover: '#a8c7ff', accentStrong: '#2f5cff',
  accentSoft: 'rgba(122,162,255,.18)', accentText: '#8ab4ff', onAccent: '#ffffff', onAccentNegative: '#ffd7d2',
  heroBg: 'linear-gradient(135deg, #2b3a63 0%, #1d2a4d 100%)',
  income: '#30d158', incomeSoft: 'rgba(48,209,88,.16)', incomeStrong: '#1e7e34',
  expense: '#ff6961', expenseSoft: 'rgba(255,105,97,.16)', expenseStrong: '#d70015',
  saving: '#c4b5fd', savingSoft: 'rgba(167,139,250,.20)', savingStrong: '#7c3aed',
  warning: '#ff9f0a', warningSoft: 'rgba(255,159,10,.16)', warningStrong: '#b06000',
  error: '#ff6961', errorSoft: 'rgba(255,105,97,.16)', errorStrong: '#d70015',
  success: '#30d158', info: '#8ab4ff',
  inputBg: '#1e242c', hover: '#262e38', rowHover: '#1b2129',
  rowBorder: 'rgba(255,255,255,.06)', topbar: 'rgba(11,13,16,.92)',
  tabsBg: '#1e242c', track: '#262e38', overlay: 'rgba(0,0,0,.62)',
  shadow: 'rgba(0,0,0,.45)',
  shadowSm: '0 1px 2px rgba(0,0,0,.45)',
  shadowMd: '0 4px 16px rgba(0,0,0,.5), 0 1px 4px rgba(0,0,0,.4)',
  shadowLg: '0 24px 64px rgba(0,0,0,.6), 0 2px 8px rgba(0,0,0,.45)',
  themeColor: '#0b0d10',
}

/** Legacy color aliases -> semantic tokens (kept until pages migrate). */
const withAliases = colors => ({
  ...colors,
  green: colors.income, red: colors.expense, redStrong: colors.expenseStrong,
  blue: colors.saving, violet: colors.saving, amber: colors.warning,
})

/** Resolved themes only — `system` is a preference, never a theme key. */
export const themes = {
  light: {
    ...baseTokens, ...withAliases(lightColors),
    name: 'light', categoryPalette: categoryPalettes.light,
  },
  dark: {
    ...baseTokens, ...withAliases(darkColors),
    name: 'dark', categoryPalette: categoryPalettes.dark,
  },
}

/** Exactly three user-facing options: [preference, label, iconKey]. */
export const THEME_META = [
  ['light', 'בהיר', 'sun'],
  ['dark', 'כהה', 'moon'],
  ['system', 'לפי המערכת', 'settings'],
]

export const THEME_PREFERENCES = THEME_META.map(([key]) => key)

/** Removed themes were all dark, so they migrate to dark, not light. */
export const LEGACY_THEME_MIGRATION = { ocean: 'dark', sunset: 'dark', forest: 'dark' }

/** Stored value -> valid preference (legacy values migrate, junk -> light). */
export function migrateThemePreference(stored) {
  if (THEME_PREFERENCES.includes(stored)) return stored
  return LEGACY_THEME_MIGRATION[stored] || 'light'
}

/** Preference + OS scheme -> resolved theme key ('light' | 'dark'). */
export const resolveThemeKey = (preference, systemPrefersDark) =>
  preference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : preference
