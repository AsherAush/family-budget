import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FALLBACK_STRUCTURE } from '../domain/constants.js'

/**
 * Monthly view data: transactions, summary, category structure.
 * Data is tagged with the month it belongs to and only exposed while
 * that month is the viewed one, so a previous month can never render
 * under a new month's heading. A request-sequence guard drops
 * out-of-order responses. Load failures land in `error` (with
 * `reload` as the retry) instead of masquerading as an empty month;
 * reload itself never throws, so a failed refresh after a successful
 * mutation does not make the mutation look failed.
 */
export function useMonthData(services, token, month) {
  const [data, setData] = useState({ month: null, txs: [], summary: null })
  const [structure, setStructure] = useState(FALLBACK_STRUCTURE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const seqRef = useRef(0)

  const reload = useCallback(async () => {
    const seq = ++seqRef.current
    if (!token) {
      setData({ month: null, txs: [], summary: null })
      setError('')
      setLoading(false)
      return false
    }
    setLoading(true)
    setError('')
    try {
      const [transactions, monthSummary] = await Promise.all([
        services.transactionService.list(month),
        services.transactionService.summary(month),
      ])
      if (seq !== seqRef.current) return false
      setData({ month, txs: transactions || [], summary: monthSummary })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      // Keep same-month data if we have it; never keep another month's.
      setData(prev => (prev.month === month ? prev : { month: null, txs: [], summary: null }))
      setError(e.message || 'שגיאה בטעינת החודש')
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, month])

  useEffect(() => { reload() }, [reload])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    services.structureService.get()
      .then(st => { if (!cancelled && st && st.expense) setStructure(st) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [services, token])

  const addTransaction = useCallback(async transaction => {
    await services.transactionService.create(transaction)
    await reload()
  }, [services, reload])

  const deleteTransaction = useCallback(async id => {
    await services.transactionService.remove(id)
    await reload()
  }, [services, reload])

  const updateTransaction = useCallback(async (id, patch) => {
    await services.transactionService.update(id, patch)
    await reload()
  }, [services, reload])

  const isCurrent = data.month === month
  const txs = isCurrent ? data.txs : []
  const summary = isCurrent ? data.summary : null
  // While a new month loads (or after it failed) there is no summary:
  // pages show skeleton/error, never the previous month.
  const effectiveLoading = loading || (!summary && !error && !!token)

  const subTotals = useMemo(() => {
    const map = {}
    ;(summary?.by_subcategory || []).forEach(([cat, sub, amt]) => { map[cat + '|' + (sub || '')] = amt })
    return map
  }, [summary])

  const catTotals = useMemo(() => {
    const map = {}
    ;(summary?.by_category || []).forEach(([cat, amt]) => { map[cat] = amt })
    // income/saving category totals from transactions if summary only lists expenses
    txs.forEach(t => { if (t.type !== 'expense') map[t.category] = (map[t.category] || 0) + t.amount })
    return map
  }, [summary, txs])

  return {
    txs, summary, structure, subTotals, catTotals,
    loading: effectiveLoading, error, reload,
    addTransaction, deleteTransaction, updateTransaction,
  }
}
