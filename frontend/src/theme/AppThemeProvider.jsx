import { ThemeProvider } from 'styled-components'
import { themes } from './themes.js'
import { GlobalStyle } from './GlobalStyle.js'

/**
 * styled-components ThemeProvider + global styles.
 * `themeKey` is the RESOLVED theme ('light' | 'dark') — the user
 * preference may be 'system'; useTheme resolves it before this point.
 */
export default function AppThemeProvider({ themeKey, children }) {
  return (
    <ThemeProvider theme={themes[themeKey] || themes.light}>
      <GlobalStyle />{children}
    </ThemeProvider>
  )
}
