import Icon from '../icons/Icon.jsx'
import { TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'
import { fmt } from '../../utils/format.js'

const SORTS = [
  ['date-desc', 'תאריך ↓'], ['date-asc', 'תאריך ↑'],
  ['amount-desc', 'סכום ↓'], ['amount-asc', 'סכום ↑'],
]

/** Search input, type filter chips, sort select and filtered-count line. */
export default function TransactionSearchBar({
  searchRef, query, setQuery, typeFilter, setTypeFilter, sort, setSort,
  visibleCount, totalCount, visibleTotal,
}) {
  return (
    <>
      <div className="tx-toolbar">
        <input ref={searchRef} className="tx-search" placeholder="חיפוש בהערה או קטגוריה…  ( / )"
               value={query} onChange={e => setQuery(e.target.value)} />
        <div className="filter-chips">
          <button className={typeFilter === 'all' ? 'chip-btn active' : 'chip-btn'} onClick={() => setTypeFilter('all')}>הכול</button>
          {TRANSACTION_TYPES.map(t => (
            <button key={t} className={typeFilter === t ? 'chip-btn active' : 'chip-btn'} onClick={() => setTypeFilter(t)}>
              <Icon name={TYPE_META[t].icon} size={16} /> {TYPE_META[t].label}
            </button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="מיון">
          {SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>
      {(query || typeFilter !== 'all') && (
        <p className="muted tx-filter-info">מציג {visibleCount} מתוך {totalCount} תנועות · סך הכול במסוננות: {fmt(visibleTotal)}</p>
      )}
    </>
  )
}
