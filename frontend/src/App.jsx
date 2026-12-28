import { useCallback, useEffect, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import Toasts from './components/Toasts.jsx'
import { PAGE_KEYS } from './domain/constants.js'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useMonthData } from './hooks/useMonthData.js'
import { useMonthlyExtras } from './hooks/useMonthlyExtras.js'
import { useTheme } from './hooks/useTheme.js'
import { useToasts } from './hooks/useToasts.js'
import AnnualPage from './pages/AnnualPage.jsx'
import BalancePage from './pages/BalancePage.jsx'
import HomePage from './pages/HomePage.jsx'
import InsightsPage from './pages/InsightsPage.jsx'
import MonthlyPage from './pages/MonthlyPage.jsx'
import PlanningPage from './pages/PlanningPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import { thisMonth } from './utils/format.js'

const PAGE_KEY = 'page'
const validPage = p => (PAGE_KEYS.includes(p) ? p : null)
const initialPage = () =>
  validPage(window.location.hash.replace('#', '')) ||
  validPage(localStorage.getItem(PAGE_KEY)) ||
  'home'

/**
 * Composition root: wires services -> hooks -> pages.
 * Page state lives here (hash deep-link + last page remembered);
 * only the active page is mounted.
 */
export default function App() {
  const [err, setErr] = useState('')
  const [page, setPage] = useState(initialPage)
  const [month, setMonth] = useState(thisMonth())
  const onError = useCallback(message => setErr(message), [])
  const { theme, setTheme } = useTheme()
  const { toasts, notify, dismiss } = useToasts()

  const navigate = useCallback(next => {
    if (!validPage(next)) return
    setPage(next)
    localStorage.setItem(PAGE_KEY, next)
    if (window.location.hash !== '#' + next) window.location.hash = next
    window.scrollTo({ top: 0 })
  }, [])

  useEffect(() => {
    const onHash = () => {
      const next = validPage(window.location.hash.replace('#', ''))
      if (next) { setPage(next); localStorage.setItem(PAGE_KEY, next) }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const { token, authenticate, logout, clearSession } = useAuth({ onError })
  const services = useMemo(
    () => createServices(createApiClient({ token, onUnauthorized: clearSession })),
    [token, clearSession],
  )

  const monthData = useMonthData(services, token, month, onError)
  const extras = useMonthlyExtras(services, token, month, onError)
  const { year, setYear, annual, reload: reloadAnnual } = useAnnual(services, token, page === 'annual', onError)
  const balanceData = useBalance(services, token, page === 'balance', onError)

  const handleUpload = useCallback(async (kind, file) => {
    const result = kind === 'bank'
      ? await services.importService.bankStatement(file)
      : await services.importService.invoice(file)
    await Promise.all([monthData.reload(), extras.reload()])
    return result
  }, [services, monthData, extras])

  const refreshAll = useCallback(async () => {
    await Promise.all([monthData.reload(), extras.reload()])
    await Promise.allSettled([reloadAnnual(), balanceData.reload()])
  }, [monthData, extras, reloadAnnual, balanceData])

  const withExtrasReload = useCallback(fn => async (...args) => {
    const result = await fn(...args)
    await extras.reload()
    return result
  }, [extras])

  const handleGenerateRecurring = useCallback(async () => {
    const result = await extras.generateRecurring()
    await monthData.reload()
    return result
  }, [extras, monthData])

  const handleDeleteImported = useCallback(async () => {
    const result = await services.dataService.deleteImported()
    await refreshAll()
    return result
  }, [services, refreshAll])

  const handleDeleteAll = useCallback(async () => {
    const result = await services.dataService.deleteAll()
    await refreshAll()
    return result
  }, [services, refreshAll])

  if (!token) {
    return (
      <LoginScreen
        error={err}
        onAuthenticate={(mode, email, password) =>
          authenticate(services.authService, mode, email, password)}
      />
    )
  }

  return (
    <>
      <Header
        page={page}
        onPageChange={navigate}
        month={month}
        onMonthChange={setMonth}
        onLogout={logout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <main>
        {err && <p className="err banner">{err}</p>}
        <div key={page} className="page-enter">
          {page === 'home' && (
            <HomePage
              summary={monthData.summary}
              insights={extras.insights}
              budgets={extras.budgets}
              transactions={monthData.txs}
              structure={monthData.structure}
              month={month}
              loading={monthData.loading}
              onNavigate={navigate}
              onAddTransaction={withExtrasReload(monthData.addTransaction)}
              onUpload={handleUpload}
              onGenerateRecurring={handleGenerateRecurring}
              notify={notify}
              onError={onError}
            />
          )}
          {page === 'monthly' && (
            <MonthlyPage
              summary={monthData.summary}
              structure={monthData.structure}
              subTotals={monthData.subTotals}
              catTotals={monthData.catTotals}
              transactions={monthData.txs}
              loading={monthData.loading}
              budgets={extras.budgets}
              onAddTransaction={withExtrasReload(monthData.addTransaction)}
              onDeleteTransaction={withExtrasReload(monthData.deleteTransaction)}
              onUpdateTransaction={withExtrasReload(monthData.updateTransaction)}
              onSetBudget={extras.setBudget}
              onDeleteBudget={extras.deleteBudget}
              onExport={() => services.exportService.downloadCsv()}
              notify={notify}
              onUpload={handleUpload}
              onError={onError}
            />
          )}
          {page === 'insights' && (
            <InsightsPage
              insights={extras.insights}
              summary={monthData.summary}
              budgets={extras.budgets}
              loading={extras.loading}
              onNavigate={navigate}
            />
          )}
          {page === 'planning' && (
            <PlanningPage
              recurring={extras.recurring}
              budgets={extras.budgets}
              structure={monthData.structure}
              month={month}
              onAddRecurring={extras.addRecurring}
              onDeleteRecurring={extras.deleteRecurring}
              onGenerateRecurring={handleGenerateRecurring}
              onSetBudget={extras.setBudget}
              notify={notify}
              onError={onError}
            />
          )}
          {page === 'annual' && (
            <AnnualPage year={year} onYearChange={setYear} annual={annual} />
          )}
          {page === 'balance' && (
            <BalancePage
              balance={balanceData.balance}
              onAdd={balanceData.addItem}
              onDelete={balanceData.deleteItem}
              onError={onError}
            />
          )}
          {page === 'settings' && (
            <SettingsPage
              theme={theme}
              onThemeChange={setTheme}
              onExport={() => services.exportService.downloadCsv()}
              onDeleteImported={handleDeleteImported}
              onDeleteAll={handleDeleteAll}
              onError={onError}
              notify={notify}
            />
          )}
        </div>
        <Footer />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </main>
    </>
  )
}
