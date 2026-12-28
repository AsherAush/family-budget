import { useCallback, useEffect, useState } from 'react'

export const THEMES = [
  ['dark', '🌙 כהה פרימיום'],
  ['light', '☀️ בהיר נקי'],
  ['ocean', '🌊 אוקיינוס'],
  ['sunset', '🌅 שקיעה'],
  ['forest', '🌿 ירוק רגוע'],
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
