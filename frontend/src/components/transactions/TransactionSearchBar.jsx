import Icon from '../icons/Icon.jsx'
import { TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'
import { fmt } from '../../utils/format.js'
import { Chip, ChipRow } from '../ui/Chip.jsx'
import Select from '../ui/Select.jsx'
import { FilterInfo, SearchInput, SortWrap, Toolbar } from './TransactionSearchBar.styles.js'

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
      <Toolbar>
        <SearchInput ref={searchRef} placeholder="חיפוש בהערה או קטגוריה…  ( / )"
               value={query} onChange={e => setQuery(e.target.value)} />
        <ChipRow>
          <Chip $active={typeFilter === 'all'} onClick={() => setTypeFilter('all')}>הכול</Chip>
          {TRANSACTION_TYPES.map(t => (
            <Chip key={t} $active={typeFilter === t} onClick={() => setTypeFilter(t)}>
              <Icon name={TYPE_META[t].icon} size={16} /> {TYPE_META[t].label}
            </Chip>
          ))}
        </ChipRow>
        <SortWrap>
          <Select value={sort} onChange={setSort} ariaLabel="מיון"
                  options={SORTS.map(([value, label]) => ({ value, label }))} />
        </SortWrap>
      </Toolbar>
      {(query || typeFilter !== 'all') && (
        <FilterInfo>מציג {visibleCount} מתוך {totalCount} תנועות · סך הכול במסוננות: {fmt(visibleTotal)}</FilterInfo>
      )}
    </>
  )
}
