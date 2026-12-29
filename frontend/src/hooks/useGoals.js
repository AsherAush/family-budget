import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Savings goals. Loaded once per session (home chip + planning page);
 * mutations apply the server's returned goal in place, no refetch —
 * unless the initial load failed, in which case a mutation resyncs
 * the full list so existing goals are not hidden behind the error.
 * Failures land in `error` (retry = reload), never as a fake empty
 * list. Sequence-guarded; reload never throws.
 */
export function useGoals(services, token) {
  const [goals, setGoals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const seqRef = useRef(0)
  const errorRef = useRef('')
  errorRef.current = error

  const reload = useCallback(async () => {
    const seq = ++seqRef.current
    if (!token) {
      setGoals([])
      setError('')
      setLoading(false)
      return false
    }
    setLoading(true)
    setError('')
    try {
      const list = await services.goalService.list()
      if (seq !== seqRef.current) return false
      setGoals(list || [])
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setError(e.message || 'שגיאה בטעינת יעדי החיסכון')
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token])

  useEffect(() => { reload() }, [reload])

  const addGoal = useCallback(async goal => {
    const created = await services.goalService.create(goal)
    if (errorRef.current) await reload()
    else setGoals(prev => [...prev, created])
    return created
  }, [services, reload])

  const updateGoal = useCallback(async (id, patch) => {
    const updated = await services.goalService.update(id, patch)
    if (errorRef.current) await reload()
    else setGoals(prev => prev.map(g => (g.id === id ? updated : g)))
    return updated
  }, [services, reload])

  const deleteGoal = useCallback(async id => {
    await services.goalService.remove(id)
    if (errorRef.current) await reload()
    else setGoals(prev => prev.filter(g => g.id !== id))
  }, [services, reload])

  return { goals, loading, error, reload, addGoal, updateGoal, deleteGoal }
}
