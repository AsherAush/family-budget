import { useCountUp } from '../../hooks/useCountUp.js'
import { fmt, formatDate } from '../../utils/format.js'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import {
  CardCta, ChangeBadge, CompareRow, Gauge, GaugeValue, HighlightItem,
  HighlightList, InsightCard, InsightLabel, InsightSub, InsightValue,
} from '../InsightsPanel.styles.js'

function AnimatedMoney({ value }) {
  return <>{fmt(useCountUp(value || 0))}</>
}

export function ChangeBadgeFor({ pct, goodWhenUp, prevLabel }) {
  if (pct === null || pct === undefined) {
    return <ChangeBadge $tone="flat">אין חודש קודם עם נתונים להשוואה</ChangeBadge>
  }
  const flat = Math.abs(pct) < 0.5
  const up = pct > 0
  const good = flat ? null : up === goodWhenUp
  return (
    <ChangeBadge $tone={flat ? 'flat' : good ? 'good' : 'bad'}>
      <Icon name={flat ? 'minus' : up ? 'arrow-up' : 'arrow-down'} size={14} />{' '}
      {flat ? 'ללא שינוי' : `${Math.abs(pct).toFixed(0)}% ${up ? 'יותר' : 'פחות'}`}
      {prevLabel ? ` מול ${prevLabel}` : ' מהחודש הקודם'}
    </ChangeBadge>
  )
}

/** Period comparison: income + expense vs the previous data month. */
export function ComparisonCard({ insights, summary, prevLabel, onNavigate }) {
  return (
    <InsightCard>
      <InsightLabel><Icon name="chart" size={16} /> השוואה לתקופה קודמת</InsightLabel>
      <CompareRow>
        <span>הכנסות</span>
        <InsightValue $small><AnimatedMoney value={summary?.income} /></InsightValue>
        <ChangeBadgeFor pct={insights.income_change_pct} goodWhenUp prevLabel={prevLabel} />
      </CompareRow>
      <CompareRow>
        <span>הוצאות</span>
        <InsightValue $small><AnimatedMoney value={summary?.expense} /></InsightValue>
        <ChangeBadgeFor pct={insights.expense_change_pct} goodWhenUp={false} prevLabel={prevLabel} />
      </CompareRow>
      <CardCta>
        <Button type="button" $variant="ghost" $size="sm" onClick={() => onNavigate('monthly')}>
          לפירוט החודש <Icon name="chevron-left" size={14} />
        </Button>
      </CardCta>
    </InsightCard>
  )
}

/** Saving-rate gauge with real progressbar semantics. */
export function SavingRateCard({ insights, onNavigate }) {
  const rate = insights.saving_rate || 0
  const gauge = Math.max(0, Math.min(rate, 100))
  return (
    <InsightCard $gauge>
      <InsightLabel><Icon name="target" size={16} /> שיעור חיסכון מההכנסות</InsightLabel>
      <Gauge
        $percent={gauge}
        role="progressbar"
        aria-label="שיעור חיסכון מההכנסות"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(gauge)}
        aria-valuetext={`${Math.round(rate)} אחוז מההכנסות נחסכו החודש`}
      >
        <GaugeValue aria-hidden="true">{Math.round(rate)}%</GaugeValue>
      </Gauge>
      <InsightSub>
        {rate >= 20
          ? <><Icon name="trophy" size={14} /> מצוין, מעל יעד 20%</>
          : rate >= 10
            ? <><Icon name="zap" size={14} /> בדרך הנכונה, היעד 20%</>
            : <><Icon name="sprout" size={14} /> שווה להגדיל חיסכון, היעד 20%</>}
      </InsightSub>
      <CardCta>
        <Button type="button" $variant="ghost" $size="sm" onClick={() => onNavigate('goals')}>
          ליעדי החיסכון <Icon name="chevron-left" size={14} />
        </Button>
      </CardCta>
    </InsightCard>
  )
}

/**
 * Forecast with the method spelled out. The backend forecast is
 * (average income − average expense) over the up-to-3 previous
 * months that have data — it is NOT based on this month's pace.
 */
export function ForecastCard({ insights, onNavigate }) {
  const forecast = insights.forecast_balance
  const hasForecast = forecast !== null && forecast !== undefined
  return (
    <InsightCard>
      <InsightLabel><Icon name="eye" size={16} /> תחזית מאזן חודשי</InsightLabel>
      {hasForecast ? (
        <>
          <InsightValue $neg={forecast < 0}><AnimatedMoney value={forecast} /></InsightValue>
          <InsightSub>
            איך מחושב? ממוצע ההכנסות ({fmt(insights.avg_income_3m)}) פחות ממוצע
            ההוצאות ({fmt(insights.avg_expense_3m)}) בעד 3 החודשים האחרונים שיש
            בהם נתונים, לפני החודש הנצפה. זו הערכה לפי העבר, לא לפי קצב החודש הנוכחי.
          </InsightSub>
        </>
      ) : (
        <InsightSub>
          עדיין אין חודשים קודמים עם נתונים, אז אי אפשר לחשב תחזית.
          אחרי חודש־שניים של נתונים היא תופיע כאן.
        </InsightSub>
      )}
      <CardCta>
        <Button type="button" $variant="ghost" $size="sm" onClick={() => onNavigate('budgets')}>
          להגדרת תקציבים <Icon name="chevron-left" size={14} />
        </Button>
      </CardCta>
    </InsightCard>
  )
}

/** Highlights: biggest subcategory / expense + daily average. */
export function HighlightsCard({ insights, onNavigate }) {
  const topSub = insights.top_subcategories?.[0]
  const biggest = insights.biggest_expenses?.[0]
  return (
    <InsightCard>
      <InsightLabel><Icon name="sparkles" size={16} /> נקודות בולטות החודש</InsightLabel>
      <HighlightList>
        {topSub && (
          <HighlightItem>
            <span><CategoryIcon category={topSub.category} size={16} />{' '}
              ההוצאה הגדולה לפי תת־קטגוריה: {topSub.subcategory || topSub.category}</span>
            <strong>{fmt(topSub.amount)}</strong>
          </HighlightItem>
        )}
        {biggest && (
          <HighlightItem>
            <span><Icon name="banknote" size={16} />{' '}
              ההוצאה הבודדת הגדולה: <bdi>{biggest.note || biggest.subcategory || biggest.category}</bdi>
              {' · '}{formatDate(biggest.date)}</span>
            <strong>{fmt(biggest.amount)}</strong>
          </HighlightItem>
        )}
        <HighlightItem>
          <span><Icon name="calendar" size={16} /> ממוצע הוצאה ליום (הוצאות החודש ÷ 30)</span>
          <strong>{fmt(insights.daily_average_expense)}</strong>
        </HighlightItem>
      </HighlightList>
      <CardCta>
        {topSub ? (
          <Button type="button" $variant="ghost" $size="sm" onClick={() => onNavigate('budgets')}>
            לקבוע תקציב ל{topSub.category} <Icon name="chevron-left" size={14} />
          </Button>
        ) : (
          <Button type="button" $variant="ghost" $size="sm" onClick={() => onNavigate('monthly')}>
            לפירוט החודש <Icon name="chevron-left" size={14} />
          </Button>
        )}
      </CardCta>
    </InsightCard>
  )
}
