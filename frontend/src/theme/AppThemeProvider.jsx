import { ThemeProvider } from 'styled-components'
import { themes } from './themes.js'
import { GlobalStyle } from './GlobalStyle.js'
/** styled-components ThemeProvider + global styles for the chosen theme key. */
export default function AppThemeProvider({ themeKey, children }) {
  return (
    <ThemeProvider theme={themes[themeKey] || themes.light}>
      <GlobalStyle />{children}
    </ThemeProvider>
  )
}
