import { useCallback, useEffect, useRef, useState } from 'react'

const sameWorkspace = (a, b) => String(a ?? '') === String(b ?? '')

/**
 * Balance sheet (assets vs liabilities), loaded lazily per tab.
 * Data and error are tagged with their workspace (household) and
 * only exposed for it, so switching workspace never shows the
 * previous balance while loading. Sequence-guarded, and a stale
 * reload closure (mutation finishing after a switch) is a no-op;
 * failures land in `error` with `reload` as retry instead of an
 * endless "טוען…". Reload never throws, so a failed refresh after a
 * successful add/delete keeps the mutation honest.
 */
export function useBalance(services, token, active, workspaceKey) {
  const [data, setData] = useState({ workspace: undefined, balance: null })
  const [loading, setLoading] = useState(false)
  const [errorState, setErrorState] = useState({ workspace: undefined, message: '' })
  const seqRef = useRef(0)
  const currentRef = useRef(workspaceKey)
  currentRef.current = workspaceKey

  const reload = useCallback(async () => {
    if (!sameWorkspace(currentRef.current, workspaceKey)) return false
    const seq = ++seqRef.current
    if (!token) {
      setData({ workspace: workspaceKey, balance: null })
      setErrorState({ workspace: workspaceKey, message: '' })
      setLoading(false)
      return false
    }
    setLoading(true)
    setErrorState({ workspace: workspaceKey, message: '' })
    try {
      const balance = await services.balanceService.get()
      if (seq !== seqRef.current) return false
      setData({ workspace: workspaceKey, balance })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setErrorState({
        workspace: workspaceKey,
        message: e.message || 'שגיאה בטעינת המאזן',
      })
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, workspaceKey])

  useEffect(() => {
    if (!token || !active) return
    reload()
  }, [reload, token, active])

  const addItem = useCallback(async item => {
    await services.balanceService.add(item)
    await reload()
  }, [services, reload])

  const deleteItem = useCallback(async id => {
    await services.balanceService.remove(id)
    await reload()
  }, [services, reload])

  const balance = sameWorkspace(data.workspace, workspaceKey)
    ? data.balance : null
  const error = sameWorkspace(errorState.workspace, workspaceKey)
    ? errorState.message : ''
  const effectiveLoading = loading || (active && !!token && !balance && !error)

  return { balance, loading: effectiveLoading, error, addItem, deleteItem, reload }
}
