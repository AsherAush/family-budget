import { useCallback, useEffect, useState } from 'react'

import { THEME_META } from '../theme/themes.js'
/** Themes: [key, label, iconKey]. */
export const THEMES = THEME_META
const KEY = 'theme'
const valid = t => THEMES.some(([key]) => key === t) ? t : 'light'

/** Theme choice persisted in localStorage; colors come from styled-components ThemeProvider. */
export function useTheme() {
  const [theme, setThemeState] = useState(() => valid(localStorage.getItem(KEY)))
  useEffect(() => {
    localStorage.setItem(KEY, theme)
  }, [theme])
  const setTheme = useCallback(t => setThemeState(valid(t)), [])
  return { theme, setTheme }
}
