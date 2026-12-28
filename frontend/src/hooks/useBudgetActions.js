import { useCallback } from 'react'

/** Cross-cutting budget actions: upload, generate, delete, refresh. */
export function useBudgetActions({ services, monthData, extras, reloadAnnual, balanceData }) {
  const handleUpload = useCallback(async (kind, file) => {
    const result = kind === 'bank'
      ? await services.importService.bankStatement(file)
      : await services.importService.invoice(file)
    await Promise.all([monthData.reload(), extras.reload()])
    return result
  }, [services, monthData, extras])

  const refreshAll = useCallback(async () => {
    await Promise.all([monthData.reload(), extras.reload()])
    await Promise.allSettled([reloadAnnual(), balanceData.reload()])
  }, [monthData, extras, reloadAnnual, balanceData])

  const withExtrasReload = useCallback(fn => async (...args) => {
    const result = await fn(...args)
    await extras.reload()
    return result
  }, [extras])

  const handleGenerateRecurring = useCallback(async () => {
    const result = await extras.generateRecurring()
    await monthData.reload()
    return result
  }, [extras, monthData])

  const handleDeleteImported = useCallback(async () => {
    const result = await services.dataService.deleteImported()
    await refreshAll()
    return result
  }, [services, refreshAll])

  const handleDeleteAll = useCallback(async () => {
    const result = await services.dataService.deleteAll()
    await refreshAll()
    return result
  }, [services, refreshAll])

  return {
    handleUpload, refreshAll, withExtrasReload,
    handleGenerateRecurring, handleDeleteImported, handleDeleteAll,
  }
}
