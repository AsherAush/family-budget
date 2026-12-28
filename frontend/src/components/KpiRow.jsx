import { useCountUp } from '../hooks/useCountUp.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import { Kpi, Kpis } from './KpiRow.styles.js'

const Animated = ({ value }) => <>{fmt(useCountUp(value || 0))}</>

export default function KpiRow({ summary }) {
  if (!summary) return null
  return (
    <Kpis>
      <Kpi $padding="20px" $tone="income"><span><Icon name="wallet" size={16} /> הכנסות</span><strong><Animated value={summary.income} /></strong></Kpi>
      <Kpi $padding="20px" $tone="expense"><span><Icon name="shopping-cart" size={16} /> הוצאות</span><strong><Animated value={summary.expense} /></strong></Kpi>
      <Kpi $padding="20px" $tone="saving"><span><Icon name="trending-up" size={16} /> חיסכון והשקעות</span><strong><Animated value={summary.saving} /></strong></Kpi>
      <Kpi $padding="20px" $tone={summary.balance < 0 ? 'negative' : 'balance'}>
        <span><Icon name="scale" size={16} /> מאזן</span><strong><Animated value={summary.balance} /></strong>
      </Kpi>
      <Kpi $padding="20px" $tone="rate"><span><Icon name="target" size={16} /> אחוז חיסכון</span><strong>{summary.saving_rate}%</strong>
        <ProgressBar percent={summary.saving_rate} />
      </Kpi>
    </Kpis>
  )
}
