import DonutChart from '../../components/DonutChart.jsx'
import Icon from '../../components/icons/Icon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import EmptyState from '../../components/ui/EmptyState.jsx'
import Panel from '../../components/ui/Panel.jsx'
import { DonutWrap } from './HomeDonut.styles.js'

/** Top 5 categories plus an 'אחר' bucket for the rest, so the
 *  legend percentages always sum to 100% of the month's expense. */
function topWithOther(summary) {
  const top = (summary.by_category || []).slice(0, 5).map(([cat, v]) => [cat, v])
  const shown = top.reduce((sum, [, v]) => sum + v, 0)
  const rest = summary.expense - shown
  if (rest > 0.005) {
    const other = top.find(([cat]) => cat === 'אחר')
    if (other) other[1] += rest
    else top.push(['אחר', rest])
  }
  return top
}

export default function HomeDonut({ summary, onNavigate, onQuickAdd }) {
  return (
    <Panel
      title="לאן הולך הכסף?"
      icon="donut"
      actions={(
        <Button $variant="ghost" onClick={() => onNavigate('monthly')}>
          לפירוט <Icon name="chevron-left" size={16} />
        </Button>
      )}
    >
      {summary?.expense > 0 ? (
        <DonutWrap>
          <DonutChart data={topWithOther(summary)} total={summary.expense} />
        </DonutWrap>
      ) : (
        <EmptyState
          compact
          icon="donut"
          title="עדיין אין הוצאות החודש"
          description="ברגע שתתווסף הוצאה, כאן תופיע ההתפלגות לפי קטגוריות."
          action={(
            <Button $variant="soft" onClick={onQuickAdd}>
              <Icon name="plus" size={16} /> הוספה מהירה
            </Button>
          )}
        />
      )}
    </Panel>
  )
}
