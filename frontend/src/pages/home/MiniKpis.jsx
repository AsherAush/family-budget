import Icon from '../../components/icons/Icon.jsx'
import AnimatedNumber from './AnimatedNumber.jsx'

const MINIS = [
  ['income', 'home-mini income reveal', 'wallet', 'הכנסות'],
  ['expense', 'home-mini expense reveal', 'shopping-cart', 'הוצאות'],
  ['saving', 'home-mini saving reveal', 'trending-up', 'חיסכון'],
]

export default function MiniKpis({ summary, onNavigate }) {
  return (
    <div className="home-minis">
      {MINIS.map(([key, className, icon, label]) => (
        <button key={key} className={className} onClick={() => onNavigate('monthly')}>
          <span><Icon name={icon} size={16} /> {label}</span>
          <strong><AnimatedNumber value={summary?.[key]} /></strong>
        </button>
      ))}
    </div>
  )
}
