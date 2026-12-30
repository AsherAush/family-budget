import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import AdminPendingBanner from './components/AdminPendingBanner.jsx'
import GlobalErrorBanner from './components/GlobalErrorBanner.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import ResetPasswordScreen from './components/auth/ResetPasswordScreen.jsx'
import PageRouter from './components/PageRouter.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Toasts from './components/Toasts.jsx'
import GuidedTour from './components/tour/GuidedTour.jsx'
import AddTransactionDialog from './components/shell/AddTransactionDialog.jsx'
import MobileNav from './components/shell/MobileNav.jsx'
import Sidebar from './components/shell/Sidebar.jsx'
import TopBar from './components/shell/TopBar.jsx'
import { ContentColumn, ShellGrid } from './components/shell/AppShell.styles.js'
import { MONTH_PAGES, PAGE_META } from './domain/constants.js'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useBudgetActions } from './hooks/useBudgetActions.js'
import { useGoals } from './hooks/useGoals.js'
import { useGuidedTour } from './hooks/useGuidedTour.js'
import { useHouseholds } from './hooks/useHouseholds.js'
import { useMonthData } from './hooks/useMonthData.js'
import { useMonthlyExtras } from './hooks/useMonthlyExtras.js'
import { usePageNavigation } from './hooks/usePageNavigation.js'
import { useTheme } from './hooks/useTheme.js'
import { useToasts } from './hooks/useToasts.js'
import { monthLabel, shiftMonth } from './utils/format.js'
import AppThemeProvider from './theme/AppThemeProvider.jsx'
import { Main, SkipLink } from './components/ui/layout.js'

/**
 * Composition root: wires services -> hooks -> shell -> pages.
 * Page + period state lives in usePageNavigation (#page/YYYY-MM,
 * #annual/YYYY); only the active page is mounted (see PageRouter).
 * Shell: right RTL sidebar (desktop) / bottom nav (mobile), minimal
 * top bar with the page h1 + period picker, global add-transaction
 * dialog. Theme is chosen in Settings only.
 * Workspaces: a user can belong to their own household and a shared
 * one; useHouseholds owns the active id, which feeds the API
 * client's X-Household-Id header. Switching recreates `services`, so
 * every data hook reloads, and each hook tags its data with the
 * workspace so the previous one never renders under the new name.
 * Load failures live in the data hooks (ErrorState + retry per page);
 * the global banner is only for action errors, is dismissible, and
 * clears on navigation, period change, or a success toast.
 */
export default function App() {
  const [err, setErr] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [pendingCount, setPendingCount] = useState(0)
  const [addOpen, setAddOpen] = useState(false)
  const [resetToken, setResetToken] = useState(
    () => new URLSearchParams(window.location.search).get('reset_token') || '')
  const { page, month, year, navigate, setMonth, setYear } = usePageNavigation()
  const onError = useCallback(message => setErr(message), [])
  const { theme, resolvedTheme, setTheme } = useTheme()
  const { toasts, notify: pushToast, dismiss, pause, resume } = useToasts()

  const notify = useCallback((text, kind = 'success', options) => {
    if (kind === 'success') setErr('')
    pushToast(text, kind, options)
  }, [pushToast])

  const handleNavigate = useCallback((next, period) => {
    setErr('')
    navigate(next, period)
  }, [navigate])

  const handleMonthChange = useCallback(next => {
    setErr('')
    setMonth(next)
  }, [setMonth])

  const handleYearChange = useCallback(next => {
    setErr('')
    setYear(next)
  }, [setYear])

  const { token, email, displayName, setIdentity, authenticate, authenticateWithGoogle, logout, clearSession } = useAuth({ onError, onNotice: setAuthNotice })
  const { tourOpen, startTour, closeTour } = useGuidedTour({ token, email })
  // Token-only services: identity + the households list itself must
  // not depend on (or retrigger with) the active workspace.
  const baseServices = useMemo(
    () => createServices(createApiClient({ token, onUnauthorized: clearSession })),
    [token, clearSession],
  )
  const {
    households, activeId: householdId, activeHousehold, isViewer,
    select: selectHousehold, refresh: refreshHouseholds,
  } = useHouseholds({ token, email, householdService: baseServices.householdService })
  const services = useMemo(
    () => createServices(createApiClient({
      token, householdId, onUnauthorized: clearSession,
    })),
    [token, householdId, clearSession],
  )

  // Refresh identity + admin pending-approval count on login and on
  // every navigation, so the banner clears right after approving.
  useEffect(() => {
    if (!token) { setPendingCount(0); return }
    baseServices.authService.me().then(me => {
      setIdentity(me)
      setPendingCount(me.is_admin ? (me.pending_count || 0) : 0)
    }).catch(() => {})
  }, [token, baseServices, setIdentity, page])

  // Switching workspace: drop the action banner and any open add
  // dialog (its categories belong to the previous workspace).
  const handleSelectHousehold = useCallback(id => {
    setErr('')
    setAddOpen(false)
    selectHousehold(id)
  }, [selectHousehold])

  const monthData = useMonthData(services, token, month, householdId)
  const extras = useMonthlyExtras(services, token, month, householdId)
  const annualData = useAnnual(services, token, page === 'annual', year, householdId)
  const balanceData = useBalance(services, token, page === 'balance', householdId)
  const goalsData = useGoals(services, token, householdId)
  const actions = useBudgetActions({
    services, monthData, extras, reloadAnnual: annualData.reload, balanceData,
  })

  // Undo restores always run against the latest hooks/month, even if
  // the user navigated while the undo toast was up: the toast holds
  // this stable callback, the ref holds the current recreators.
  const restoreRef = useRef({})
  restoreRef.current = {
    transaction: snap => actions.withExtrasReload(monthData.addTransaction)(snap),
    balance: snap => balanceData.addItem(snap),
    goal: snap => goalsData.addGoal(snap),
    recurring: snap => extras.addRecurring(snap),
    budget: snap => extras.setBudget(snap),
  }
  const restoreDeleted = useCallback(
    (kind, snapshot) => restoreRef.current[kind](snapshot), [])

  // document.title per page (+ period where the page has one).
  useEffect(() => {
    if (!token) { document.title = 'התקציב שלנו'; return }
    const period = MONTH_PAGES.has(page) ? ' · ' + monthLabel(month)
      : page === 'annual' ? ' · ' + year : ''
    document.title = PAGE_META[page].label + period + ' · התקציב שלנו'
  }, [token, page, month, year])

  // Move focus to the page heading on page change (not first load),
  // without scrolling — navigate() already scrolls to top, and
  // back/forward keep their scroll position.
  const prevPageRef = useRef(null)
  useEffect(() => {
    if (!token) { prevPageRef.current = null; return }
    if (prevPageRef.current && prevPageRef.current !== page) {
      document.getElementById('page-title')?.focus({ preventScroll: true })
    }
    prevPageRef.current = page
  }, [token, page])

  // Arrow-key period navigation (RTL: previous points right, so
  // ArrowRight = previous, ArrowLeft = next) on month pages and
  // annual. Never while typing, in a modal, or with a dropdown open.
  useEffect(() => {
    if (!token || (!MONTH_PAGES.has(page) && page !== 'annual')) return
    const onKey = e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const el = document.activeElement
      const tag = el?.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || el?.isContentEditable) return
      if (el?.getAttribute?.('aria-expanded') === 'true') return
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return
      e.preventDefault()
      const delta = e.key === 'ArrowRight' ? -1 : 1
      if (page === 'annual') handleYearChange(year + delta)
      else handleMonthChange(shiftMonth(month, delta))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [token, page, month, year, handleMonthChange, handleYearChange])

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
        <Toasts toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} />
      </AppThemeProvider>
    )
  }

  if (!token) {
    return (
      <AppThemeProvider themeKey={resolvedTheme}><LoginScreen
        error={err}
        notice={authNotice}
        onAuthenticate={(mode, loginEmail, password) =>
          authenticate(services.authService, mode, loginEmail, password)}
        onForgotPassword={services.authService.forgotPassword}
        loadAuthConfig={services.authService.config}
        onGoogleLogin={credential =>
          authenticateWithGoogle(services.authService, credential)}
        themeKey={resolvedTheme}
      /></AppThemeProvider>
    )
  }

  // preventDefault keeps the #page/period deep-link hash intact.
  const skipToContent = e => {
    e.preventDefault()
    document.getElementById('main-content')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }

  // Viewers cannot write; the shell add buttons are disabled too,
  // this guards every other path to the dialog.
  const openAdd = () => { if (isViewer) return; setErr(''); setAddOpen(true) }

  return (
    <AppThemeProvider themeKey={resolvedTheme}>
      <SkipLink href="#main-content" onClick={skipToContent}>דילוג לתוכן</SkipLink>
      <ShellGrid>
        <Sidebar
          page={page}
          onNavigate={handleNavigate}
          onAddTransaction={openAdd}
          displayName={displayName}
          onLogout={logout}
          households={households}
          activeHouseholdId={householdId}
          activeHousehold={activeHousehold}
          onSelectHousehold={handleSelectHousehold}
          isViewer={isViewer}
          onStartTour={startTour}
        />
        <ContentColumn>
          <TopBar
            page={page}
            month={month}
            onMonthChange={handleMonthChange}
            year={year}
            onYearChange={handleYearChange}
            households={households}
            activeHouseholdId={householdId}
            activeHousehold={activeHousehold}
            onSelectHousehold={handleSelectHousehold}
          />
          <Main id="main-content" tabIndex={-1}>
            <ErrorBoundary key={page}>
              <PageRouter
                page={page}
                month={month}
                year={year}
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
                restoreDeleted={restoreDeleted}
                onError={onError}
                actions={actions}
                email={email}
                displayName={displayName}
                onLogout={logout}
                households={households}
                activeHouseholdId={householdId}
                activeHousehold={activeHousehold}
                onSelectHousehold={handleSelectHousehold}
                refreshHouseholds={refreshHouseholds}
                onStartTour={startTour}
              />
            </ErrorBoundary>
          </Main>
        </ContentColumn>
      </ShellGrid>
      <MobileNav
        page={page}
        onNavigate={handleNavigate}
        onAddTransaction={openAdd}
        displayName={displayName}
        onLogout={logout}
        isViewer={isViewer}
        onStartTour={startTour}
      />
      {addOpen && (
        <AddTransactionDialog
          month={month}
          structure={monthData.structure}
          onAdd={actions.withExtrasReload(monthData.addTransaction)}
          onClose={() => setAddOpen(false)}
          notify={notify}
        />
      )}
      <GuidedTour open={tourOpen} onClose={closeTour} navigate={handleNavigate} currentPage={page} />
      <AdminPendingBanner count={page === 'settings' ? 0 : pendingCount}
        onOpenSettings={() => handleNavigate('settings')} />
      <GlobalErrorBanner message={err} onDismiss={() => setErr('')} />
      <Toasts toasts={toasts} onDismiss={dismiss} onPause={pause} onResume={resume} />
    </AppThemeProvider>
  )
}
