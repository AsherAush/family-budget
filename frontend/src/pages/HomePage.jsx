import { useState } from 'react'
import BalanceHero from './home/BalanceHero.jsx'
import BudgetAlerts from './home/BudgetAlerts.jsx'
import GoalChip from './home/GoalChip.jsx'
import Greeting from './home/Greeting.jsx'
import HomeDonut from './home/HomeDonut.jsx'
import InsightChips from './home/InsightChips.jsx'
import MiniKpis from './home/MiniKpis.jsx'
import QuickActions from './home/QuickActions.jsx'
import QuickExpense from './home/QuickExpense.jsx'
import RecentTransactions from './home/RecentTransactions.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import { Home, HomeGrid } from './HomePage.styles.js'

/**
 * Home dashboard: greeting, balance hero, mini KPIs, donut, insight
 * chips, budget alerts, quick actions, recent transactions.
 * Everything is a doorway to its full page. A failed month load is an
 * error state (not an empty month); partial failures (insights,
 * budgets, goals) show a compact retry strip above the content.
 */
export default function HomePage({
  summary, insights, budgets, goals, transactions, structure, month, loading,
  error, onRetry, extrasError, onRetryExtras, goalsError, onRetryGoals,
  onNavigate, onAddTransaction, onUpload, onGenerateRecurring, notify, onError,
}) {
  const [quickOpen, setQuickOpen] = useState(false)

  if (loading && !summary) return <PageSkeleton label="טוען את הבית…" />
  if (error && !summary) {
    return (
      <Home>
        <Greeting month={month} />
        <ErrorState title="לא הצלחנו לטעון את החודש" message={error} onRetry={onRetry} />
      </Home>
    )
  }

  return (
    <Home>
      <Greeting month={month} />
      {error && (
        <ErrorState compact title="הרענון נכשל, מוצגים הנתונים האחרונים של החודש"
          message={error} onRetry={onRetry} />
      )}
      {extrasError && (
        <ErrorState compact title="חלק מהנתונים לא נטענו (תובנות / תקציבים)"
          message={extrasError} onRetry={onRetryExtras} />
      )}
      {goalsError && (
        <ErrorState compact title="יעדי החיסכון לא נטענו"
          message={goalsError} onRetry={onRetryGoals} />
      )}
      <BalanceHero summary={summary} onNavigate={onNavigate} />
      <MiniKpis summary={summary} onNavigate={onNavigate} />
      <QuickActions
        onToggleQuick={() => setQuickOpen(!quickOpen)}
        onUpload={onUpload}
        onGenerateRecurring={onGenerateRecurring}
        onNavigate={onNavigate}
        notify={notify}
        onError={onError}
      />
      {quickOpen && (
        <QuickExpense structure={structure} month={month} onAdd={onAddTransaction} notify={notify}
                      onError={onError} onClose={() => setQuickOpen(false)} />
      )}
      <GoalChip goals={goals} onNavigate={onNavigate} />
      <InsightChips insights={insights} summary={summary} onNavigate={onNavigate} />
      <BudgetAlerts budgets={budgets} onNavigate={onNavigate} />
      <HomeGrid>
        <HomeDonut summary={summary} onNavigate={onNavigate} />
        <RecentTransactions transactions={transactions} onNavigate={onNavigate} />
      </HomeGrid>
    </Home>
  )
}
