import { useCallback, useEffect, useMemo, useState } from 'react'
import { FALLBACK_STRUCTURE } from '../domain/constants.js'

/** Monthly view data: transactions, summary, category structure. */
export function useMonthData(services, token, month, onError) {
  const [txs, setTxs] = useState([])
  const [summary, setSummary] = useState(null)
  const [structure, setStructure] = useState(FALLBACK_STRUCTURE)
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    if (!token) return
    setLoading(true)
    const [transactions, monthSummary] = await Promise.all([
      services.transactionService.list(month),
      services.transactionService.summary(month),
    ])
    setTxs(transactions)
    setSummary(monthSummary)
    setLoading(false)
  }, [services, token, month])

  useEffect(() => { reload().catch(e => onError(e.message)) }, [reload, onError])

  useEffect(() => {
    if (!token) return
    services.structureService.get()
      .then(st => { if (st && st.expense) setStructure(st) })
      .catch(() => {})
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

  return { txs, summary, structure, subTotals, catTotals, loading, reload, addTransaction, deleteTransaction, updateTransaction }
}
