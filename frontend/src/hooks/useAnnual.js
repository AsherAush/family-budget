import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Annual summary, loaded lazily when its tab is active.
 * Data is tagged with its year and only exposed for that year, so
 * switching years never shows the old year under the new heading.
 * Sequence-guarded; failures land in `error`, reload is the retry
 * and never throws.
 */
export function useAnnual(services, token, active) {
  const [year, setYear] = useState(new Date().getFullYear())
  const [data, setData] = useState({ year: null, annual: null })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const seqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++seqRef.current
    if (!token) {
      setData({ year: null, annual: null })
      setError('')
      setLoading(false)
      return false
    }
    setLoading(true)
    setError('')
    try {
      const annual = await services.annualService.get(year)
      if (seq !== seqRef.current) return false
      setData({ year, annual })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      setData(prev => (prev.year === year ? prev : { year: null, annual: null }))
      setError(e.message || 'שגיאה בטעינת הסיכום השנתי')
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, year])

  useEffect(() => {
    if (!token || !active) return
    reload()
  }, [reload, token, active])

  const annual = data.year === year ? data.annual : null
  const effectiveLoading = loading || (active && !!token && !annual && !error)

  return { year, setYear, annual, loading: effectiveLoading, error, reload }
}
