import { useCallback, useEffect, useState } from 'react'

/**
 * Savings goals. Loaded once per session (home chip + planning page);
 * mutations apply the server's returned goal in place, no refetch.
 */
export function useGoals(services, token, onError) {
  const [goals, setGoals] = useState([])

  const reload = useCallback(async () => {
    if (!token) return
    setGoals(await services.goalService.list().catch(() => []))
  }, [services, token])

  useEffect(() => { reload().catch(e => onError(e.message)) }, [reload, onError])

  const addGoal = useCallback(async goal => {
    const created = await services.goalService.create(goal)
    setGoals(prev => [...prev, created])
    return created
  }, [services])

  const updateGoal = useCallback(async (id, patch) => {
    const updated = await services.goalService.update(id, patch)
    setGoals(prev => prev.map(g => (g.id === id ? updated : g)))
    return updated
  }, [services])

  const deleteGoal = useCallback(async id => {
    await services.goalService.remove(id)
    setGoals(prev => prev.filter(g => g.id !== id))
  }, [services])

  return { goals, reload, addGoal, updateGoal, deleteGoal }
}
