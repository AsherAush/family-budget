import { useMemo, useState } from 'react'
import BudgetsOverview from '../components/BudgetsOverview.jsx'
import GoalsPanel from '../components/goals/GoalsPanel.jsx'
import RecurringPanel from '../components/RecurringPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import { CAT_ICONS, PALETTE } from '../domain/constants.js'
import { Button } from '../components/ui/Button.jsx'
import Select from '../components/ui/Select.jsx'
import { PageStack } from '../components/ui/layout.js'
import { Muted, EmptyState } from '../components/ui/text.js'
import { Panel, BudgetForm, CategoryWrap, LimitInput } from './PlanningPage.styles.js'

/** Planning page: recurring templates, savings goals, budgets. */
export default function PlanningPage({
  recurring, budgets, structure, month,
  onAddRecurring, onDeleteRecurring, onGenerateRecurring,
  onSetBudget, goals, onAddGoal, onUpdateGoal, onDeleteGoal, notify, onError,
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
    <PageStack>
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
      <GoalsPanel
        goals={goals}
        onAdd={onAddGoal}
        onUpdate={onUpdateGoal}
        onDelete={onDeleteGoal}
        notify={notify}
        onError={onError}
      />
      <Panel>
        <h2><Icon name="target" /> תקציבים חודשיים</h2>
        <Muted as="p">גבול חודשי לכל קטגוריה. הפס מתמלא ככל שמוציאים, ומתריע כשמתקרבים לגבול.</Muted>
        {budgets?.length
          ? <BudgetsOverview budgets={budgets} />
          : <EmptyState as="p"><Icon name="sprout" /> עדיין לא הוגדרו תקציבים. קבע את הראשון כאן למטה.</EmptyState>}
        <BudgetForm onSubmit={submitBudget}>
          <CategoryWrap>
            <Select
              value={category}
              onChange={value => setForm({ ...form, category: value })}
              options={expenseCats.map((c, i) => ({
                value: c, label: c, icon: CAT_ICONS[c], color: PALETTE[i % PALETTE.length],
              }))}
              ariaLabel="קטגוריה"
            />
          </CategoryWrap>
          <LimitInput type="number" min="1" placeholder="גבול חודשי ₪" value={form.monthly_limit} required
                 onChange={e => setForm({ ...form, monthly_limit: e.target.value })} />
          <Button $variant="primary" disabled={busy}><Icon name="target" size={16} /> קבע תקציב</Button>
        </BudgetForm>
      </Panel>
    </PageStack>
  )
}
