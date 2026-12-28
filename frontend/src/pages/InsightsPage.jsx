import BudgetsOverview from '../components/BudgetsOverview.jsx'
import InsightsPanel from '../components/InsightsPanel.jsx'
import { PageSkeleton } from './MonthlyPage.jsx'
import Icon from '../components/icons/Icon.jsx'

/** Insights page: smart insights + budgets overview. */
export default function InsightsPage({ insights, summary, budgets, loading, onNavigate }) {
  if (loading && !insights) return <PageSkeleton label="מחשב תובנות…" />
  return (
    <div className="page-stack">
      <InsightsPanel insights={insights} summary={summary} />
      {!insights && (
        <section className="panel reveal">
          <p className="empty-state"><Icon name="sparkles" /> עדיין אין מספיק נתונים לתובנות החודש.<br />
            הוסף כמה תנועות או העלה דף בנק, והתובנות יופיעו כאן.</p>
          <div className="center">
            <button className="primary" onClick={() => onNavigate('monthly')}><Icon name="calendar" size={16} /> לעמוד החודשי</button>
          </div>
        </section>
      )}
      {budgets?.length > 0 && (
        <section className="panel reveal">
          <BudgetsOverview budgets={budgets} />
          <div className="center" style={{ marginTop: 14 }}>
            <button className="ghost" onClick={() => onNavigate('planning')}><Icon name="repeat" size={16} /> לניהול תקציבים וקבועות</button>
          </div>
        </section>
      )}
    </div>
  )
}
