import { useCallback, useEffect, useRef, useState } from 'react'

const EMPTY_ERRORS = { insights: '', budgets: '', recurring: '' }
const sameWorkspace = (a, b) => String(a ?? '') === String(b ?? '')
const EMPTY = {
  month: null, workspace: undefined, insights: null, budgets: [], recurring: [],
}

/**
 * Insights + budgets (per month) and recurring templates.
 * Everything is tagged with its workspace (household); insights and
 * budgets also with their month. Switching month hides insights/
 * budgets, switching workspace hides all three (recurring templates
 * are month-independent but workspace-specific), so the previous
 * workspace never renders under the new one while loading. Each
 * resource keeps its own error so a failed load shows an error state
 * with retry instead of a fake "nothing here yet". A sequence guard
 * drops out-of-order responses and a stale reload closure (mutation
 * finishing after a switch) is a no-op; reload never throws.
 */
export function useMonthlyExtras(services, token, month, workspaceKey) {
  const [data, setData] = useState(EMPTY)
  const [errorsState, setErrorsState] =
    useState({ workspace: undefined, errors: EMPTY_ERRORS })
  const [loading, setLoading] = useState(true)
  const seqRef = useRef(0)
  const currentRef = useRef({ month, workspaceKey })
  currentRef.current = { month, workspaceKey }

  const reload = useCallback(async () => {
    if (currentRef.current.month !== month
        || !sameWorkspace(currentRef.current.workspaceKey, workspaceKey)) {
      return false
    }
    const seq = ++seqRef.current
    if (!token) {
      setData(EMPTY)
      setErrorsState({ workspace: workspaceKey, errors: EMPTY_ERRORS })
      setLoading(false)
      return false
    }
    setLoading(true)
    setErrorsState({ workspace: workspaceKey, errors: EMPTY_ERRORS })
    try {
      const [ins, bud, rec] = await Promise.allSettled([
        services.insightsService.get(month),
        services.budgetService.list(month),
        services.recurringService.list(),
      ])
      if (seq !== seqRef.current) return false
      setData(prev => {
        const keepMonth = prev.month === month
          && sameWorkspace(prev.workspace, workspaceKey)
        const keepWorkspace = sameWorkspace(prev.workspace, workspaceKey)
        return {
          month,
          workspace: workspaceKey,
          insights: ins.status === 'fulfilled' ? ins.value
            : (keepMonth ? prev.insights : null),
          budgets: bud.status === 'fulfilled' ? (bud.value || [])
            : (keepMonth ? prev.budgets : []),
          recurring: rec.status === 'fulfilled' ? (rec.value || [])
            : (keepWorkspace ? prev.recurring : []),
        }
      })
      setErrorsState({
        workspace: workspaceKey,
        errors: {
          insights: ins.status === 'rejected' ? (ins.reason?.message || 'שגיאה בטעינת התובנות') : '',
          budgets: bud.status === 'rejected' ? (bud.reason?.message || 'שגיאה בטעינת התקציבים') : '',
          recurring: rec.status === 'rejected' ? (rec.reason?.message || 'שגיאה בטעינת הקבועות') : '',
        },
      })
      return ins.status === 'fulfilled' && bud.status === 'fulfilled' && rec.status === 'fulfilled'
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, month, workspaceKey])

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
    && sameWorkspace(data.workspace, workspaceKey)
  const insights = isCurrent ? data.insights : null
  const budgets = isCurrent ? data.budgets : []
  const recurring = sameWorkspace(data.workspace, workspaceKey)
    ? data.recurring : []
  const errors = sameWorkspace(errorsState.workspace, workspaceKey)
    ? errorsState.errors : EMPTY_ERRORS
  const error = errors.insights || errors.budgets || errors.recurring
  const effectiveLoading = loading || (!isCurrent && !error && !!token)

  return {
    insights, budgets, recurring,
    loading: effectiveLoading, error, errors, reload,
    setBudget, deleteBudget, addRecurring, deleteRecurring, generateRecurring,
  }
}
