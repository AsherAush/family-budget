import { useCallback, useEffect, useRef, useState } from 'react'

const sameWorkspace = (a, b) => String(a ?? '') === String(b ?? '')

/**
 * Savings goals. Loaded once per session/workspace (home chip +
 * goals page); mutations apply the server's returned goal in place,
 * no refetch — unless the load failed, in which case a mutation
 * resyncs the full list so existing goals are not hidden behind the
 * error. Data and error are tagged with their workspace (household)
 * and only exposed for it, so switching workspace never shows the
 * previous goals while loading; a mutation finishing after a switch
 * never splices its result into the new workspace's list. Failures
 * land in `error` (retry = reload), never as a fake empty list.
 * Sequence-guarded; reload never throws.
 */
export function useGoals(services, token, workspaceKey) {
  const [data, setData] = useState({ workspace: undefined, goals: [] })
  const [loading, setLoading] = useState(true)
  const [errorState, setErrorState] = useState({ workspace: undefined, message: '' })
  const seqRef = useRef(0)
  const currentRef = useRef(workspaceKey)
  currentRef.current = workspaceKey
  const error = sameWorkspace(errorState.workspace, workspaceKey)
    ? errorState.message : ''
  const errorRef = useRef('')
  errorRef.current = error

  const reload = useCallback(async () => {
    if (!sameWorkspace(currentRef.current, workspaceKey)) return false
    const seq = ++seqRef.current
    if (!token) {
      setData({ workspace: workspaceKey, goals: [] })
      setErrorState({ workspace: workspaceKey, message: '' })
      setLoading(false)
      return false
    }
    setLoading(true)
    setErrorState({ workspace: workspaceKey, message: '' })
    try {
      const list = await services.goalService.list()
      if (seq !== seqRef.current) return false
      setData({ workspace: workspaceKey, goals: list || [] })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setErrorState({
        workspace: workspaceKey,
        message: e.message || 'שגיאה בטעינת יעדי החיסכון',
      })
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, workspaceKey])

  useEffect(() => { reload() }, [reload])

  // In-place mutation results only land in their own workspace.
  const applyLocal = useCallback(update => {
    setData(prev => (sameWorkspace(prev.workspace, workspaceKey)
      ? { workspace: workspaceKey, goals: update(prev.goals) }
      : prev))
  }, [workspaceKey])

  const addGoal = useCallback(async goal => {
    const created = await services.goalService.create(goal)
    if (errorRef.current) await reload()
    else applyLocal(prev => [...prev, created])
    return created
  }, [services, reload, applyLocal])

  const updateGoal = useCallback(async (id, patch) => {
    const updated = await services.goalService.update(id, patch)
    if (errorRef.current) await reload()
    else applyLocal(prev => prev.map(g => (g.id === id ? updated : g)))
    return updated
  }, [services, reload, applyLocal])

  const deleteGoal = useCallback(async id => {
    await services.goalService.remove(id)
    if (errorRef.current) await reload()
    else applyLocal(prev => prev.filter(g => g.id !== id))
  }, [services, reload, applyLocal])

  const isCurrent = sameWorkspace(data.workspace, workspaceKey)
  const goals = isCurrent ? data.goals : []
  const effectiveLoading = loading || (!!token && !isCurrent && !error)

  return {
    goals, loading: effectiveLoading, error, reload,
    addGoal, updateGoal, deleteGoal,
  }
}
