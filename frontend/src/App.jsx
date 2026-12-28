import { useCallback, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import PageRouter from './components/PageRouter.jsx'
import Toasts from './components/Toasts.jsx'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useBudgetActions } from './hooks/useBudgetActions.js'
import { useMonthData } from './hooks/useMonthData.js'
import { useMonthlyExtras } from './hooks/useMonthlyExtras.js'
import { usePageNavigation } from './hooks/usePageNavigation.js'
import { useTheme } from './hooks/useTheme.js'
import { useToasts } from './hooks/useToasts.js'
import { thisMonth } from './utils/format.js'
import AppThemeProvider from './theme/AppThemeProvider.jsx'
import { ErrorBanner } from './components/ui/text.js'
import { Main } from './components/ui/layout.js'

/**
 * Composition root: wires services -> hooks -> pages.
 * Page state lives in usePageNavigation (hash deep-link + last page
 * remembered); only the active page is mounted (see PageRouter).
 */
export default function App() {
  const [err, setErr] = useState('')
  const { page, navigate } = usePageNavigation()
  const [month, setMonth] = useState(thisMonth())
  const onError = useCallback(message => setErr(message), [])
  const { theme, setTheme } = useTheme()
  const { toasts, notify, dismiss } = useToasts()

  const { token, authenticate, logout, clearSession } = useAuth({ onError })
  const services = useMemo(
    () => createServices(createApiClient({ token, onUnauthorized: clearSession })),
    [token, clearSession],
  )

  const monthData = useMonthData(services, token, month, onError)
  const extras = useMonthlyExtras(services, token, month, onError)
  const { year, setYear, annual, reload: reloadAnnual } = useAnnual(services, token, page === 'annual', onError)
  const balanceData = useBalance(services, token, page === 'balance', onError)
  const actions = useBudgetActions({ services, monthData, extras, reloadAnnual, balanceData })

  if (!token) {
    return (
      <AppThemeProvider themeKey={theme}><LoginScreen
        error={err}
        onAuthenticate={(mode, email, password) =>
          authenticate(services.authService, mode, email, password)}
      /></AppThemeProvider>
    )
  }

  return (
    <AppThemeProvider themeKey={theme}>
      <Header
        page={page}
        onPageChange={navigate}
        month={month}
        onMonthChange={setMonth}
        onLogout={logout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <Main>
        {err && <ErrorBanner>{err}</ErrorBanner>}
        <PageRouter
          page={page}
          month={month}
          monthData={monthData}
          extras={extras}
          balanceData={balanceData}
          services={services}
          year={year}
          setYear={setYear}
          annual={annual}
          theme={theme}
          setTheme={setTheme}
          navigate={navigate}
          notify={notify}
          onError={onError}
          actions={actions}
        />
        <Footer />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </Main>
    </AppThemeProvider>
  )
}
