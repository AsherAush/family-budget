import { fmt, MONTHS, monthLabel } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import {
  Bar, BarValue, BarWrap, Bars, Col, Day, DayAmount, DayMeta, DayName,
  Dot, Legend, MonthLabel, MonthNet, Pair, Panel, SrOnly, SubTitle,
  Title, WeekdayGrid,
} from './TrendChart.styles.js'

const DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת']
const SERIES = [
  ['income', 'הכנסות'],
  ['expense', 'הוצאות'],
  ['saving', 'חיסכון'],
]

/** Compact bar label (₪12.5K); full values are in the sr-only table. */
const compact = n => {
  const abs = Math.abs(n || 0)
  if (abs < 1000) return fmt(n)
  const k = (abs / 1000).toFixed(1).replace(/\.0$/, '')
  return `${n < 0 ? '-₪' : '₪'}${k}K`
}

/**
 * Monthly trend (income / expense / saving) + weekday spending.
 * Values are labeled on the bars and in a screen-reader table —
 * never title-only (invisible on touch/keyboard).
 */
export default function TrendChart({ trend, weekday }) {
  const months = trend || []
  const days = weekday || []
  const hasTrend = months.length >= 2
  const hasWeekday = days.some(d => d.amount > 0)
  if (!hasTrend && !hasWeekday) return null
  const max = Math.max(1, ...months.flatMap(m => [m.income, m.expense, m.saving || 0]))
  const hotDay = Math.max(...days.map(d => d.amount), 0)
  return (
    <Panel>
      <Title><Icon name="chart" /> מגמה חודשית ודפוס שבועי</Title>
      {hasTrend && (
        <>
          <Bars aria-hidden="true">
            {months.map(m => {
              const net = m.income - m.expense - (m.saving || 0)
              return (
                <Col key={m.month}>
                  <Pair>
                    {SERIES.map(([kind]) => (
                      <BarWrap key={kind}>
                        <BarValue>{compact(m[kind] || 0)}</BarValue>
                        <Bar $kind={kind} $h={((m[kind] || 0) / max) * 82} />
                      </BarWrap>
                    ))}
                  </Pair>
                  <MonthLabel>{MONTHS[Number(m.month.slice(5, 7)) - 1]}</MonthLabel>
                  <MonthNet $neg={net < 0}>נטו {compact(net)}</MonthNet>
                </Col>
              )
            })}
          </Bars>
          <Legend aria-hidden="true">
            {SERIES.map(([kind, label]) => (
              <span key={kind}><Dot $kind={kind} />{label}</span>
            ))}
            <span>נטו = הכנסות − הוצאות − חיסכון</span>
          </Legend>
          <SrOnly>
            <table>
              <caption>הכנסות, הוצאות, חיסכון ונטו אחרי חיסכון לפי חודש</caption>
              <thead>
                <tr><th scope="col">חודש</th><th scope="col">הכנסות</th>
                  <th scope="col">הוצאות</th><th scope="col">חיסכון</th>
                  <th scope="col">נטו אחרי חיסכון</th></tr>
              </thead>
              <tbody>
                {months.map(m => (
                  <tr key={m.month}>
                    <th scope="row">{monthLabel(m.month)}</th>
                    <td>{fmt(m.income)}</td><td>{fmt(m.expense)}</td>
                    <td>{fmt(m.saving || 0)}</td>
                    <td>{fmt(m.income - m.expense - (m.saving || 0))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </SrOnly>
        </>
      )}
      {hasWeekday && (
        <>
          <SubTitle>הוצאות לפי יום בשבוע, החודש הנצפה</SubTitle>
          <WeekdayGrid>
            {days.map(d => {
              const hot = d.amount === hotDay && hotDay > 0
              return (
                <Day key={d.weekday} $hot={hot}>
                  <DayName>{DAYS[d.weekday]}</DayName>
                  <DayAmount>{fmt(d.amount)}</DayAmount>
                  <DayMeta>
                    {d.count ? `${d.count} תנועות` : 'אין תנועות'}
                    {hot ? ' · היום היקר ביותר' : ''}
                  </DayMeta>
                </Day>
              )
            })}
          </WeekdayGrid>
        </>
      )}
    </Panel>
  )
}
