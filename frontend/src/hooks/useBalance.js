import { useCallback, useEffect, useState } from 'react'

/** Balance sheet (assets vs liabilities), loaded lazily per tab. */
export function useBalance(services, token, active, onError) {
  const [balance, setBalance] = useState(null)

  const reload = useCallback(async () => {
    setBalance(await services.balanceService.get())
  }, [services])

  useEffect(() => {
    if (!token || !active) return
    reload().catch(e => onError(e.message))
  }, [reload, token, active, onError])

  const addItem = useCallback(async item => {
    await services.balanceService.add(item)
    await reload()
  }, [services, reload])

  const deleteItem = useCallback(async id => {
    await services.balanceService.remove(id)
    await reload()
  }, [services, reload])

  return { balance, addItem, deleteItem, reload }
}
