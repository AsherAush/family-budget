import { useCountUp } from '../hooks/useCountUp.js'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import TrendChart from './insights/TrendChart.jsx'
import { Muted } from './ui/text.js'
import {
  ChangeBadge, Gauge, GaugeValue, InsightCard, InsightGrid, InsightLabel,
  InsightSub, InsightValue, InsightsSection, InsightsTitle, MoverItem,
  MoverName, MoversList, MoversPanel,
} from './InsightsPanel.styles.js'

function AnimatedMoney({ value }) {
  return <>{fmt(useCountUp(value || 0))}</>
}

function Change({ pct, goodWhenUp }) {
  if (pct === null || pct === undefined) return <ChangeBadge $tone="flat">אין חודש קודם להשוואה</ChangeBadge>
  const up = pct > 0, flat = Math.abs(pct) < 0.05
  const good = flat ? null : (up === goodWhenUp)
  return (
    <ChangeBadge $tone={flat ? 'flat' : good ? 'good' : 'bad'}>
      <Icon name={flat ? 'minus' : up ? 'arrow-up' : 'arrow-down'} size={14} /> {Math.abs(pct).toFixed(1)}% מהחודש הקודם
    </ChangeBadge>
  )
}

/** Smart insights strip: trends, forecast, movers, highlights. */
export default function InsightsPanel({ id, insights, summary }) {
  if (!insights) return null
  const topSub = insights.top_subcategories?.[0]
  const biggest = insights.biggest_expenses?.[0]
  const movers = (insights.category_movers || []).slice(0, 5)
  const gauge = Math.max(0, Math.min(insights.saving_rate || 0, 100))

  return (
    <InsightsSection id={id}>
      <InsightsTitle><Icon name="sparkles" /> תובנות חכמות</InsightsTitle>
      <InsightGrid>
        <InsightCard $tone="green">
          <InsightLabel><Icon name="wallet" size={16} /> הכנסות מול חודש קודם</InsightLabel>
          <InsightValue><AnimatedMoney value={summary?.income} /></InsightValue>
          <Change pct={insights.income_change_pct} goodWhenUp />
        </InsightCard>
        <InsightCard $tone="rose">
          <InsightLabel><Icon name="shopping-cart" size={16} /> הוצאות מול חודש קודם</InsightLabel>
          <InsightValue><AnimatedMoney value={summary?.expense} /></InsightValue>
          <Change pct={insights.expense_change_pct} goodWhenUp={false} />
        </InsightCard>
        <InsightCard $tone="blue">
          <InsightLabel><Icon name="calendar" size={16} /> ממוצע הוצאה ליום</InsightLabel>
          <InsightValue><AnimatedMoney value={insights.daily_average_expense} /></InsightValue>
          <InsightSub>ממוצע 3 חודשים: {fmt(insights.avg_expense_3m)} הוצאות · {fmt(insights.avg_income_3m)} הכנסות</InsightSub>
        </InsightCard>
        <InsightCard $tone="violet">
          <InsightLabel><Icon name="eye" size={16} /> תחזית מאזן לסוף החודש</InsightLabel>
          <InsightValue $neg={insights.forecast_balance < 0}>
            <AnimatedMoney value={insights.forecast_balance} />
          </InsightValue>
          <InsightSub>לפי קצב ההוצאות עד עכשיו</InsightSub>
        </InsightCard>
        <InsightCard $gauge>
          <InsightLabel><Icon name="target" size={16} /> אחוז חיסכון</InsightLabel>
          <Gauge $percent={gauge}>
            <GaugeValue>{Math.round(gauge)}%</GaugeValue>
          </Gauge>
          <InsightSub>
            {gauge >= 20
              ? <><Icon name="trophy" size={14} /> מצוין, מעל יעד 20%</>
              : gauge >= 10
                ? <><Icon name="zap" size={14} /> בדרך הנכונה</>
                : <><Icon name="sprout" size={14} /> שווה להגדיל חיסכון</>}
          </InsightSub>
        </InsightCard>
        {topSub && (
          <InsightCard>
            <InsightLabel><Icon name="trophy" size={16} /> תת־הקטגוריה הגדולה</InsightLabel>
            <InsightValue $name><CategoryIcon category={topSub.category} size={16} /> {topSub.subcategory || topSub.category}</InsightValue>
            <InsightSub>{topSub.category} · {fmt(topSub.amount)}</InsightSub>
          </InsightCard>
        )}
        {biggest && (
          <InsightCard>
            <InsightLabel><Icon name="banknote" size={16} /> ההוצאה הגדולה בחודש</InsightLabel>
            <InsightValue><AnimatedMoney value={biggest.amount} /></InsightValue>
            <InsightSub>{biggest.note || biggest.subcategory || biggest.category} · {biggest.date}</InsightSub>
          </InsightCard>
        )}
      </InsightGrid>
      <TrendChart trend={insights.monthly_trend} weekday={insights.weekday_expense} />
      {movers.length > 0 && (
        <MoversPanel>
          <h3><Icon name="trending-up" /> מה זז החודש מול החודש הקודם</h3>
          <MoversList>
            {movers.map(m => (
              <MoverItem key={m.category}>
                <MoverName><CategoryIcon category={m.category} size={16} /> {m.category}</MoverName>
                <Muted>{fmt(m.before)} <Icon name="chevron-left" size={14} /> {fmt(m.now)}</Muted>
                <ChangeBadge $tone={m.change > 0 ? 'bad' : m.change < 0 ? 'good' : 'flat'}>
                  <Icon name={m.change > 0 ? 'arrow-up' : m.change < 0 ? 'arrow-down' : 'minus'} size={14} /> {fmt(Math.abs(m.change))}
                  {m.change_pct !== null && m.change_pct !== undefined ? ` (${Math.abs(m.change_pct).toFixed(0)}%)` : ''}
                </ChangeBadge>
              </MoverItem>
            ))}
          </MoversList>
        </MoversPanel>
      )}
    </InsightsSection>
  )
}
