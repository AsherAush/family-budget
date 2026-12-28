import { fmt, MONTHS, monthLabel } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import {
  Bar, Bars, Col, Day, DayAmount, DayName, Dot, Legend, MonthLabel,
  Pair, Panel, Title, WeekdayGrid,
} from './TrendChart.styles.js'

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']

/** Month-over-month income/expense bars + weekday spending pattern. */
export default function TrendChart({ trend, weekday }) {
  const months = trend || []
  const days = weekday || []
  if (months.length < 2 && !days.some(d => d.amount > 0)) return null
  const max = Math.max(1, ...months.flatMap(m => [m.income, m.expense]))
  const hotDay = Math.max(...days.map(d => d.amount), 0)
  return (
    <Panel>
      <Title><Icon name="chart" /> מגמה חודשית ודפוס שבועי</Title>
      {months.length >= 2 && (
        <>
          <Bars role="img" aria-label="גרף הכנסות מול הוצאות בחודשים האחרונים">
            {months.map(m => (
              <Col key={m.month} title={`${monthLabel(m.month)}: הכנסות ${fmt(m.income)}, הוצאות ${fmt(m.expense)}`}>
                <Pair>
                  <Bar $kind="income" $h={(m.income / max) * 100} />
                  <Bar $kind="expense" $h={(m.expense / max) * 100} />
                </Pair>
                <MonthLabel>{MONTHS[Number(m.month.slice(5, 7)) - 1]}</MonthLabel>
              </Col>
            ))}
          </Bars>
          <Legend>
            <span><Dot $kind="income" />הכנסות</span>
            <span><Dot $kind="expense" />הוצאות</span>
          </Legend>
        </>
      )}
      {days.some(d => d.amount > 0) && (
        <WeekdayGrid aria-label="הוצאות לפי יום בשבוע">
          {days.map(d => (
            <Day key={d.weekday} $hot={d.amount === hotDay && hotDay > 0}
              title={`${DAYS[d.weekday]}: ${fmt(d.amount)} ב-${d.count} תנועות`}>
              <DayName>{DAYS[d.weekday]}</DayName>
              <DayAmount>{fmt(d.amount)}</DayAmount>
            </Day>
          ))}
        </WeekdayGrid>
      )}
    </Panel>
  )
}
