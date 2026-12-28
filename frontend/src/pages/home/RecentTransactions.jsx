import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'
import { CAT_ICONS, TYPE_META } from '../../domain/constants.js'
import { fmt } from '../../utils/format.js'

export default function RecentTransactions({ transactions, onNavigate }) {
  const recent = [...(transactions || [])]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5)
  return (
    <section className="panel reveal home-recent">
      <div className="panel-head">
        <h2><Icon name="receipt" size={20} /> תנועות אחרונות</h2>
        <button className="ghost" onClick={() => onNavigate('monthly')}>לכולן <Icon name="chevron-left" size={16} /></button>
      </div>
      {recent.length ? (
        <ul className="recent-list">
          {recent.map(t => (
            <li key={t.id}>
              <button className="recent-item" onClick={() => onNavigate('monthly')}>
                <span className="recent-icon">
                  {CAT_ICONS[t.category]
                    ? <CategoryIcon category={t.category} />
                    : <Icon name={TYPE_META[t.type]?.icon} size={20} />}
                </span>
                <span className="recent-name">
                  {t.note || t.subcategory || t.category}
                  <small className="muted">{t.category} · {t.date}</small>
                </span>
                <strong className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</strong>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state"><Icon name="sprout" size={20} /> אין עדיין תנועות החודש.<br />העלה דף בנק או הוסף הוצאה מהירה.</p>
      )}
    </section>
  )
}
