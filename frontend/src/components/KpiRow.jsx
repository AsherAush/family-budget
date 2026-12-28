import { useCountUp } from '../hooks/useCountUp.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'

const Animated = ({ value }) => <>{fmt(useCountUp(value || 0))}</>

export default function KpiRow({ summary }) {
  if (!summary) return null
  return (
    <section className="kpis">
      <div className="kpi income"><span><Icon name="wallet" size={16} /> הכנסות</span><strong><Animated value={summary.income} /></strong></div>
      <div className="kpi expense"><span><Icon name="shopping-cart" size={16} /> הוצאות</span><strong><Animated value={summary.expense} /></strong></div>
      <div className="kpi saving"><span><Icon name="trending-up" size={16} /> חיסכון והשקעות</span><strong><Animated value={summary.saving} /></strong></div>
      <div className={'kpi balance' + (summary.balance < 0 ? ' negative' : '')}>
        <span><Icon name="scale" size={16} /> מאזן</span><strong><Animated value={summary.balance} /></strong>
      </div>
      <div className="kpi rate"><span><Icon name="target" size={16} /> אחוז חיסכון</span><strong>{summary.saving_rate}%</strong>
        <div className="rate-bar"><i style={{ width: Math.min(Math.max(summary.saving_rate, 0), 100) + '%' }} /></div>
      </div>
    </section>
  )
}
