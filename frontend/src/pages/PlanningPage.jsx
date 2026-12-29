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
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Panel, BudgetForm, CategoryWrap, LimitInput } from './PlanningPage.styles.js'

/** Planning page: recurring templates, savings goals, budgets. */
export default function PlanningPage({
  recurring, budgets, structure, month,
  onAddRecurring, onDeleteRecurring, onGenerateRecurring,
  onSetBudget, goals, onAddGoal, onUpdateGoal, onDeleteGoal, notify, onError,
}) {
  const expenseCats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', monthly_limit: '' })
  const { busy, run, isBusy } = useAsyncAction()
  const category = form.category || expenseCats[0] || ''

  const submitBudget = async e => {
    e.preventDefault()
    if (!category || !form.monthly_limit || isBusy()) return
    const snapshot = form
    setForm({ ...form, monthly_limit: '' })
    try {
      await run(async () => {
        await onSetBudget({ category, subcategory: '', monthly_limit: Number(snapshot.monthly_limit) })
        notify('התקציב עודכן: ' + category)
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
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
            <Select disabled={busy}
              value={category}
              onChange={value => setForm({ ...form, category: value })}
              options={expenseCats.map((c, i) => ({
                value: c, label: c, icon: CAT_ICONS[c], color: PALETTE[i % PALETTE.length],
              }))}
              ariaLabel="קטגוריה"
            />
          </CategoryWrap>
          <LimitInput type="number" min="1" placeholder="גבול חודשי ₪" value={form.monthly_limit} required disabled={busy}
                 onChange={e => setForm({ ...form, monthly_limit: e.target.value })} />
          <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : <><Icon name="target" size={16} /> קבע תקציב</>}</Button>
        </BudgetForm>
      </Panel>
    </PageStack>
  )
}
