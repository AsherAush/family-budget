import KpiCard from '../../components/ui/KpiCard.jsx'
import AnimatedNumber from './AnimatedNumber.jsx'
import { deltaHint, previousTotals } from './previousPeriod.js'
import { Minis } from './MiniKpis.styles.js'

const MINIS = [
  ['income', 'wallet', 'הכנסות החודש', true],
  ['expense', 'shopping-cart', 'הוצאות החודש', false],
  ['saving', 'trending-up', 'חיסכון החודש', true],
]

/**
 * Earned / spent / saved this month, each with its change vs the
 * previous data month. Information cards (shared KpiCard), not doors:
 * acting happens in the quick actions and the monthly page nav.
 */
export default function MiniKpis({ summary, insights }) {
  const prev = previousTotals(insights)
  return (
    <Minis data-tour="home-kpis" aria-label="הכנסות, הוצאות וחיסכון החודש">
      {MINIS.map(([key, icon, label, goodWhenUp]) => {
        const delta = prev && deltaHint(summary?.[key], prev[key], prev.label, goodWhenUp)
        return (
          <KpiCard
            key={key}
            label={label}
            icon={icon}
            tone={key}
            value={<AnimatedNumber value={summary?.[key]} />}
            hint={delta ? delta.text : 'אין חודש קודם להשוואה'}
            hintTone={delta?.tone}
          />
        )
      })}
    </Minis>
  )
}
