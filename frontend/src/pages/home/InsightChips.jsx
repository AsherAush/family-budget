import Icon from '../../components/icons/Icon.jsx'
import { fmt } from '../../utils/format.js'
import { Chips, HomeChip } from './InsightChips.styles.js'

function buildChips(insights, summary) {
  const chips = []
  if (insights?.expense_change_pct !== null && insights?.expense_change_pct !== undefined) {
    const pct = insights.expense_change_pct
    chips.push({
      icon: pct > 0 ? 'trending-up' : 'trending-down',
      text: `הוצאות ${pct > 0 ? 'עלו' : 'ירדו'} ${Math.abs(pct).toFixed(0)}% מהחודש הקודם`,
      tone: pct > 0 ? 'bad' : 'good', page: 'insights',
    })
  }
  if (insights?.top_subcategories?.[0]) {
    const t = insights.top_subcategories[0]
    chips.push({ icon: 'trophy', text: `הגדולה החודש: ${t.subcategory || t.category} · ${fmt(t.amount)}`, page: 'insights' })
  }
  if (insights?.daily_average_expense) {
    chips.push({ icon: 'calendar', text: `ממוצע ${fmt(insights.daily_average_expense)} ליום`, page: 'insights' })
  }
  if (summary) {
    chips.push({ icon: 'target', text: `אחוז חיסכון ${summary.saving_rate}%`, page: 'insights' })
  }
  return chips
}

export default function InsightChips({ insights, summary, onNavigate }) {
  const chips = buildChips(insights, summary)
  if (!chips.length) return null
  return (
    <Chips>
      {chips.slice(0, 3).map((chip, i) => (
        <HomeChip key={i} $tone={chip.tone} onClick={() => onNavigate(chip.page)}>
          <Icon name={chip.icon} size={16} /> {chip.text}
        </HomeChip>
      ))}
    </Chips>
  )
}
