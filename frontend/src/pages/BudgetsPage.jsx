import BudgetForm from '../components/budgets/BudgetForm.jsx'
import BudgetRow from '../components/budgets/BudgetRow.jsx'
import Icon from '../components/icons/Icon.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import Panel from '../components/ui/Panel.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'
import { Muted } from '../components/ui/text.js'
import { monthLabel } from '../utils/format.js'
import { AlertsSummary, BudgetList, FormBox } from './BudgetsPage.styles.js'

/**
 * Monthly budgets page. The limit is a fixed monthly cap per
 * category; usage/alerts are computed against the viewed month.
 * Rows are editable in place; delete is immediate with an undo toast.
 */
export default function BudgetsPage({
  budgets, structure, month, loading, error, onRetry,
  onSetBudget, onDeleteBudget, onRestoreBudget, notify, onError,
}) {
  if (loading && !budgets?.length && !error) {
    return <PageSkeleton label="טוען את התקציבים…" />
  }
  const monthName = monthLabel(month)
  const sorted = [...(budgets || [])].sort((a, b) => (b.percent || 0) - (a.percent || 0))
  const over = sorted.filter(b => (b.percent || 0) >= 100)
  const near = sorted.filter(b => (b.percent || 0) >= 75 && (b.percent || 0) < 100)
  return (
    <PageStack data-tour="page-budgets">
      <PageContext>
        הגבול הוא תקרה חודשית קבועה לכל קטגוריה · הניצול וההתראות מחושבים לפי {monthName}
      </PageContext>
      <Panel title="תקציבים חודשיים" icon="target">
        <Muted as="p">
          גבול חודשי לכל קטגוריית הוצאות. הפס מתמלא ככל שמוציאים ב{monthName},
          ומתריע כשמתקרבים לגבול או חורגים ממנו.
        </Muted>
        {(over.length > 0 || near.length > 0) && (
          <AlertsSummary role="status">
            <Icon name="alert" size={16} />
            {over.length > 0 && <span>{over.length} תקציבים בחריגה ב{monthName}</span>}
            {over.length > 0 && near.length > 0 && <span>·</span>}
            {near.length > 0 && <span>{near.length} תקציבים מתקרבים לגבול</span>}
          </AlertsSummary>
        )}
        <FormBox>
          <BudgetForm budgets={budgets} structure={structure}
            onSetBudget={onSetBudget} notify={notify} onError={onError} />
        </FormBox>
        {error && !budgets?.length ? (
          <ErrorState title="לא הצלחנו לטעון את התקציבים"
            message={error} onRetry={onRetry} />
        ) : sorted.length ? (
          <>
            {error && (
              <ErrorState compact title="הרענון נכשל, מוצגים התקציבים האחרונים"
                message={error} onRetry={onRetry} />
            )}
            <BudgetList>
              {sorted.map(budget => (
                <BudgetRow key={budget.id} budget={budget} monthName={monthName}
                  onSetBudget={onSetBudget} onDeleteBudget={onDeleteBudget}
                  onRestore={onRestoreBudget}
                  notify={notify} onError={onError} />
              ))}
            </BudgetList>
          </>
        ) : (
          <EmptyState
            icon="target"
            title="עדיין לא הוגדרו תקציבים"
            description="קבע גבול חודשי לקטגוריה אחת — למשל סופר ומזון — ותראה כאן כמה נוצל וכמה נשאר."
          />
        )}
      </Panel>
    </PageStack>
  )
}
