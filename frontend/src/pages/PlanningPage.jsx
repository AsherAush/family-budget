import { useMemo, useState } from 'react'
import BudgetsOverview from '../components/BudgetsOverview.jsx'
import RecurringPanel from '../components/RecurringPanel.jsx'
import Icon from '../components/icons/Icon.jsx'

/** Planning page: recurring templates + budgets management. */
export default function PlanningPage({
  recurring, budgets, structure, month,
  onAddRecurring, onDeleteRecurring, onGenerateRecurring,
  onSetBudget, notify, onError,
}) {
  const expenseCats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', monthly_limit: '' })
  const [busy, setBusy] = useState(false)
  const category = form.category || expenseCats[0] || ''

  const submitBudget = async e => {
    e.preventDefault()
    if (!category || !form.monthly_limit) return
    setBusy(true)
    try {
      await onSetBudget({ category, subcategory: '', monthly_limit: Number(form.monthly_limit) })
      notify('התקציב עודכן: ' + category)
      setForm({ ...form, monthly_limit: '' })
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="page-stack">
      <RecurringPanel
        recurring={recurring}
        structure={structure}
        month={month}
        onAdd={onAddRecurring}
        onDelete={onDeleteRecurring}
        onGenerate={onGenerateRecurring}
        notify={notify}
        onError={onError}
      />
      <section className="panel reveal">
        <h2><Icon name="target" /> תקציבים חודשיים</h2>
        <p className="muted">גבול חודשי לכל קטגוריה. הפס מתמלא ככל שמוציאים, ומתריע כשמתקרבים לגבול.</p>
        {budgets?.length
          ? <BudgetsOverview budgets={budgets} />
          : <p className="empty-state"><Icon name="sprout" /> עדיין לא הוגדרו תקציבים. קבע את הראשון כאן למטה.</p>}
        <form className="recurring-form" onSubmit={submitBudget}>
          <select value={category} onChange={e => setForm({ ...form, category: e.target.value })}>
            {expenseCats.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input type="number" min="1" placeholder="גבול חודשי ₪" value={form.monthly_limit} required
                 onChange={e => setForm({ ...form, monthly_limit: e.target.value })} />
          <button className="primary" disabled={busy}><Icon name="target" size={16} /> קבע תקציב</button>
        </form>
      </section>
    </div>
  )
}
