import { useEffect, useState } from 'react'

/** Annual summary, loaded lazily when its tab is active. */
export function useAnnual(services, token, active, onError) {
  const [year, setYear] = useState(new Date().getFullYear())
  const [annual, setAnnual] = useState(null)

  useEffect(() => {
    if (!token || !active) return
    services.annualService.get(year).then(setAnnual).catch(e => onError(e.message))
  }, [services, token, active, year, onError])

  return { year, setYear, annual }
}
