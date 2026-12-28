import { useMemo, useState } from 'react'

/** Search query, type filter and sorting for the transactions table. */
export function useTransactionFilter(transactions) {
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sort, setSort] = useState('date-desc')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = transactions.filter(t =>
      (typeFilter === 'all' || t.type === typeFilter) &&
      (!q || [t.note, t.category, t.subcategory].join(' ').toLowerCase().includes(q)))
    const sorted = [...filtered]
    if (sort === 'date-desc') sorted.sort((a, b) => b.date.localeCompare(a.date))
    if (sort === 'date-asc') sorted.sort((a, b) => a.date.localeCompare(b.date))
    if (sort === 'amount-desc') sorted.sort((a, b) => b.amount - a.amount)
    if (sort === 'amount-asc') sorted.sort((a, b) => a.amount - b.amount)
    return sorted
  }, [transactions, query, typeFilter, sort])

  const visibleTotal = visible.reduce((sum, t) => sum + (t.type === 'expense' ? -t.amount : t.amount), 0)

  return {
    query, setQuery, typeFilter, setTypeFilter, sort, setSort, visible, visibleTotal,
  }
}
