import { useCallback, useEffect, useState } from 'react'

import {
  THEME_META, migrateThemePreference, resolveThemeKey, themes,
} from '../theme/themes.js'

/** User-facing theme options: [preference, label, iconKey] — exactly 3. */
export const THEMES = THEME_META
const KEY = 'theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

const systemPrefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia(DARK_QUERY).matches

/**
 * Theme preference (light | dark | system, default light) persisted in
 * localStorage. Legacy ocean/sunset/forest migrate to dark on first
 * read and are overwritten with the migrated value. `system` follows
 * the OS live: an OS scheme change re-renders with the other theme.
 * Returns the preference (`theme`, for pickers) and the resolved
 * theme key (`resolvedTheme`, for AppThemeProvider).
 */
export function useTheme() {
  const [theme, setThemeState] = useState(
    () => migrateThemePreference(localStorage.getItem(KEY)))
  const [osDark, setOsDark] = useState(systemPrefersDark)
  const resolvedTheme = resolveThemeKey(theme, osDark)

  useEffect(() => {
    localStorage.setItem(KEY, theme)
  }, [theme])

  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY)
    const onChange = e => setOsDark(e.matches)
    setOsDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  // Keep browser chrome (theme-color) + data-theme in sync with the
  // resolved theme, including live OS changes under `system`.
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', themes[resolvedTheme].themeColor)
  }, [resolvedTheme])

  const setTheme = useCallback(t => setThemeState(migrateThemePreference(t)), [])
  return { theme, resolvedTheme, setTheme }
}
