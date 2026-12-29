import { useCallback, useEffect, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import Footer from './components/Footer.jsx'
import GlobalErrorBanner from './components/GlobalErrorBanner.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import ResetPasswordScreen from './components/auth/ResetPasswordScreen.jsx'
import PageRouter from './components/PageRouter.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Toasts from './components/Toasts.jsx'
import { MONTH_PAGES } from './domain/constants.js'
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
import { shiftMonth, thisMonth } from './utils/format.js'
import AppThemeProvider from './theme/AppThemeProvider.jsx'
import { Main, SkipLink } from './components/ui/layout.js'

/**
 * Composition root: wires services -> hooks -> pages.
 * Page state lives in usePageNavigation (hash deep-link + last page
 * remembered); only the active page is mounted (see PageRouter).
 * Load failures live in the data hooks (ErrorState + retry per page);
 * the global banner is only for action errors, is dismissible, and
 * clears on navigation, month change, or a success toast.
 */
export default function App() {
  const [err, setErr] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [resetToken, setResetToken] = useState(
    () => new URLSearchParams(window.location.search).get('reset_token') || '')
  const { page, navigate } = usePageNavigation()
  const [month, setMonth] = useState(thisMonth())
  const onError = useCallback(message => setErr(message), [])
  const { theme, resolvedTheme, setTheme } = useTheme()
  const { toasts, notify: pushToast, dismiss } = useToasts()

  const notify = useCallback((text, kind = 'success') => {
    if (kind === 'success') setErr('')
    pushToast(text, kind)
  }, [pushToast])

  const handleNavigate = useCallback(next => {
    setErr('')
    navigate(next)
  }, [navigate])

  const handleMonthChange = useCallback(next => {
    setErr('')
    setMonth(next)
  }, [])

  const { token, authenticate, logout, clearSession } = useAuth({ onError })
  const services = useMemo(
    () => createServices(createApiClient({ token, onUnauthorized: clearSession })),
    [token, clearSession],
  )

  const monthData = useMonthData(services, token, month)
  const extras = useMonthlyExtras(services, token, month)
  const annualData = useAnnual(services, token, page === 'annual')
  const balanceData = useBalance(services, token, page === 'balance')
  const goalsData = useGoals(services, token)
  const actions = useBudgetActions({
    services, monthData, extras, reloadAnnual: annualData.reload, balanceData,
  })

  // Arrow-key month navigation on month pages (RTL: the previous-month
  // chevron points right, so ArrowRight = previous, ArrowLeft = next).
  // Never while typing, in a modal, or with a dropdown open.
  useEffect(() => {
    if (!token || !MONTH_PAGES.has(page)) return
    const onKey = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = document.activeElement
      const tag = el?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el?.isContentEditable) return
      if (el?.getAttribute?.('aria-expanded') === 'true') return
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return
      e.preventDefault()
      handleMonthChange(shiftMonth(month, e.key === 'ArrowRight' ? -1 : 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [token, page, month, handleMonthChange])

  const closeReset = () => {
    setResetToken('')
    const url = new URL(window.location.href)
    url.searchParams.delete('reset_token')
    window.history.replaceState(null, '', url.pathname + url.search + url.hash)
  }

  if (resetToken) {
    return (
      <AppThemeProvider themeKey={resolvedTheme}>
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
      <AppThemeProvider themeKey={resolvedTheme}><LoginScreen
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
    <AppThemeProvider themeKey={resolvedTheme}>
      <SkipLink href="#main-content" onClick={skipToContent}>דילוג לתוכן</SkipLink>
      <Header
        page={page}
        onPageChange={handleNavigate}
        month={month}
        onMonthChange={handleMonthChange}
        onLogout={logout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <Main id="main-content" tabIndex={-1}>
        <ErrorBoundary key={page}>
        <PageRouter
          page={page}
          month={month}
          monthData={monthData}
          extras={extras}
          annualData={annualData}
          balanceData={balanceData}
          goalsData={goalsData}
          services={services}
          theme={theme}
          setTheme={setTheme}
          navigate={handleNavigate}
          notify={notify}
          onError={onError}
          actions={actions}
        />
        </ErrorBoundary>
        <Footer />
        <GlobalErrorBanner message={err} onDismiss={() => setErr('')} />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </Main>
    </AppThemeProvider>
  )
}
