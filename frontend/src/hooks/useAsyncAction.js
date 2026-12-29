import { useCallback, useRef, useState } from 'react'

/**
 * Guards an async DB action against double submission.
 * `busy` drives disabled buttons/inputs; the ref check inside `run`
 * is synchronous, so a double click or a second Enter-key submit in
 * the same tick cannot start the request twice. `isBusy()` lets a
 * form check before clearing its fields. Errors propagate to caller.
 */
export function useAsyncAction() {
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)

  const run = useCallback(async fn => {
    if (inFlight.current) return undefined
    inFlight.current = true
    setBusy(true)
    try {
      return await fn()
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }, [])

  const isBusy = useCallback(() => inFlight.current, [])

  return { busy, run, isBusy }
}
