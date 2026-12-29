import { useCallback, useEffect, useRef, useState } from 'react'

const sameWorkspace = (a, b) => String(a ?? '') === String(b ?? '')
const EMPTY = { year: null, workspace: undefined, annual: null }

/**
 * Annual summary, loaded lazily when its tab is active. The year is
 * controlled by usePageNavigation (#annual/YYYY).
 * Data is tagged with its year AND workspace (household) and only
 * exposed for both, so switching year or workspace never shows the
 * old data under the new heading. Sequence-guarded, and a stale
 * reload closure is a no-op; failures land in `error`, reload is the
 * retry and never throws.
 */
export function useAnnual(services, token, active, year, workspaceKey) {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [errorState, setErrorState] = useState({ workspace: undefined, message: '' })
  const seqRef = useRef(0)
  const currentRef = useRef({ year, workspaceKey })
  currentRef.current = { year, workspaceKey }

  const reload = useCallback(async () => {
    if (currentRef.current.year !== year
        || !sameWorkspace(currentRef.current.workspaceKey, workspaceKey)) {
      return false
    }
    const seq = ++seqRef.current
    if (!token) {
      setData(EMPTY)
      setErrorState({ workspace: workspaceKey, message: '' })
      setLoading(false)
      return false
    }
    setLoading(true)
    setErrorState({ workspace: workspaceKey, message: '' })
    try {
      const annual = await services.annualService.get(year)
      if (seq !== seqRef.current) return false
      setData({ year, workspace: workspaceKey, annual })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setData(prev => (prev.year === year
        && sameWorkspace(prev.workspace, workspaceKey) ? prev : EMPTY))
      setErrorState({
        workspace: workspaceKey,
        message: e.message || 'שגיאה בטעינת הסיכום השנתי',
      })
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, year, workspaceKey])

  useEffect(() => {
    if (!token || !active) return
    reload()
  }, [reload, token, active])

  const annual = data.year === year
    && sameWorkspace(data.workspace, workspaceKey) ? data.annual : null
  const error = sameWorkspace(errorState.workspace, workspaceKey)
    ? errorState.message : ''
  const effectiveLoading = loading || (active && !!token && !annual && !error)

  return { annual, loading: effectiveLoading, error, reload }
}
