import { useCountUp } from '../hooks/useCountUp.js'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'

function AnimatedMoney({ value }) {
  return <>{fmt(useCountUp(value || 0))}</>
}

function Change({ pct, goodWhenUp }) {
  if (pct === null || pct === undefined) return <span className="change flat">אין חודש קודם להשוואה</span>
  const up = pct > 0, flat = Math.abs(pct) < 0.05
  const good = flat ? null : (up === goodWhenUp)
  return (
    <span className={'change ' + (flat ? 'flat' : good ? 'good' : 'bad')}>
      <Icon name={flat ? 'minus' : up ? 'arrow-up' : 'arrow-down'} size={14} /> {Math.abs(pct).toFixed(1)}% מהחודש הקודם
    </span>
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
    <section id={id} className="insights">
      <h2 className="insights-title"><Icon name="sparkles" /> תובנות חכמות</h2>
      <div className="insight-grid">
        <article className="insight-card grad-green reveal">
          <span className="insight-label"><Icon name="wallet" size={16} /> הכנסות מול חודש קודם</span>
          <strong><AnimatedMoney value={summary?.income} /></strong>
          <Change pct={insights.income_change_pct} goodWhenUp />
        </article>
        <article className="insight-card grad-rose reveal">
          <span className="insight-label"><Icon name="shopping-cart" size={16} /> הוצאות מול חודש קודם</span>
          <strong><AnimatedMoney value={summary?.expense} /></strong>
          <Change pct={insights.expense_change_pct} goodWhenUp={false} />
        </article>
        <article className="insight-card grad-blue reveal">
          <span className="insight-label"><Icon name="calendar" size={16} /> ממוצע הוצאה ליום</span>
          <strong><AnimatedMoney value={insights.daily_average_expense} /></strong>
          <span className="insight-sub">ממוצע 3 חודשים: {fmt(insights.avg_expense_3m)} הוצאות · {fmt(insights.avg_income_3m)} הכנסות</span>
        </article>
        <article className="insight-card grad-violet reveal">
          <span className="insight-label"><Icon name="eye" size={16} /> תחזית מאזן לסוף החודש</span>
          <strong className={insights.forecast_balance < 0 ? 'neg' : ''}>
            <AnimatedMoney value={insights.forecast_balance} />
          </strong>
          <span className="insight-sub">לפי קצב ההוצאות עד עכשיו</span>
        </article>
        <article className="insight-card gauge-card reveal">
          <span className="insight-label"><Icon name="target" size={16} /> אחוז חיסכון</span>
          <div className="gauge" style={{ '--p': gauge }}>
            <strong>{Math.round(gauge)}%</strong>
          </div>
          <span className="insight-sub">
            {gauge >= 20
              ? <><Icon name="trophy" size={14} /> מצוין, מעל יעד 20%</>
              : gauge >= 10
                ? <><Icon name="zap" size={14} /> בדרך הנכונה</>
                : <><Icon name="sprout" size={14} /> שווה להגדיל חיסכון</>}
          </span>
        </article>
        {topSub && (
          <article className="insight-card reveal">
            <span className="insight-label"><Icon name="trophy" size={16} /> תת־הקטגוריה הגדולה</span>
            <strong className="insight-name"><CategoryIcon category={topSub.category} size={16} /> {topSub.subcategory || topSub.category}</strong>
            <span className="insight-sub">{topSub.category} · {fmt(topSub.amount)}</span>
          </article>
        )}
        {biggest && (
          <article className="insight-card reveal">
            <span className="insight-label"><Icon name="banknote" size={16} /> ההוצאה הגדולה בחודש</span>
            <strong><AnimatedMoney value={biggest.amount} /></strong>
            <span className="insight-sub">{biggest.note || biggest.subcategory || biggest.category} · {biggest.date}</span>
          </article>
        )}
      </div>
      {movers.length > 0 && (
        <div className="panel movers reveal">
          <h3><Icon name="trending-up" /> מה זז החודש מול החודש הקודם</h3>
          <ul>
            {movers.map(m => (
              <li key={m.category}>
                <span className="mover-name"><CategoryIcon category={m.category} size={16} /> {m.category}</span>
                <span className="muted">{fmt(m.before)} <Icon name="chevron-left" size={14} /> {fmt(m.now)}</span>
                <span className={'change ' + (m.change > 0 ? 'bad' : m.change < 0 ? 'good' : 'flat')}>
                  <Icon name={m.change > 0 ? 'arrow-up' : m.change < 0 ? 'arrow-down' : 'minus'} size={14} /> {fmt(Math.abs(m.change))}
                  {m.change_pct !== null && m.change_pct !== undefined ? ` (${Math.abs(m.change_pct).toFixed(0)}%)` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
