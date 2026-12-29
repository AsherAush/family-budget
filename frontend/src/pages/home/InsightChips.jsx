import Icon from '../../components/icons/Icon.jsx'
import { fmt } from '../../utils/format.js'
import { Chips, HomeChip, StatusLine } from './InsightChips.styles.js'

/**
 * Insight highlights as chips into the insights page. The saving-rate
 * chip moved into the hero/KPIs (no duplication); what remains is
 * what changed, the biggest subcategory, and the daily average.
 * Always rendered with a reserved row so chips arriving with the
 * insights payload do not push the page down.
 */
function buildChips(insights) {
  const chips = []
  if (insights?.expense_change_pct !== null && insights?.expense_change_pct !== undefined) {
    const pct = insights.expense_change_pct
    chips.push({
      icon: pct > 0 ? 'trending-up' : 'trending-down',
      text: pct === 0
        ? 'ההוצאות כמו בחודש הקודם'
        : `הוצאות ${pct > 0 ? 'עלו' : 'ירדו'} ${Math.abs(pct).toFixed(0)}% מהחודש הקודם`,
      tone: pct > 0 ? 'bad' : pct < 0 ? 'good' : undefined,
    })
  }
  if (insights?.top_subcategories?.[0]) {
    const t = insights.top_subcategories[0]
    chips.push({
      icon: 'trophy',
      text: `הגדולה החודש: ${t.subcategory || t.category} · ${fmt(t.amount)}`,
    })
  }
  if (insights?.daily_average_expense) {
    chips.push({
      icon: 'calendar',
      text: `ממוצע ${fmt(insights.daily_average_expense)} ליום`,
    })
  }
  if (insights?.forecast_balance !== null && insights?.forecast_balance !== undefined) {
    chips.push({
      icon: 'eye',
      text: `תחזית מאזן לסוף החודש: ${fmt(insights.forecast_balance)}`,
      tone: insights.forecast_balance < 0 ? 'bad' : undefined,
    })
  }
  return chips.slice(0, 3)
}

export default function InsightChips({ insights, loading, onNavigate }) {
  const chips = buildChips(insights)
  return (
    <Chips aria-label="תובנות מהירות">
      {chips.length ? chips.map((chip, i) => (
        <HomeChip key={i} $tone={chip.tone} onClick={() => onNavigate('insights')}>
          <Icon name={chip.icon} size={16} /> {chip.text}
        </HomeChip>
      )) : (
        <StatusLine role={loading ? 'status' : undefined} aria-busy={loading || undefined}>
          <Icon name="sparkles" size={16} />
          {loading ? 'טוען תובנות…' : 'תובנות יופיעו כאן אחרי שיהיו תנועות החודש'}
        </StatusLine>
      )}
    </Chips>
  )
}
