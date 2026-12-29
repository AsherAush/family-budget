import { fmt, monthLabel } from '../../utils/format.js'

/**
 * Previous-period comparison from the existing insights payload (no
 * extra request): insights.monthly_trend carries income/expense/saving
 * per data month and insights.previous_month names the comparison
 * month (the last month with data before the viewed one, which is not
 * necessarily the calendar-previous month). Balance is derived the
 * same way as the summary: income - expense - saving (the trend's
 * `net` field excludes saving, so it is deliberately not used).
 */
export function previousTotals(insights) {
  if (!insights?.previous_month) return null
  const entry = (insights.monthly_trend || [])
    .find(m => m.month === insights.previous_month)
  if (!entry) return null
  return {
    month: entry.month,
    label: monthLabel(entry.month),
    income: entry.income || 0,
    expense: entry.expense || 0,
    saving: entry.saving || 0,
    balance: (entry.income || 0) - (entry.expense || 0) - (entry.saving || 0),
  }
}

/** Percent change, or null when the previous value is zero/absent. */
export const pctChange = (current, previous) =>
  previous ? Math.round(((current || 0) - previous) / Math.abs(previous) * 100) : null

/**
 * One-line delta vs the previous period, e.g. "עלה 12% מול נובמבר 2026"
 * or, when a percent would mislead (previous was zero), the shekel
 * delta. `goodWhenUp` decides the tone; a flat delta is neutral.
 * Returns { text, tone } or null when there is nothing to compare.
 */
export function deltaHint(current, previous, previousLabel, goodWhenUp) {
  if (previous === null || previous === undefined) return null
  const diff = (current || 0) - previous
  if (diff === 0) return { text: 'ללא שינוי מול ' + previousLabel, tone: undefined }
  const pct = pctChange(current, previous)
  const direction = diff > 0 ? 'עלה' : 'ירד'
  const amount = pct === null ? fmt(Math.abs(diff)) : Math.abs(pct) + '%'
  return {
    text: direction + ' ' + amount + ' מול ' + previousLabel,
    tone: (diff > 0) === goodWhenUp ? 'income' : 'expense',
  }
}
