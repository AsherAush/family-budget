import BudgetsOverview from '../components/BudgetsOverview.jsx'
import InsightsPanel from '../components/InsightsPanel.jsx'
import Icon from '../components/icons/Icon.jsx'
import { Button } from '../components/ui/Button.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import { PageStack } from '../components/ui/layout.js'
import { EmptyState } from '../components/ui/text.js'
import { Panel, Center } from './InsightsPage.styles.js'

/** Insights page: smart insights + budgets overview. */
export default function InsightsPage({
  insights, summary, budgets, loading, summaryError, onRetrySummary,
  insightsError, budgetsError, onRetry, onNavigate,
}) {
  if (loading && !insights && !insightsError) return <PageSkeleton label="מחשב תובנות…" />
  return (
    <PageStack>
      {summaryError && !summary && (
        <ErrorState compact title="סיכום החודש לא נטען, חלק מהמספרים חסרים"
          message={summaryError} onRetry={onRetrySummary} />
      )}
      {insightsError && !insights ? (
        <ErrorState title="לא הצלחנו לטעון את התובנות" message={insightsError} onRetry={onRetry} />
      ) : (
        <>
          {insightsError && (
            <ErrorState compact title="הרענון נכשל, מוצגות התובנות האחרונות"
              message={insightsError} onRetry={onRetry} />
          )}
          <InsightsPanel insights={insights} summary={summary} />
          {!insights && (
            <Panel>
              <EmptyState as="p"><Icon name="sparkles" /> עדיין אין מספיק נתונים לתובנות החודש.<br />
                הוסף כמה תנועות או העלה דף בנק, והתובנות יופיעו כאן.</EmptyState>
              <Center>
                <Button $variant="primary" onClick={() => onNavigate('monthly')}><Icon name="calendar" size={16} /> לעמוד החודשי</Button>
              </Center>
            </Panel>
          )}
        </>
      )}
      {budgetsError && !budgets?.length ? (
        <ErrorState title="לא הצלחנו לטעון את התקציבים" message={budgetsError} onRetry={onRetry} />
      ) : budgets?.length > 0 && (
        <Panel>
          {budgetsError && (
            <ErrorState compact title="הרענון נכשל, מוצגים התקציבים האחרונים"
              message={budgetsError} onRetry={onRetry} />
          )}
          <BudgetsOverview budgets={budgets} />
          <Center $mt={14}>
            <Button $variant="ghost" onClick={() => onNavigate('planning')}><Icon name="repeat" size={16} /> לניהול תקציבים וקבועות</Button>
          </Center>
        </Panel>
      )}
    </PageStack>
  )
}
