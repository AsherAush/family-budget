import InsightsPanel from '../components/InsightsPanel.jsx'
import { isZeroMonth } from '../components/insights/insightStory.js'
import Icon from '../components/icons/Icon.jsx'
import { Button } from '../components/ui/Button.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import ErrorState from '../components/ui/ErrorState.jsx'
import PageSkeleton from '../components/ui/PageSkeleton.jsx'
import Panel from '../components/ui/Panel.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'
import { monthLabel } from '../utils/format.js'

/**
 * Insights page: lead story + supporting cards for the viewed
 * month. A zero month is an empty state, not a grid of ₪0; budgets
 * are managed on the budgets page (no duplicate overview here).
 */
export default function InsightsPage({
  insights, summary, month, loading, summaryError, onRetrySummary,
  insightsError, onRetry, onNavigate,
}) {
  if (loading && !insights && !insightsError) {
    return <PageSkeleton label="מחשב תובנות…" />
  }
  const zeroMonth = insights && isZeroMonth(insights, summary)
  return (
    <PageStack data-tour="page-insights">
      <PageContext>
        תובנות ל{monthLabel(month)} · ההשוואה היא מול החודש הקודם שיש בו נתונים
      </PageContext>
      {summaryError && !summary && (
        <ErrorState compact title="סיכום החודש לא נטען, חלק מהמספרים חסרים"
          message={summaryError} onRetry={onRetrySummary} />
      )}
      {insightsError && !insights ? (
        <ErrorState title="לא הצלחנו לטעון את התובנות"
          message={insightsError} onRetry={onRetry} />
      ) : zeroMonth ? (
        <Panel>
          <EmptyState
            icon="sparkles"
            title={`אין עדיין נתונים ב${monthLabel(month)}`}
            description="ברגע שיהיו תנועות בחודש הזה, כאן יופיעו סיפור החודש, השוואה לחודש הקודם, תחזית ומגמות."
            action={(
              <Button type="button" $variant="primary" onClick={() => onNavigate('monthly')}>
                <Icon name="calendar" size={16} /> להוספת תנועות בחודשי
              </Button>
            )}
          />
        </Panel>
      ) : insights ? (
        <>
          {insightsError && (
            <ErrorState compact title="הרענון נכשל, מוצגות התובנות האחרונות"
              message={insightsError} onRetry={onRetry} />
          )}
          <InsightsPanel insights={insights} summary={summary}
            month={month} onNavigate={onNavigate} />
        </>
      ) : (
        <Panel>
          <EmptyState
            icon="sparkles"
            title="עדיין אין מספיק נתונים לתובנות"
            description="הוסף כמה תנועות או העלה דף בנק בעמוד החודשי, והתובנות יופיעו כאן."
            action={(
              <Button type="button" $variant="primary" onClick={() => onNavigate('monthly')}>
                <Icon name="calendar" size={16} /> לעמוד החודשי
              </Button>
            )}
          />
        </Panel>
      )}
    </PageStack>
  )
}
