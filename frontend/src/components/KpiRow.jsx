import { useCountUp } from '../hooks/useCountUp.js'
import { fmt } from '../utils/format.js'
import KpiCard from './ui/KpiCard.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import { Kpis } from './KpiRow.styles.js'

const Animated = ({ value }) => <>{fmt(useCountUp(value || 0))}</>

/**
 * Monthly summaries on the shared KpiCard: income / expense / saving /
 * balance (income - expense - saving) + saving rate. Two columns on
 * phones (rate spans the last row) instead of one tall column.
 */
export default function KpiRow({ summary }) {
  if (!summary) return null
  return (
    <Kpis aria-label="סיכום החודש">
      <KpiCard label="הכנסות" icon="wallet" tone="income"
               value={<Animated value={summary.income} />} />
      <KpiCard label="הוצאות" icon="shopping-cart" tone="expense"
               value={<Animated value={summary.expense} />} />
      <KpiCard label="חיסכון והשקעות" icon="trending-up" tone="saving"
               value={<Animated value={summary.saving} />} />
      <KpiCard label="מאזן" icon="scale"
               tone={summary.balance < 0 ? 'negative' : undefined}
               hint="הכנסות − הוצאות − חיסכון"
               value={<Animated value={summary.balance} />} />
      <KpiCard label="אחוז חיסכון" icon="target" tone="rate"
               value={`${summary.saving_rate}%`}>
        <ProgressBar percent={summary.saving_rate} tone="warning"
                     label="אחוז חיסכון" />
      </KpiCard>
    </Kpis>
  )
}
