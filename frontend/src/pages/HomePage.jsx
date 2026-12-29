import { useRef, useState } from 'react'
import BalanceHero from './home/BalanceHero.jsx'
import BudgetAlerts from './home/BudgetAlerts.jsx'
import GoalChip from './home/GoalChip.jsx'
import Greeting from './home/Greeting.jsx'
import HomeDonut from './home/HomeDonut.jsx'
import InsightChips from './home/InsightChips.jsx'
import MiniKpis from './home/MiniKpis.jsx'
import QuickActions from './home/QuickActions.jsx'
import QuickAdd from './home/QuickAdd.jsx'
import RecentTransactions from './home/RecentTransactions.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import { Home, HomeGrid } from './HomePage.styles.js'

/**
 * Home answers, in order: where do we stand (hero balance + status),
 * what came in / went out / was saved (KPIs, each vs the previous
 * data month), are we within budgets and what needs attention
 * (BudgetAlerts, above every action/navigation block), then acting
 * (quick add for any type, bank upload, generate recurring), the
 * leading goal, insight chips, and finally where the money went +
 * recent transactions (tap to edit in place). Every block is either
 * information or an action — no duplicated KPI/navigation doors.
 * Conditional blocks (budgets, goal, insights) render their loading /
 * empty states in place so the layout does not jump as data arrives.
 * A failed month load is an error state, never a fake empty month;
 * partial failures show a compact retry strip above the content.
 */
export default function HomePage({
  summary, insights, budgets, goals, transactions, structure, month, loading,
  error, onRetry, extrasError, onRetryExtras, extrasLoading,
  goalsError, onRetryGoals, goalsLoading,
  onNavigate, onAddTransaction, onUpdateTransaction, onUpload,
  onGenerateRecurring, notify, onError,
}) {
  const [quickOpen, setQuickOpen] = useState(false)
  const quickRef = useRef(null)

  // Empty-state CTAs open the same quick-add form and bring it into view.
  const openQuick = () => {
    setQuickOpen(true)
    requestAnimationFrame(() =>
      quickRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }

  if (loading && !summary) return <PageSkeleton label="טוען את הבית…" />
  if (error && !summary) {
    return (
      <Home>
        <Greeting month={month} />
        <ErrorState title="לא הצלחנו לטעון את החודש" message={error} onRetry={onRetry} />
      </Home>
    )
  }

  const hasTransactions = (transactions || []).length > 0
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
      <BalanceHero
        summary={summary}
        insights={insights}
        month={month}
        hasTransactions={hasTransactions}
      />
      <MiniKpis summary={summary} insights={insights} />
      <BudgetAlerts budgets={budgets} loading={extrasLoading} onNavigate={onNavigate} />
      <QuickActions
        quickOpen={quickOpen}
        onToggleQuick={() => setQuickOpen(!quickOpen)}
        onUpload={onUpload}
        onGenerateRecurring={onGenerateRecurring}
        notify={notify}
        onError={onError}
      />
      {quickOpen && (
        <div ref={quickRef}>
          <QuickAdd
            structure={structure}
            month={month}
            onAdd={onAddTransaction}
            notify={notify}
            onError={onError}
            onClose={() => setQuickOpen(false)}
          />
        </div>
      )}
      <GoalChip goals={goals} loading={goalsLoading} onNavigate={onNavigate} />
      <InsightChips insights={insights} loading={extrasLoading} onNavigate={onNavigate} />
      <HomeGrid>
        <HomeDonut summary={summary} onNavigate={onNavigate} onQuickAdd={openQuick} />
        <RecentTransactions
          transactions={transactions}
          structure={structure}
          onNavigate={onNavigate}
          onQuickAdd={openQuick}
          onUpdate={onUpdateTransaction}
          notify={notify}
          onError={onError}
        />
      </HomeGrid>
    </Home>
  )
}
