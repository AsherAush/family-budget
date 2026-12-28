import { useCallback, useEffect, useState } from 'react'

/** Insights + budgets (per month) and recurring templates. */
export function useMonthlyExtras(services, token, month, onError) {
  const [insights, setInsights] = useState(null)
  const [budgets, setBudgets] = useState([])
  const [recurring, setRecurring] = useState([])
  const [loading, setLoading] = useState(false)

  const reload = useCallback(async () => {
    if (!token) return
    setLoading(true)
    try {
      const [ins, bud, rec] = await Promise.all([
        services.insightsService.get(month).catch(() => null),
        services.budgetService.list(month).catch(() => []),
        services.recurringService.list().catch(() => []),
      ])
      setInsights(ins); setBudgets(bud || []); setRecurring(rec || [])
    } finally { setLoading(false) }
  }, [services, token, month])

  useEffect(() => { reload().catch(e => onError(e.message)) }, [reload, onError])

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

  return { insights, budgets, recurring, loading, reload, setBudget, deleteBudget, addRecurring, deleteRecurring, generateRecurring }
}
