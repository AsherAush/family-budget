import Icon from '../../components/icons/Icon.jsx'
import AnimatedNumber from './AnimatedNumber.jsx'
import { Minis, Mini, MiniLabel, MiniValue } from './MiniKpis.styles.js'

const MINIS = [
  ['income', 'wallet', 'הכנסות'],
  ['expense', 'shopping-cart', 'הוצאות'],
  ['saving', 'trending-up', 'חיסכון'],
]

export default function MiniKpis({ summary, onNavigate }) {
  return (
    <Minis>
      {MINIS.map(([key, icon, label]) => (
        <Mini key={key} onClick={() => onNavigate('monthly')}>
          <MiniLabel><Icon name={icon} size={16} /> {label}</MiniLabel>
          <MiniValue $tone={key}><AnimatedNumber value={summary?.[key]} /></MiniValue>
        </Mini>
      ))}
    </Minis>
  )
}
