import { useCallback, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import AnnualView from './components/AnnualView.jsx'
import BalanceView from './components/BalanceView.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import MonthlyView from './components/MonthlyView.jsx'
import Toasts from './components/Toasts.jsx'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useMonthData } from './hooks/useMonthData.js'
import { useMonthlyExtras } from './hooks/useMonthlyExtras.js'
import { useToasts } from './hooks/useToasts.js'
import { useTheme } from './hooks/useTheme.js'
import { thisMonth } from './utils/format.js'

/**
 * Composition root: wires services -> hooks -> views.
 * No fetching, markup details, or formatting logic lives here.
 */
export default function App() {
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('monthly')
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
  const { year, setYear, annual, reload: reloadAnnual } = useAnnual(services, token, tab === 'annual', onError)
  const balanceData = useBalance(services, token, tab === 'balance', onError)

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
        tab={tab}
        onTabChange={setTab}
        month={month}
        onMonthChange={setMonth}
        onLogout={logout}
        theme={theme}
        onThemeChange={setTheme}
      />
      <main>
        {err && <p className="err banner">{err}</p>}
        {tab === 'monthly' && (
          <MonthlyView
            summary={monthData.summary}
            structure={monthData.structure}
            subTotals={monthData.subTotals}
            catTotals={monthData.catTotals}
            transactions={monthData.txs}
            month={month}
            loading={monthData.loading}
            insights={extras.insights}
            budgets={extras.budgets}
            recurring={extras.recurring}
            onAddTransaction={withExtrasReload(monthData.addTransaction)}
            onDeleteTransaction={withExtrasReload(monthData.deleteTransaction)}
            onUpdateTransaction={withExtrasReload(monthData.updateTransaction)}
            onSetBudget={extras.setBudget}
            onDeleteBudget={extras.deleteBudget}
            onAddRecurring={extras.addRecurring}
            onDeleteRecurring={extras.deleteRecurring}
            onGenerateRecurring={handleGenerateRecurring}
            onExport={() => services.exportService.downloadCsv()}
            notify={notify}
            onUpload={handleUpload}
            onError={onError}
            onDeleteImported={handleDeleteImported}
            onDeleteAll={handleDeleteAll}
          />
        )}
        {tab === 'annual' && (
          <AnnualView year={year} onYearChange={setYear} annual={annual} />
        )}
        {tab === 'balance' && (
          <BalanceView
            balance={balanceData.balance}
            onAdd={balanceData.addItem}
            onDelete={balanceData.deleteItem}
            onError={onError}
          />
        )}
        <Footer />
        <Toasts toasts={toasts} onDismiss={dismiss} />
      </main>
    </>
  )
}
