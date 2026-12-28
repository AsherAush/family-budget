import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'

export default function BudgetAlerts({ budgets, onNavigate }) {
  const alerts = (budgets || []).filter(b => (b.percent || 0) >= 75)
    .sort((a, b) => b.percent - a.percent)
  if (!alerts.length) return null
  return (
    <section className="panel home-alerts reveal">
      <h3><Icon name="target" size={20} /> תקציבים שמתקרבים לגבול</h3>
      <ul>
        {alerts.map(b => (
          <li key={b.id}>
            <button className="home-alert" onClick={() => onNavigate('planning')}>
              <span><CategoryIcon category={b.category} /> {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}</span>
              <span className="budget-track grow">
                <i style={{ width: Math.min(b.percent, 100) + '%' }}
                   className={b.percent >= 100 ? 'over-fill' : 'warn-fill'} />
              </span>
              <strong className={b.percent >= 100 ? 'neg' : ''}>{Math.round(b.percent)}%</strong>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
