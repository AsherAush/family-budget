import { useCallback, useMemo, useState } from 'react'
import { createApiClient } from './api/client.js'
import { createServices } from './api/services.js'
import AnnualView from './components/AnnualView.jsx'
import BalanceView from './components/BalanceView.jsx'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import LoginScreen from './components/LoginScreen.jsx'
import MonthlyView from './components/MonthlyView.jsx'
import { useAnnual } from './hooks/useAnnual.js'
import { useAuth } from './hooks/useAuth.js'
import { useBalance } from './hooks/useBalance.js'
import { useMonthData } from './hooks/useMonthData.js'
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

  const { token, authenticate, logout, clearSession } = useAuth({ onError })
  const services = useMemo(
    () => createServices(createApiClient({ token, onUnauthorized: clearSession })),
    [token, clearSession],
  )

  const monthData = useMonthData(services, token, month, onError)
  const { year, setYear, annual } = useAnnual(services, token, tab === 'annual', onError)
  const balanceData = useBalance(services, token, tab === 'balance', onError)

  const handleUpload = useCallback(async (kind, file) => {
    const result = kind === 'bank'
      ? await services.importService.bankStatement(file)
      : await services.importService.invoice(file)
    await monthData.reload()
    return result
  }, [services, monthData])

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
            onAddTransaction={monthData.addTransaction}
            onDeleteTransaction={monthData.deleteTransaction}
            onUpload={handleUpload}
            onError={onError}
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
      </main>
    </>
  )
}
