import { fmt } from '../utils/format.js'
import AnnualCategoryTable from './annual/AnnualCategoryTable.jsx'
import AnnualChart from './annual/AnnualChart.jsx'
import AnnualTable from './annual/AnnualTable.jsx'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import EmptyState from './ui/EmptyState.jsx'
import ErrorState from './ui/ErrorState.jsx'
import KpiCard from './ui/KpiCard.jsx'
import PageSkeleton from './ui/PageSkeleton.jsx'
import Panel from './ui/Panel.jsx'
import { Kpis } from './AnnualView.styles.js'

function AnnualKpis({ annual }) {
  const net = annual.total_income - annual.total_expense - annual.total_saving
  return (
    <Kpis>
      <KpiCard label="הכנסות השנה" icon="wallet" tone="income"
        value={fmt(annual.total_income)} />
      <KpiCard label="הוצאות השנה" icon="shopping-cart" tone="expense"
        value={fmt(annual.total_expense)} />
      <KpiCard label="השקעות וחסכונות" icon="trending-up" tone="saving"
        value={fmt(annual.total_saving)} />
      <KpiCard label="נטו שנתי אחרי חיסכון" icon="scale"
        tone={net < 0 ? 'negative' : 'accent'}
        value={fmt(net)}
        hint="הכנסות − הוצאות − חיסכון" />
    </Kpis>
  )
}

/**
 * Annual summary: KPIs, month chart (click a month to open it),
 * twelve-month table and category breakdown. A zero year is an
 * empty state, not a full grid of ₪0.
 */
export default function AnnualView({ year, annual, loading, error, onRetry, onNavigate }) {
  const openMonth = monthNumber => {
    const month = `${year}-${String(monthNumber).padStart(2, '0')}`
    onNavigate('monthly', { month })
  }
  if (error && !annual) {
    return <ErrorState title="לא הצלחנו לטעון את הסיכום השנתי"
      message={error} onRetry={onRetry} />
  }
  if (!annual) return <PageSkeleton label="טוען את הסיכום השנתי…" />
  const zeroYear = !annual.total_income && !annual.total_expense && !annual.total_saving
  return (
    <>
      {error && (
        <ErrorState compact title="הרענון נכשל, מוצגים נתוני השנה האחרונים"
          message={error} onRetry={onRetry} />
      )}
      {zeroYear ? (
        <Panel>
          <EmptyState
            icon="chart"
            title={`אין עדיין נתונים בשנת ${year}`}
            description="ברגע שיהיו תנועות בשנה הזו, כאן יופיעו סיכום שנתי, גרף חודשים ופירוט קטגוריות. אפשר גם לעבור שנה בבורר התקופה למעלה."
            action={(
              <Button type="button" $variant="primary" onClick={() => onNavigate('monthly')}>
                <Icon name="calendar" size={16} /> לעמוד החודשי
              </Button>
            )}
          />
        </Panel>
      ) : (
        <>
          <AnnualKpis annual={annual} />
          <AnnualChart year={year} months={annual.months} onOpenMonth={openMonth} />
          <AnnualTable year={year} annual={annual} onOpenMonth={openMonth} />
          <AnnualCategoryTable year={year} byCategory={annual.by_category}
            totalExpense={annual.total_expense} />
        </>
      )}
    </>
  )
}
