import { useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import BudgetsOverview from '../components/BudgetsOverview.jsx'
import GoalsPanel from '../components/goals/GoalsPanel.jsx'
import RecurringPanel from '../components/RecurringPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import { CAT_ICONS } from '../domain/constants.js'
import { Button } from '../components/ui/Button.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import Select from '../components/ui/Select.jsx'
import { PageStack } from '../components/ui/layout.js'
import { Muted, EmptyState } from '../components/ui/text.js'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Panel, BudgetForm, CategoryWrap, LimitInput } from './PlanningPage.styles.js'

/** Planning page: recurring templates, savings goals, budgets. */
export default function PlanningPage({
  recurring, budgets, structure, month,
  loading, recurringError, budgetsError, onRetryExtras,
  onAddRecurring, onDeleteRecurring, onGenerateRecurring,
  onSetBudget, goals, goalsLoading, goalsError, onRetryGoals,
  onAddGoal, onUpdateGoal, onDeleteGoal, notify, onError,
}) {
  const theme = useTheme()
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

  // First visit: skeleton instead of flashing three empty states.
  // Later month changes keep recurring/goals and only budgets reload.
  const firstLoad = (loading || goalsLoading) &&
    !recurring.length && !budgets?.length && !goals?.length &&
    !recurringError && !budgetsError && !goalsError
  if (firstLoad) return <PageSkeleton label="טוען את התכנון…" />

  return (
    <PageStack>
      <RecurringPanel
        recurring={recurring}
        loading={loading}
        error={recurringError}
        onRetry={onRetryExtras}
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
        loading={goalsLoading}
        error={goalsError}
        onRetry={onRetryGoals}
        onAdd={onAddGoal}
        onUpdate={onUpdateGoal}
        onDelete={onDeleteGoal}
        notify={notify}
        onError={onError}
      />
      <Panel>
        <h2><Icon name="target" /> תקציבים חודשיים</h2>
        <Muted as="p">גבול חודשי לכל קטגוריה. הפס מתמלא ככל שמוציאים, ומתריע כשמתקרבים לגבול.</Muted>
        {budgetsError && !budgets?.length
          ? <ErrorState title="לא הצלחנו לטעון את התקציבים" message={budgetsError} onRetry={onRetryExtras} />
          : loading && !budgets?.length
            ? <EmptyState as="p" role="status" aria-busy="true">טוען תקציבים…</EmptyState>
            : budgets?.length
              ? <>
                  {budgetsError && (
                    <ErrorState compact title="הרענון נכשל, מוצגים התקציבים האחרונים"
                      message={budgetsError} onRetry={onRetryExtras} />
                  )}
                  <BudgetsOverview budgets={budgets} />
                </>
              : <EmptyState as="p"><Icon name="sprout" /> עדיין לא הוגדרו תקציבים. קבע את הראשון כאן למטה.</EmptyState>}
        <BudgetForm onSubmit={submitBudget}>
          <CategoryWrap>
            <Select disabled={busy}
              value={category}
              onChange={value => setForm({ ...form, category: value })}
              options={expenseCats.map(c => ({
                value: c, label: c, icon: CAT_ICONS[c], color: getCategoryColor(theme, c),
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
