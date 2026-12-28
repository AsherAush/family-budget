import { useCallback, useEffect, useState } from 'react'

/** Themes: [key, label, iconKey]. */
export const THEMES = [
  ['dark', 'כהה פרימיום', 'moon'],
  ['light', 'בהיר נקי', 'sun'],
  ['ocean', 'אוקיינוס', 'waves'],
  ['sunset', 'שקיעה', 'sunset'],
  ['forest', 'ירוק רגוע', 'sprout'],
]
const KEY = 'theme'
const valid = t => THEMES.some(([key]) => key === t) ? t : 'light'

/** Theme choice persisted in localStorage, applied as data-theme on <html>. */
export function useTheme() {
  const [theme, setThemeState] = useState(() => valid(localStorage.getItem(KEY)))
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(KEY, theme)
  }, [theme])
  const setTheme = useCallback(t => setThemeState(valid(t)), [])
  return { theme, setTheme }
}
