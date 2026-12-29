import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FALLBACK_STRUCTURE } from '../domain/constants.js'

// Workspace ids arrive as numbers from the server and strings from
// localStorage; compare them type-insensitively.
const sameWorkspace = (a, b) => String(a ?? '') === String(b ?? '')
const EMPTY = { month: null, workspace: undefined, txs: [], summary: null }

/**
 * Monthly view data: transactions, summary, category structure.
 * Data is tagged with the month AND workspace (household) it belongs
 * to and only exposed while both are the viewed ones, so neither a
 * previous month nor the previous workspace can render under the new
 * heading while loading. A request-sequence guard drops out-of-order
 * responses, and a stale reload closure (mutation finishing after a
 * month/workspace switch) is a no-op instead of clobbering the new
 * load. Load failures land in `error` (with `reload` as the retry)
 * instead of masquerading as an empty month; reload itself never
 * throws, so a failed refresh after a successful mutation does not
 * make the mutation look failed.
 */
export function useMonthData(services, token, month, workspaceKey) {
  const [data, setData] = useState(EMPTY)
  const [structureState, setStructureState] =
    useState({ workspace: undefined, value: FALLBACK_STRUCTURE })
  const [loading, setLoading] = useState(true)
  const [errorState, setErrorState] = useState({ workspace: undefined, message: '' })
  const seqRef = useRef(0)
  const currentRef = useRef({ month, workspaceKey })
  currentRef.current = { month, workspaceKey }

  const reload = useCallback(async () => {
    // A closure from before a month/workspace switch must not fetch
    // (or invalidate) the current load.
    if (currentRef.current.month !== month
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
      const [transactions, monthSummary] = await Promise.all([
        services.transactionService.list(month),
        services.transactionService.summary(month),
      ])
      if (seq !== seqRef.current) return false
      setData({
        month, workspace: workspaceKey,
        txs: transactions || [], summary: monthSummary,
      })
      return true
    } catch (e) {
      if (seq !== seqRef.current) return false
      // Keep same month+workspace data if we have it; never another's.
      setData(prev => (prev.month === month
        && sameWorkspace(prev.workspace, workspaceKey) ? prev : EMPTY))
      setErrorState({
        workspace: workspaceKey,
        message: e.message || 'שגיאה בטעינת החודש',
      })
      return false
    } finally {
      if (seq === seqRef.current) setLoading(false)
    }
  }, [services, token, month, workspaceKey])

  useEffect(() => { reload() }, [reload])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    services.structureService.get()
      .then(st => {
        if (!cancelled && st && st.expense) {
          setStructureState({ workspace: workspaceKey, value: st })
        }
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [services, token, workspaceKey])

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
    && sameWorkspace(data.workspace, workspaceKey)
  const txs = isCurrent ? data.txs : []
  const summary = isCurrent ? data.summary : null
  const structure = sameWorkspace(structureState.workspace, workspaceKey)
    ? structureState.value : FALLBACK_STRUCTURE
  const error = sameWorkspace(errorState.workspace, workspaceKey)
    ? errorState.message : ''
  // While a new month/workspace loads (or after it failed) there is
  // no summary: pages show skeleton/error, never the previous data.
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
