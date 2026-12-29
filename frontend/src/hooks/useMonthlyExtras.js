import { useCallback, useEffect, useRef, useState } from 'react'

const EMPTY_ERRORS = { insights: '', budgets: '', recurring: '' }

/**
 * Insights + budgets (per month) and recurring templates.
 * Insights/budgets are tagged with their month and hidden as soon as
 * the viewed month changes; recurring templates are month-independent
 * and stay. Each resource keeps its own error so a failed load shows
 * an error state with retry instead of a fake "nothing here yet".
 * A sequence guard drops out-of-order responses; reload never throws.
 */
export function useMonthlyExtras(services, token, month) {
  const [data, setData] = useState({ month: null, insights: null, budgets: [], recurring: [] })
  const [errors, setErrors] = useState(EMPTY_ERRORS)
  const [loading, setLoading] = useState(true)
  const seqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++seqRef.current
    if (!token) {
      setData({ month: null, insights: null, budgets: [], recurring: [] })
      setErrors(EMPTY_ERRORS)
      setLoading(false)
      return false
    }
    setLoading(true)
    setErrors(EMPTY_ERRORS)
    try {
      const [ins, bud, rec] = await Promise.allSettled([
        services.insightsService.get(month),
        services.budgetService.list(month),
        services.recurringService.list(),
      ])
      if (seq !== seqRef.current) return false
      setData(prev => ({
        month,
        insights: ins.status === 'fulfilled' ? ins.value
          : (prev.month === month ? prev.insights : null),
        budgets: bud.status === 'fulfilled' ? (bud.value || [])
          : (prev.month === month ? prev.budgets : []),
        recurring: rec.status === 'fulfilled' ? (rec.value || []) : prev.recurring,
      }))
      setErrors({
        insights: ins.status === 'rejected' ? (ins.reason?.message || 'שגיאה בטעינת התובנות') : '',
        budgets: bud.status === 'rejected' ? (bud.reason?.message || 'שגיאה בטעינת התקציבים') : '',
        recurring: rec.status === 'rejected' ? (rec.reason?.message || 'שגיאה בטעינת הקבועות') : '',
      })
      return ins.status === 'fulfilled' && bud.status === 'fulfilled' && rec.status === 'fulfilled'
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, month])

  useEffect(() => { reload() }, [reload])

  const setBudget = useCallback(async budget => {
    await services.budgetService.create(budget)
    await reload()
  }, [services, reload])

  const deleteBudget = useCallback(async id => {
    await services.budgetService.remove(id)
    await reload()
  }, [services, reload])

  const addRecurring = useCallback(async item => {
    await services.recurringService.create(item)
    await reload()
  }, [services, reload])

  const deleteRecurring = useCallback(async id => {
    await services.recurringService.remove(id)
    await reload()
  }, [services, reload])

  const generateRecurring = useCallback(async () => {
    const result = await services.recurringService.generate(month)
    await reload()
    return result
  }, [services, month, reload])

  const isCurrent = data.month === month
  const insights = isCurrent ? data.insights : null
  const budgets = isCurrent ? data.budgets : []
  const error = errors.insights || errors.budgets || errors.recurring
  const effectiveLoading = loading || (!isCurrent && !error && !!token)

  return {
    insights, budgets, recurring: data.recurring,
    loading: effectiveLoading, error, errors, reload,
    setBudget, deleteBudget, addRecurring, deleteRecurring, generateRecurring,
  }
}
