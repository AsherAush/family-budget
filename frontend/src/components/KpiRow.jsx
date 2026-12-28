import { fmt } from '../utils/format.js'

export default function KpiRow({ summary }) {
  if (!summary) return null
  return (
    <section className="kpis">
      <div className="kpi income"><span>💰 הכנסות</span><strong>{fmt(summary.income)}</strong></div>
      <div className="kpi expense"><span>🛒 הוצאות</span><strong>{fmt(summary.expense)}</strong></div>
      <div className="kpi saving"><span>📈 חיסכון והשקעות</span><strong>{fmt(summary.saving)}</strong></div>
      <div className={'kpi balance' + (summary.balance < 0 ? ' negative' : '')}>
        <span>⚖️ מאזן</span><strong>{fmt(summary.balance)}</strong>
      </div>
      <div className="kpi rate"><span>🎯 אחוז חיסכון</span><strong>{summary.saving_rate}%</strong>
        <div className="rate-bar"><i style={{ width: Math.min(Math.max(summary.saving_rate, 0), 100) + '%' }} /></div>
      </div>
    </section>
  )
}
