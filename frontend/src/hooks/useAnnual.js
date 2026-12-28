import { useCallback, useEffect, useState } from 'react'

/** Annual summary, loaded lazily when its tab is active. */
export function useAnnual(services, token, active, onError) {
  const [year, setYear] = useState(new Date().getFullYear())
  const [annual, setAnnual] = useState(null)

  const reload = useCallback(async () => {
    setAnnual(await services.annualService.get(year))
  }, [services, year])

  useEffect(() => {
    if (!token || !active) return
    reload().catch(e => onError(e.message))
  }, [reload, token, active, onError])

  return { year, setYear, annual, reload }
}
