import { fmt, monthLabel, shiftMonth } from '../../utils/format.js'

/**
 * The one lead story for the insights page (audit F): a single
 * headline sentence built from the strongest signal this month,
 * instead of seven equal cards. Pure function over the existing
 * /insights payload + month summary — no new data.
 *
 * Note the backend compares against the previous month *with data*
 * (insights.previous_month), which is not always the calendar
 * previous month; the copy says so when that is the case.
 */
export function buildInsightStory(insights, summary) {
  const prev = insights.previous_month
  const prevLabel = prev ? monthLabel(prev) : null
  const prevIsCalendarPrev = prev && shiftMonth(insights.month, -1) === prev
  const expensePct = insights.expense_change_pct
  const incomePct = insights.income_change_pct
  const savingRate = insights.saving_rate || 0
  const forecast = insights.forecast_balance
  const movers = insights.category_movers || []
  const topMover = movers[0]

  const totals = summary
    ? `הכנסות ${fmt(summary.income)} · הוצאות ${fmt(summary.expense)} · ` +
      `נטו אחרי חיסכון ${fmt(summary.balance)}`
    : ''
  const comparedTo = prevLabel
    ? `מול ${prevLabel}${prevIsCalendarPrev ? '' : ' (החודש הקודם עם נתונים)'}`
    : ''

  let headline
  let tone = 'neutral'
  if (expensePct !== null && expensePct !== undefined && Math.abs(expensePct) >= 5) {
    const more = expensePct > 0
    headline = `הוצאתם ${Math.abs(Math.round(expensePct))}% ${more ? 'יותר' : 'פחות'} ${comparedTo}`
    // Name the main driver only when it moves the same way.
    if (topMover && Math.sign(topMover.change) === Math.sign(expensePct)) {
      headline += `, בעיקר ב${topMover.category} (${topMover.change > 0 ? '+' : '−'}${fmt(Math.abs(topMover.change))})`
    }
    tone = more ? 'bad' : 'good'
  } else if (savingRate >= 20) {
    headline = `חסכתם ${Math.round(savingRate)}% מההכנסות החודש — מעל יעד ה־20%`
    tone = 'good'
  } else if (forecast !== null && forecast !== undefined && forecast < 0) {
    headline = 'לפי ממוצע החודשים האחרונים, חודש כזה עלול להסתיים במינוס'
    tone = 'bad'
  } else if (incomePct !== null && incomePct !== undefined && Math.abs(incomePct) >= 10) {
    headline = `ההכנסות ${incomePct > 0 ? 'עלו' : 'ירדו'} ${Math.abs(Math.round(incomePct))}% ${comparedTo}`
    tone = incomePct > 0 ? 'good' : 'bad'
  } else if (prevLabel) {
    headline = `חודש יציב: ההוצאות דומות ל${prevLabel}`
  } else {
    headline = 'זה החודש הראשון עם נתונים — מהחודש הבא נוכל להשוות ולהצביע על שינויים'
  }

  return { headline, subline: totals, tone, prevLabel }
}

/** True when the viewed month has no activity at all (zero month). */
export function isZeroMonth(insights, summary) {
  if (summary) {
    return !summary.income && !summary.expense && !summary.saving
  }
  return !(insights.top_subcategories?.length) &&
    !(insights.biggest_expenses?.length) &&
    !insights.daily_average_expense
}
