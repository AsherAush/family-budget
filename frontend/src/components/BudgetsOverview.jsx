import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'

/** All category budgets at a glance, worst first. */
export default function BudgetsOverview({ budgets }) {
  if (!budgets?.length) return null
  const sorted = [...budgets].sort((a, b) => (b.percent || 0) - (a.percent || 0))
  return (
    <div className="budgets-overview">
      <h3><Icon name="target" /> תקציבים החודש</h3>
      <ul>
        {sorted.map(b => {
          const level = b.percent >= 100 ? 'over' : b.percent >= 75 ? 'warn' : 'ok'
          return (
            <li key={b.id} className={'budget-row ' + level}>
              <span className="budget-row-name"><CategoryIcon category={b.category} size={16} /> {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}</span>
              <span className="budget-track grow"><i style={{ width: Math.min(b.percent || 0, 100) + '%' }} /></span>
              <span className="muted">{fmt(b.spent)} / {fmt(b.monthly_limit)}</span>
              <strong>{Math.round(b.percent || 0)}%</strong>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
