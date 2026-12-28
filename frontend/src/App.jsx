import { useCallback, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import ResetPasswordScreen from './components/auth/ResetPasswordScreen.jsx'
import PageRouter from './components/PageRouter.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Toasts from './components/Toasts.jsx'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useBudgetActions } from './hooks/useBudgetActions.js'
import { useGoals } from './hooks/useGoals.js'
import { useMonthData } from './hooks/useMonthData.js'
import { useMonthlyExtras } from './hooks/useMonthlyExtras.js'
import { usePageNavigation } from './hooks/usePageNavigation.js'
import { useTheme } from './hooks/useTheme.js'
import { useToasts } from './hooks/useToasts.js'
import { thisMonth } from './utils/format.js'
import AppThemeProvider from './theme/AppThemeProvider.jsx'
import { ErrorBanner } from './components/ui/text.js'
import { Main, SkipLink } from './components/ui/layout.js'

/**
 * Composition root: wires services -> hooks -> pages.
 * Page state lives in usePageNavigation (hash deep-link + last page
 * remembered); only the active page is mounted (see PageRouter).
 */
export default function App() {
  const [err, setErr] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [resetToken, setResetToken] = useState(
    () => new URLSearchParams(window.location.search).get('reset_token') || '')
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
  const goalsData = useGoals(services, token, onError)
  const actions = useBudgetActions({ services, monthData, extras, reloadAnnual, balanceData })

  const closeReset = () => {
    setResetToken('')
    const url = new URL(window.location.href)
    url.searchParams.delete('reset_token')
    window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  }

  if (resetToken) {
    return (
      <AppThemeProvider themeKey={theme}>
        <ResetPasswordScreen
          token={resetToken}
          onResetPassword={services.authService.resetPassword}
          onDone={() => {
            closeReset(); clearSession(); setErr('')
            setAuthNotice('הסיסמה אופסה בהצלחה. אפשר להיכנס עם הסיסמה החדשה.')
            notify('הסיסמה אופסה בהצלחה')
          }}
          onBack={closeReset}
        />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </AppThemeProvider>
    )
  }

  if (!token) {
    return (
      <AppThemeProvider themeKey={theme}><LoginScreen
        error={err}
        notice={authNotice}
        onAuthenticate={(mode, email, password) =>
          authenticate(services.authService, mode, email, password)}
        onForgotPassword={services.authService.forgotPassword}
      /></AppThemeProvider>
    )
  }

  // preventDefault keeps the #page deep-link hash intact.
  const skipToContent = e => {
    e.preventDefault()
    document.getElementById('main-content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  return (
    <AppThemeProvider themeKey={theme}>
      <SkipLink href="#main-content" onClick={skipToContent}>דילוג לתוכן</SkipLink>
      <Header
        page={page}
        onPageChange={navigate}
        month={month}
        onMonthChange={setMonth}
        onLogout={logout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <Main id="main-content" tabIndex={-1}>
        {err && <ErrorBanner role="alert">{err}</ErrorBanner>}
        <ErrorBoundary key={page}>
        <PageRouter
          page={page}
          month={month}
          monthData={monthData}
          extras={extras}
          balanceData={balanceData}
          goalsData={goalsData}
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
        </ErrorBoundary>
        <Footer />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </Main>
    </AppThemeProvider>
  )
}
