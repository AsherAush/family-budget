import { useEffect, useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import EditTransactionModal from './transactions/EditTransactionModal.jsx'
import TransactionRow from './transactions/TransactionRow.jsx'
import TransactionSearchBar from './transactions/TransactionSearchBar.jsx'
import { useTransactionFilter } from './transactions/useTransactionFilter.js'
import { dateInMonth, monthLabel } from '../utils/format.js'
import { Button } from './ui/Button.jsx'
import EmptyState from './ui/EmptyState.jsx'
import Panel from './ui/Panel.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Actions, TableScroll, TxTable } from './TransactionsTable.styles.js'

/**
 * Transactions of the viewed month: search/filter/sort sit at the top
 * of the section (right under its header), then the table — which
 * scrolls inside its own box on narrow screens, never widening the
 * page. Edit, duplicate (into the viewed month), delete with undo
 * toast, and CSV export.
 */
export default function TransactionsTable({
  id, month, transactions, structure, onDelete, onRestore, onUpdate, onDuplicate,
  onExport, onAddClick, notify, onError, transactionService,
}) {
  const {
    query, setQuery, typeFilter, setTypeFilter, sort, setSort, visible, visibleTotal,
  } = useTransactionFilter(transactions)
  const [editing, setEditing] = useState(null)
  const [allMonths, setAllMonths] = useState(false)
  const [globalRows, setGlobalRows] = useState(null)
  const [selected, setSelected] = useState(() => new Set())
  const { busy: bulkBusy, run: runBulk, isBusy: bulkIsBusy } = useAsyncAction()
  const shown = allMonths && globalRows ? globalRows : visible
  const toggleSelect = id => setSelected(prev => {
    const next = new Set(prev)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })
  const searchEverywhere = async () => {
    if (!query.trim() || !transactionService) return
    try {
      setGlobalRows(await transactionService.searchAll(query.trim()))
      setAllMonths(true); setSelected(new Set())
    } catch (e) { onError(e.message) }
  }
  const bulkDelete = async () => {
    if (!selected.size || bulkIsBusy()) return
    try {
      await runBulk(async () => {
        const res = await transactionService.bulkDelete([...selected])
        notify('נמחקו ' + res.deleted + ' תנועות')
        setGlobalRows(rows => rows?.filter(t => !selected.has(t.id)) ?? rows)
        setSelected(new Set())
      })
    } catch (e) { onError(e.message) }
  }
  const { busy: exporting, run: runExport, isBusy: exportBusy } = useAsyncAction()

  const duplicate = async t => {
    try {
      await onDuplicate({
        type: t.type, category: t.category, subcategory: t.subcategory || '',
        amount: t.amount, note: t.note || '', date: dateInMonth(month),
      })
      notify('התנועה שוכפלה לחודש הנצפה')
    } catch (e) { onError(e.message) }
  }
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = e => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        e.preventDefault(); searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const clearFilters = () => { setQuery(''); setTypeFilter('all') }

  return (
    <Panel
      id={id}
      title={'תנועות ' + monthLabel(month)}
      icon="receipt"
      actions={(
        <Actions>
          {onAddClick && (
            <Button $variant="primary" onClick={onAddClick}>
              <Icon name="plus" size={16} /> הוספת תנועה
            </Button>
          )}
          <Button disabled={exporting} onClick={async () => {
            if (exportBusy()) return
            try { await runExport(async () => { await onExport(); notify('הקובץ ירד למחשב') }) }
            catch (e) { onError(e.message) }
          }}>
            {exporting ? 'מייצא…' : <><Icon name="download" size={16} /> ייצוא CSV</>}
          </Button>
        </Actions>
      )}
    >
      <Actions>
        <Button type="button" $variant="soft" disabled={!query.trim()}
          onClick={searchEverywhere}>חיפוש בכל החודשים</Button>
        {allMonths && (
          <Button type="button" onClick={() => { setAllMonths(false); setGlobalRows(null); setSelected(new Set()) }}>
            חזרה לחודש הנצפה</Button>
        )}
        {selected.size > 0 && (
          <Button type="button" $variant="danger" disabled={bulkBusy}
            $loading={bulkBusy} onClick={bulkDelete}>
            מחיקת {selected.size} תנועות שנבחרו</Button>
        )}
      </Actions>
      <TransactionSearchBar
        searchRef={searchRef}
        query={query} setQuery={setQuery}
        typeFilter={typeFilter} setTypeFilter={setTypeFilter}
        sort={sort} setSort={setSort}
        visibleCount={visible.length} totalCount={transactions.length}
        visibleTotal={visibleTotal}
      />
      {shown.length > 0 && (
        <TableScroll>
          <TxTable>
            <caption className="visually-hidden-caption">
              תנועות {monthLabel(month)}: תאריך, קטגוריה, הערה וסכום
            </caption>
            <thead>
              <tr>
                <th scope="col"><span className="visually-hidden-caption">בחירה</span></th>
                <th scope="col">תאריך</th>
                <th scope="col">קטגוריה</th>
                <th scope="col">הערה</th>
                <th scope="col">סכום</th>
                <th scope="col"><span className="visually-hidden-caption">פעולות</span></th>
              </tr>
            </thead>
            <tbody>
              {shown.map(t => (
                <TransactionRow
                  key={t.id}
                  t={t}
                  onEdit={setEditing}
                  onDelete={onDelete}
                  onRestore={onRestore}
                  notify={notify}
                  onError={onError}
                  onDuplicate={onDuplicate ? duplicate : undefined}
                  selected={selected.has(t.id)} onToggleSelect={toggleSelect}
                />
              ))}
            </tbody>
          </TxTable>
        </TableScroll>
      )}
      {!transactions.length && (
        <EmptyState
          compact
          icon="sprout"
          title="אין תנועות החודש עדיין"
          description="הוסף תנועה, פתח תת־קטגוריה בגריד למעלה, או העלה דף פירוט בנק והמערכת תקטלג לבד."
          action={onAddClick && (
            <Button $variant="soft" onClick={onAddClick}>
              <Icon name="plus" size={16} /> הוספת תנועה
            </Button>
          )}
        />
      )}
      {transactions.length > 0 && !shown.length && !allMonths && (
        <EmptyState
          compact
          icon="search"
          title="לא נמצאו תנועות שמתאימות לחיפוש"
          description="נסה מילה אחרת, או נקה את החיפוש והסינון."
          action={(
            <Button $variant="soft" onClick={clearFilters}>ניקוי חיפוש וסינון</Button>
          )}
        />
      )}
      {editing && (
        <EditTransactionModal tx={editing} structure={structure} onClose={() => setEditing(null)}
                             onSave={onUpdate} notify={notify} onError={onError} />
      )}
    </Panel>
  )
}
