import { useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import BudgetsOverview from '../components/BudgetsOverview.jsx'
import Icon from '../components/icons/Icon.jsx'
import { CAT_ICONS } from '../domain/constants.js'
import { Button } from '../components/ui/Button.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import Select from '../components/ui/Select.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'
import { Muted, EmptyState } from '../components/ui/text.js'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { monthLabel } from '../utils/format.js'
import { Panel, BudgetForm, CategoryWrap, LimitInput } from './BudgetsPage.styles.js'

/** Monthly budgets page. The limit is a fixed monthly cap; the
    "used" bars are computed against the viewed month. */
export default function BudgetsPage({
  budgets, structure, month, loading, error, onRetry, onSetBudget,
  notify, onError,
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

  if (loading && !budgets?.length && !error) {
    return <PageSkeleton label="טוען את התקציבים…" />
  }

  return (
    <PageStack>
      <PageContext>
        הגבול הוא תקרה חודשית קבועה · הניצול מחושב לפי {monthLabel(month)}
      </PageContext>
      <Panel>
        <h2><Icon name="target" /> תקציבים חודשיים</h2>
        <Muted as="p">גבול חודשי לכל קטגוריה. הפס מתמלא ככל שמוציאים, ומתריע כשמתקרבים לגבול.</Muted>
        {error && !budgets?.length
          ? <ErrorState title="לא הצלחנו לטעון את התקציבים" message={error} onRetry={onRetry} />
          : budgets?.length
            ? <>
                {error && (
                  <ErrorState compact title="הרענון נכשל, מוצגים התקציבים האחרונים"
                    message={error} onRetry={onRetry} />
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
