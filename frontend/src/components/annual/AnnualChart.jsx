import { MONTHS, fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import Panel from '../ui/Panel.jsx'
import {
  Bar, BarCol, BarLabel, BarNet, Bars, ChartGrid, ChartLegend, LegendDot, MaxLabel,
} from '../AnnualView.styles.js'

const SERIES = [
  ['income', 'הכנסות'],
  ['expense', 'הוצאות'],
  ['saving', 'חיסכון'],
]
const compact = n => {
  const abs = Math.abs(n || 0)
  if (abs < 1000) return fmt(n)
  return `${n < 0 ? '-₪' : '₪'}${(abs / 1000).toFixed(1).replace(/\.0$/, '')}K`
}

/**
 * Income / expense / saving bars per month. Each month is a button
 * into that month's monthly page, with full values in its label;
 * the net-after-saving value is printed under every month, and the
 * table below carries every number (never title-only).
 */
export default function AnnualChart({ year, months, onOpenMonth }) {
  const max = Math.max(1, ...months.flatMap(m => [m.income, m.expense, m.saving]))
  return (
    <Panel title="הכנסות, הוצאות וחיסכון לפי חודש" icon="chart">
      <MaxLabel>הסרגל הגבוה ביותר: {fmt(max)} · לחיצה על חודש פותחת אותו בעמוד החודשי</MaxLabel>
      <ChartGrid>
        {months.map((m, i) => {
          const net = m.income - m.expense - m.saving
          return (
            <BarCol
              key={i}
              type="button"
              onClick={() => onOpenMonth(i + 1)}
              aria-label={`${MONTHS[i]} ${year}: הכנסות ${fmt(m.income)}, הוצאות ${fmt(m.expense)}, חיסכון ${fmt(m.saving)}, נטו אחרי חיסכון ${fmt(net)}. מעבר לעמוד החודשי של ${MONTHS[i]}`}
            >
              <Bars aria-hidden="true">
                {SERIES.map(([kind]) => (
                  <Bar key={kind} $tone={kind} $height={m[kind] / max * 100} />
                ))}
              </Bars>
              <BarLabel>{MONTHS[i]}</BarLabel>
              <BarNet $neg={net < 0}>{compact(net)}</BarNet>
            </BarCol>
          )
        })}
      </ChartGrid>
      <ChartLegend>
        {SERIES.map(([kind, label]) => (
          <span key={kind}><LegendDot $tone={kind} /> {label}</span>
        ))}
        <span><Icon name="scale" size={14} /> המספר מתחת לחודש: נטו אחרי חיסכון</span>
      </ChartLegend>
    </Panel>
  )
}
