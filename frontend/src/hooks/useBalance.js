import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Balance sheet (assets vs liabilities), loaded lazily per tab.
 * Sequence-guarded; failures land in `error` with `reload` as retry
 * instead of an endless "טוען…". Reload never throws, so a failed
 * refresh after a successful add/delete keeps the mutation honest.
 */
export function useBalance(services, token, active) {
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const seqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++seqRef.current
    if (!token) {
      setBalance(null)
      setError('')
      setLoading(false)
      return false
    }
    setLoading(true)
    setError('')
    try {
      const data = await services.balanceService.get()
      if (seq !== seqRef.current) return false
      setBalance(data)
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setError(e.message || 'שגיאה בטעינת המאזן')
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token])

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

  const effectiveLoading = loading || (active && !!token && !balance && !error)

  return { balance, loading: effectiveLoading, error, addItem, deleteItem, reload }
}
