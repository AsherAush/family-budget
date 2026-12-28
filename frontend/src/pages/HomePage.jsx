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
import { PageSkeleton } from './MonthlyPage.jsx'
import { Home, HomeGrid } from './HomePage.styles.js'

/**
 * Home dashboard: greeting, balance hero, mini KPIs, donut, insight
 * chips, budget alerts, quick actions, recent transactions.
 * Everything is a doorway to its full page.
 */
export default function HomePage({
  summary, insights, budgets, goals, transactions, structure, month, loading,
  onNavigate, onAddTransaction, onUpload, onGenerateRecurring, notify, onError,
}) {
  const [quickOpen, setQuickOpen] = useState(false)

  if (loading && !summary) return <PageSkeleton label="טוען את הבית…" />

  return (
    <Home>
      <Greeting month={month} />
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
        <QuickExpense structure={structure} onAdd={onAddTransaction} notify={notify}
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
